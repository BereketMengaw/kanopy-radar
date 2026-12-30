import "server-only";

import { unstable_cache } from "next/cache";

import { loadDictionary } from "@/lib/dictionary";
import { toName, toSentence, withoutPurpose } from "@/lib/title";
import type { FundingEvent, ProjectDetail } from "@/types/project";

/** The only module that talks to USAspending.gov at request time. */
const API = "https://api.usaspending.gov/api/v2";
const TIMEOUT_MS = 10_000;
/** Most calls take about a second but some stall for 20, so ask again when one is slow. */
const BACKUP_AFTER_MS = 2_500;
const CACHE_SECONDS = 6 * 60 * 60;
const FUNDING_LIMIT = 100;

type StoredOnly = "id" | "similar" | "sourceUrl" | "isLive" | "source" | "updatedAt" | "vendorTotals" | "agencyTotals";

/** The project page fields that come from the live source. `value` is the total obligation. */
export type LiveDetail = Omit<
  ProjectDetail,
  StoredOnly | "awardId" | "title" | "description" | "agency" | "subAgency" | "vendor" | "industry"
>;

type Json = Record<string, unknown>;

export function sourceUrl(id: string): string {
  return `https://www.usaspending.gov/award/${encodeURIComponent(id)}`;
}

/** Award detail and funding history, fetched together. Null when either call fails. */
export async function fetchLiveDetail(id: string): Promise<LiveDetail | null> {
  try {
    return await cachedDetail(id);
  } catch (error) {
    console.error(`USAspending detail failed for ${id}:`, reason(error));
    return null;
  }
}

/**
 * unstable_cache rather than "use cache": it is stored outside the server's memory, so it
 * survives serverless restarts, and it never stores a thrown error, so failures are retried.
 */
const cachedDetail = unstable_cache(
  async (id: string): Promise<LiveDetail> => {
    const [award, transactions, isWord] = await Promise.all([
      request(`/awards/${encodeURIComponent(id)}/`),
      request("/transactions/", {
        award_id: id,
        limit: FUNDING_LIMIT,
        page: 1,
        sort: "action_date",
        order: "desc",
      }),
      loadDictionary(),
    ]);
    return mapDetail(award, transactions, isWord);
  },
  ["usaspending-detail-v2"],
  { revalidate: CACHE_SECONDS },
);

function reason(error: unknown): string {
  const cause = error instanceof AggregateError ? error.errors[0] : error;
  return cause instanceof Error ? cause.message : String(cause);
}

/** Starts a second attempt when the first fails or stalls, and uses whichever answers first. */
async function request(path: string, body?: Json): Promise<Json> {
  const finished = new AbortController();
  const signal = AbortSignal.any([finished.signal, AbortSignal.timeout(TIMEOUT_MS)]);

  const attempt = async () => {
    const response = await fetch(API + path, {
      method: body ? "POST" : "GET",
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
      cache: "no-store",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status} from ${path}`);
    return object(await response.json());
  };

  const first = attempt();
  const backup = new Promise<void>((resolve) => {
    setTimeout(resolve, BACKUP_AFTER_MS);
    first.catch(() => resolve());
  }).then(attempt);

  try {
    return await Promise.any([first, backup]);
  } finally {
    // Cancels the slower attempt, or stops the backup from starting.
    finished.abort();
  }
}

type IsWord = (word: string) => boolean;

function mapDetail(award: Json, transactions: Json, isWord: IsWord): LiveDetail {
  const terms = object(award.latest_transaction_contract_data);
  const period = object(award.period_of_performance);
  if (!Array.isArray(transactions.results)) throw new Error("Unexpected transactions response");

  const phrase = (value: unknown) => {
    const raw = text(value);
    return raw ? toSentence(raw.replace(/\.$/, ""), isWord) || null : null;
  };

  return {
    startDate: day(period.start_date),
    endDate: day(period.end_date),
    value: number(award.total_obligation),
    potentialValue: number(award.base_and_all_options),
    potentialEndDate: day(period.potential_end_date),
    bidsReceived: bids(terms.number_of_offers_received),
    competition: phrase(terms.extent_competed_description),
    soleSourceReason: phrase(terms.other_than_full_and_open_description),
    contractType: phrase(award.type_description),
    pricingType: phrase(terms.type_of_contract_pricing_description),
    setAside: phrase(terms.type_set_aside_description),
    productCategory: phrase(object(object(award.psc_hierarchy).base_code).description),
    placeOfPerformance: place(object(award.place_of_performance)),
    parentCompany: parentCompany(object(award.recipient), isWord),
    parentContract: parentContract(object(award.parent_award)),
    lastModified: day(period.last_modified_date),
    funding: transactions.results.map(object).flatMap((row): FundingEvent[] => {
      const date = day(row.action_date);
      const amount = number(row.federal_action_obligation);
      if (!date || amount === null) return [];
      return [
        {
          date,
          amount,
          modification: text(row.modification_number),
          action: phrase(row.action_type_description),
          description: phrase(withoutPurpose(text(row.description))),
        },
      ];
    }),
    fundingTruncated: object(transactions.page_metadata).hasNext === true,
  };
}

function parentCompany(recipient: Json, isWord: IsWord): string | null {
  const parent = text(recipient.parent_recipient_name);
  const key = (name: string | null) => name?.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (!parent || key(parent) === key(text(recipient.recipient_name))) return null;
  return toName(parent, isWord);
}

function parentContract(parent: Json): ProjectDetail["parentContract"] {
  const awardId = text(parent.piid);
  const id = text(parent.generated_unique_award_id);
  return awardId && id ? { awardId, url: sourceUrl(id) } : null;
}

function object(value: unknown): Json {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : {};
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function number(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function day(value: unknown): string | null {
  const match = /^\d{4}-\d{2}-\d{2}/.exec(text(value) ?? "");
  return match ? match[0] : null;
}

/** Agencies enter 999 when the number of offers is not known. */
function bids(value: unknown): number | null {
  const count = Number(text(value) ?? value ?? NaN);
  return Number.isInteger(count) && count > 0 && count < 999 ? count : null;
}

function properName(value: unknown): string | null {
  return text(value)?.toLowerCase().replace(/(^|[\s\-/(.])([a-z])/g, (_, gap: string, letter: string) => gap + letter.toUpperCase()) ?? null;
}

function place(location: Json): string | null {
  const domestic = location.location_country_code === "USA";
  const region = domestic ? text(location.state_code) : properName(location.country_name);
  const parts = [properName(location.city_name), region].filter(Boolean);
  if (parts.length > 0) return parts.join(", ");
  return domestic ? "United States" : null;
}
