import "server-only";

import { requireTeamMember } from "@/lib/auth";
import { sampleFacets, sampleOverview, sampleProject, sampleSearch } from "@/lib/sample";
import { adminClient } from "@/lib/supabase";
import { fetchLiveDetail, sourceUrl } from "@/lib/usaspending";
import {
  ENDING_SOON_MONTHS,
  PAGE_SIZE,
  type Facets,
  type Overview,
  type ProjectDetail,
  type ProjectFilters,
  type ProjectPage,
  type ProjectSummary,
} from "@/types/project";

const SIMILAR_LIMIT = 5;

/** The database could not be reached. Any other database error is a bug and is thrown as is. */
class DatabaseUnavailable extends Error {}

async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error, status } = await adminClient().rpc(name, args);
  if (!error) return data as T;
  const message = `${name}: ${error.message || `HTTP ${status}`}`;
  // Status 0 means no response at all (network failure or timeout).
  if (status === 0 || status >= 500) throw new DatabaseUnavailable(message);
  throw new Error(message);
}

async function orSample<T>(load: () => Promise<T>, sample: () => T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    if (!(error instanceof DatabaseUnavailable)) throw error;
    console.error("Database unavailable, serving sample data:", error.message);
    return sample();
  }
}

export async function searchProjects(filters: ProjectFilters): Promise<ProjectPage> {
  await requireTeamMember();
  return orSample(
    async () => {
      const result = await rpc<Omit<ProjectPage, "pageCount" | "source">>("search_contracts", {
        p_query: filters.q,
        p_agencies: filters.agencies,
        p_vendors: filters.vendors,
        p_min: filters.minValue,
        p_max: filters.maxValue,
        p_ends_within_months: filters.endsWithinMonths,
        p_sort: filters.sort,
        p_page: filters.page,
        p_page_size: PAGE_SIZE,
        p_include_ended: filters.includeEnded,
      });
      return {
        ...result,
        pageCount: Math.max(1, Math.ceil(result.total / PAGE_SIZE)),
        source: "usaspending" as const,
      };
    },
    () => sampleSearch(filters),
  );
}

export async function getFacets(): Promise<Facets> {
  await requireTeamMember();
  return orSample(() => rpc<Facets>("contract_facets"), sampleFacets);
}

export async function getOverview(): Promise<Overview> {
  await requireTeamMember();
  return orSample(
    async () => ({
      ...(await rpc<Omit<Overview, "source">>("contract_overview", { p_ends_within_months: ENDING_SOON_MONTHS })),
      source: "usaspending" as const,
    }),
    sampleOverview,
  );
}

type StoredProject = Pick<
  ProjectDetail,
  "similar" | "vendorTotals" | "agencyTotals" | "source" | "updatedAt"
> & { project: ProjectSummary };

/** Null when the id is not one of the contracts we track. */
export async function getProject(id: string): Promise<ProjectDetail | null> {
  await requireTeamMember();
  if (!/^[\w-]{1,200}$/.test(id)) return null;

  const stored = await orSample<StoredProject | null>(
    async () => {
      const found = await rpc<Omit<StoredProject, "source"> | null>("contract_detail", {
        p_id: id,
        p_similar: SIMILAR_LIMIT,
      });
      return found && { ...found, source: "usaspending" };
    },
    () => {
      const found = sampleProject(id);
      return found && { ...found, source: "sample", updatedAt: null };
    },
  );
  if (!stored) return null;

  const { project, ...tracked } = stored;
  const shared = { ...tracked, sourceUrl: sourceUrl(id) };
  const live = await fetchLiveDetail(id);
  if (!live) {
    return {
      ...project,
      ...shared,
      potentialValue: null,
      potentialEndDate: null,
      bidsReceived: null,
      competition: null,
      soleSourceReason: null,
      contractType: null,
      pricingType: null,
      setAside: null,
      productCategory: null,
      placeOfPerformance: null,
      parentCompany: null,
      parentContract: null,
      lastModified: null,
      funding: [],
      fundingTruncated: false,
      isLive: false,
    };
  }
  return {
    ...project,
    ...shared,
    ...live,
    value: live.value ?? project.value,
    startDate: live.startDate ?? project.startDate,
    endDate: live.endDate ?? project.endDate,
    isLive: true,
  };
}
