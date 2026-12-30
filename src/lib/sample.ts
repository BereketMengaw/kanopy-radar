import "server-only";

import sampleContracts from "@/data/sample-contracts.json";
import {
  ENDING_SOON_MONTHS,
  PAGE_SIZE,
  type FacetOption,
  type Facets,
  type Overview,
  type ProjectFilters,
  type ProjectPage,
  type ProjectSummary,
  type Tally,
} from "@/types/project";

/** A saved copy of a few real contracts, shown (and flagged) only when the database is down. */
const rows: ProjectSummary[] = sampleContracts;

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function endsWithin(row: ProjectSummary, months: number): boolean {
  const today = new Date();
  // Clamp to the last day of the target month, as Postgres does.
  const limit = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + months + 1, 0));
  limit.setUTCDate(Math.min(limit.getUTCDate(), today.getUTCDate()));
  return row.endDate !== null && row.endDate >= isoDay(today) && row.endDate <= isoDay(limit);
}

/** Same rule as contract_is_open in the database: unknown end dates count as open. */
function isOpen(row: ProjectSummary): boolean {
  return row.endDate === null || row.endDate >= isoDay(new Date());
}

function descending(a: string | number | null, b: string | number | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a > b ? -1 : 1;
}

function byEnding(a: ProjectSummary, b: ProjectSummary): number {
  const today = isoDay(new Date());
  const group = (row: ProjectSummary) => (row.endDate === null ? 2 : row.endDate >= today ? 0 : 1);
  if (group(a) !== group(b)) return group(a) - group(b);
  return group(a) === 0 ? descending(b.endDate, a.endDate) : descending(a.endDate, b.endDate);
}

export function sampleSearch(filters: ProjectFilters): ProjectPage {
  const wanted = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const matched = rows.filter((row) => {
    const haystack = Object.values(row).join(" ").toLowerCase();
    return (
      (filters.includeEnded || isOpen(row)) &&
      wanted.every((word) => haystack.includes(word)) &&
      (filters.agencies.length === 0 || filters.agencies.includes(row.agency ?? "")) &&
      (filters.vendors.length === 0 || filters.vendors.includes(row.vendor ?? "")) &&
      (filters.minValue === null || (row.value !== null && row.value >= filters.minValue)) &&
      (filters.maxValue === null || (row.value !== null && row.value <= filters.maxValue)) &&
      (filters.endsWithinMonths === null || endsWithin(row, filters.endsWithinMonths))
    );
  });
  matched.sort((a, b) => {
    if (filters.sort === "ending") return byEnding(a, b);
    if (filters.sort === "newest") return descending(a.startDate, b.startDate);
    return descending(a.value, b.value);
  });
  const pageCount = Math.max(1, Math.ceil(matched.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  return {
    items: matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: matched.length,
    totalValue: tally(matched).value,
    endingSoon: tally(matched.filter((row) => endsWithin(row, ENDING_SOON_MONTHS))),
    page,
    pageCount,
    source: "sample",
    updatedAt: null,
  };
}

function facet(key: "agency" | "vendor"): FacetOption[] {
  const options = new Map<string, FacetOption>();
  for (const row of rows.filter(isOpen)) {
    const name = row[key];
    if (name === null) continue;
    const option = options.get(name) ?? { name, count: 0, value: 0 };
    option.count += 1;
    option.value += row.value ?? 0;
    options.set(name, option);
  }
  return [...options.values()].sort((a, b) => b.count - a.count || b.value - a.value);
}

export function sampleFacets(): Facets {
  return { agencies: facet("agency"), vendors: facet("vendor") };
}

function tally(list: ProjectSummary[]): Tally {
  return { count: list.length, value: list.reduce((sum, row) => sum + (row.value ?? 0), 0) };
}

export function sampleOverview(): Overview {
  const soon = rows.filter((row) => endsWithin(row, ENDING_SOON_MONTHS));
  const largeEnding = rows
    .filter((row) => (row.value ?? 0) >= 50_000_000 && endsWithin(row, 6))
    .sort((a, b) => descending(a.value, b.value));
  const topByValue = (key: "agency" | "vendor") => facet(key).sort((a, b) => b.value - a.value).slice(0, 5);

  const now = new Date();
  const today = isoDay(now);
  const ninetyDaysAgo = isoDay(new Date(now.getTime() - 90 * 86_400_000));
  const months = Array.from({ length: ENDING_SOON_MONTHS }, (_, i) =>
    isoDay(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1))).slice(0, 7),
  );
  const lastMonth = months[months.length - 1];
  // Contracts ending in the leftover days after the last month count in the last entry.
  const monthOf = (row: ProjectSummary) => {
    const month = row.endDate?.slice(0, 7) ?? "";
    return month > lastMonth ? lastMonth : month;
  };

  const all = tally(rows.filter(isOpen));
  const ending = tally(soon);
  return {
    projectCount: all.count,
    totalValue: all.value,
    endingSoonCount: ending.count,
    endingSoonValue: ending.value,
    endingIn3Months: tally(rows.filter((row) => endsWithin(row, 3))),
    largeEndingIn6Months: tally(largeEnding),
    recentlyStarted: tally(
      rows.filter((row) => isOpen(row) && row.startDate !== null && row.startDate >= ninetyDaysAgo && row.startDate <= today),
    ),
    endingByMonth: months.map((month) => ({ month, ...tally(soon.filter((row) => monthOf(row) === month)) })),
    endingSoon: largeEnding.slice(0, 5),
    topAgencies: topByValue("agency"),
    topVendors: topByValue("vendor"),
    source: "sample",
    updatedAt: null,
  };
}

export function sampleProject(id: string) {
  const project = rows.find((row) => row.id === id);
  if (!project) return null;
  const open = rows.filter(isOpen);
  return {
    project,
    similar: open.filter((row) => row.id !== id && row.industry === project.industry).slice(0, 5),
    vendorTotals: project.vendor === null ? null : tally(open.filter((row) => row.vendor === project.vendor)),
    agencyTotals: project.agency === null ? null : tally(open.filter((row) => row.agency === project.agency)),
  };
}
