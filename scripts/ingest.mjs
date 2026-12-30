/**
 * Loads US government software contracts from USAspending.gov into Supabase:
 * every matching contract with activity in the last 12 months.
 *
 * New data replaces the old in one database transaction, and only after a complete
 * fetch, so a failed run leaves the served data as it was and exits non-zero.
 * Runs are recorded in ingest_runs.
 *
 *   npm run ingest              skips when the source has not changed since the last success
 *   npm run ingest -- --force   always reloads
 *   npm run ingest -- --dry     fetch and map only, print a title sample
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createClient } from "@supabase/supabase-js";
import { deriveTitle, toSentence } from "../src/lib/title.ts";

const API = "https://api.usaspending.gov/api/v2";
const PAGE_LIMIT = 100;
const CONCURRENCY = 4;
const ATTEMPTS = 5;
const TIMEOUT_MS = 60_000;
/** The API refuses to page past 10,000 rows. */
const MAX_ROWS = 10_000;
/** The window moves every day, so reload at least this often even if the source is unchanged. */
const MAX_AGE_DAYS = 7;

const now = new Date();
const today = now.toISOString().slice(0, 10);
const yearAgo = new Date(Date.UTC(now.getUTCFullYear() - 1, now.getUTCMonth(), now.getUTCDate())).toISOString().slice(0, 10);

const FILTERS = {
  naics_codes: ["541511", "541512", "513210"],
  award_type_codes: ["A", "B", "C", "D"],
  time_period: [{ start_date: yearAgo, end_date: today }],
  award_amounts: [{ lower_bound: 10_000_000 }],
};

const INDUSTRIES = {
  541511: "Custom Computer Programming Services",
  541512: "Computer Systems Design Services",
  513210: "Software Publishers",
};

const FIELDS = [
  "Award ID", "Recipient Name", "Award Amount", "Start Date", "End Date",
  "Awarding Agency", "Awarding Sub Agency", "Description", "NAICS", "generated_internal_id",
];

const require = createRequire(import.meta.url);
const dictionary = new Set(JSON.parse(readFileSync(require.resolve("an-array-of-english-words/index.json"), "utf8")));
const isWord = (word) => dictionary.has(word);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function retry(label, run) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run();
    } catch (error) {
      if (attempt >= ATTEMPTS) throw new Error(`${label} failed after ${ATTEMPTS} attempts: ${error.message}`);
      console.warn(`${label}: ${error.message}; retrying`);
      await sleep(1000 * 2 ** (attempt - 1));
    }
  }
}

function call(path, body) {
  return retry(`${path}${body?.page ? ` page ${body.page}` : ""}`, async () => {
    const response = await fetch(`${API}/${path}/`, {
      method: body ? "POST" : "GET",
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
  });
}

const text = (value) => (typeof value === "string" && value.trim() ? value.trim() : null);
const day = (value) => (/^\d{4}-\d{2}-\d{2}/.test(value ?? "") ? value.slice(0, 10) : null);

function toRow(raw) {
  const description = text(raw.Description);
  const naics = text(raw.NAICS?.code);
  const industry = INDUSTRIES[naics] ?? text(raw.NAICS?.description);
  const agency = text(raw["Awarding Agency"]);
  const subAgency = text(raw["Awarding Sub Agency"]);
  return {
    id: raw.generated_internal_id,
    award_id: raw["Award ID"],
    title: deriveTitle({ description, industry, office: subAgency ?? agency }, isWord),
    description: description && (toSentence(description, isWord) || null),
    agency,
    sub_agency: subAgency,
    vendor: text(raw["Recipient Name"]),
    value: Number.isFinite(raw["Award Amount"]) ? raw["Award Amount"] : null,
    start_date: day(raw["Start Date"]),
    end_date: day(raw["End Date"]),
    industry,
    naics_code: naics,
  };
}

/** "12/29/2026" becomes "2026-12-29". */
async function fetchSourceDate() {
  const { last_updated: value } = await call("awards/last_updated");
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value ?? "");
  if (!match) throw new Error(`Unexpected last_updated value: ${value}`);
  return `${match[3]}-${match[1]}-${match[2]}`;
}

async function fetchCount() {
  const count = (await call("search/spending_by_award_count", { filters: FILTERS })).results?.contracts;
  if (!Number.isInteger(count) || count === 0) throw new Error(`Unexpected source count: ${count}`);
  if (count > MAX_ROWS) {
    throw new Error(`${count} matches exceed the ${MAX_ROWS} row paging cap; split the query by date or value.`);
  }
  return count;
}

async function fetchContracts(expected) {
  const pages = Array.from({ length: Math.ceil(expected / PAGE_LIMIT) }, (_, i) => i + 1);
  const rows = new Map();
  const worker = async () => {
    for (let page = pages.shift(); page !== undefined; page = pages.shift()) {
      const { results } = await call("search/spending_by_award", {
        filters: FILTERS, fields: FIELDS, limit: PAGE_LIMIT, page, sort: "Award Amount", order: "desc",
      });
      for (const raw of results) if (raw.generated_internal_id) rows.set(raw.generated_internal_id, toRow(raw));
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return [...rows.values()];
}

function connect() {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY must be set.");
  return createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }) },
  });
}

async function check(query) {
  const { data, error, status } = await query;
  if (error) throw new Error(error.message || `Database HTTP ${status}`);
  return data;
}

async function refresh(db, runId, force) {
  const saveRun = (fields) => check(db.from("ingest_runs").update(fields).eq("id", runId));

  const sourceDate = await fetchSourceDate();
  await saveRun({ source_date: sourceDate });

  const [last] = await check(
    db.from("ingest_runs").select("source_date, finished_at").eq("status", "success")
      .order("finished_at", { ascending: false }).limit(1),
  );
  const ageDays = last ? (Date.now() - Date.parse(last.finished_at)) / 86_400_000 : Infinity;
  if (!force && last?.source_date === sourceDate && ageDays <= MAX_AGE_DAYS) {
    await saveRun({ status: "skipped", finished_at: new Date().toISOString() });
    console.log(`Skipped: the source is unchanged since ${sourceDate}.`);
    return;
  }

  const expected = await fetchCount();
  await saveRun({ expected_count: expected });
  console.log(`Loading ${expected} contracts active ${yearAgo} to ${today} (source date ${sourceDate})`);

  const rows = await fetchContracts(expected);
  await saveRun({ loaded_count: rows.length });
  // Checks completeness, replaces the data and marks the run successful, all or nothing.
  const result = await check(db.rpc("apply_contracts", { p_run_id: runId, p_rows: rows, p_expected: expected }));
  console.log(`Source ${expected}, loaded ${result.loaded}, removed ${result.removed}, stored ${result.stored}`);
}

async function main() {
  if (process.argv.includes("--dry")) {
    const rows = await fetchContracts(await fetchCount());
    for (let i = 0; i < rows.length; i += Math.ceil(rows.length / 40)) console.log(`- ${rows[i].title}`);
    return;
  }

  const db = connect();
  const { id: runId } = await check(db.from("ingest_runs").insert({}).select("id").single());
  try {
    await refresh(db, runId, process.argv.includes("--force"));
  } catch (error) {
    const { error: saveError } = await db.from("ingest_runs")
      .update({ status: "failed", finished_at: new Date().toISOString(), error: String(error.message).slice(0, 1000) })
      .eq("id", runId);
    if (saveError) console.error(`Could not record the failure: ${saveError.message}`);
    throw error;
  }
}

try {
  await main();
} catch (error) {
  console.error(`Ingest failed: ${error.message}`);
  // Exit now: other page requests may still be in flight.
  process.exit(1);
}
