import {
  SORTS,
  type ProjectFilters,
  type Sort,
} from "@/types/project";

/** Pure: safe to import from client components. */

type RawParams = Record<string, string | string[] | undefined>;

const MAX_QUERY = 200;
const MAX_NAMES = 50;
const MAX_NAME_LENGTH = 200;
const MAX_VALUE = 1e13;
const MAX_MONTHS = 120;
const MAX_PAGE = 10_000;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function names(value: string | string[] | undefined): string[] {
  const list = value === undefined ? [] : Array.isArray(value) ? value : [value];
  const clean = list
    .map((name) => name.trim())
    .filter((name) => name.length > 0 && name.length <= MAX_NAME_LENGTH);
  return [...new Set(clean)].slice(0, MAX_NAMES);
}

function amount(value: string | string[] | undefined): number | null {
  const text = first(value).trim();
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  const parsed = Number(text);
  return parsed <= MAX_VALUE ? parsed : null;
}

function integer(value: string | string[] | undefined, max: number): number | null {
  const text = first(value).trim();
  if (!/^\d{1,9}$/.test(text)) return null;
  const parsed = Number(text);
  return parsed >= 1 && parsed <= max ? parsed : null;
}

/** Reads untrusted URL parameters. Anything invalid falls back to its default. */
export function parseFilters(searchParams: RawParams): ProjectFilters {
  const sort = first(searchParams.sort);
  return {
    // Control characters (including NUL, which Postgres rejects) become spaces.
    q: first(searchParams.q)
      .replace(/\p{Cc}/gu, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, MAX_QUERY),
    agencies: names(searchParams.agency),
    vendors: names(searchParams.vendor),
    minValue: amount(searchParams.min),
    maxValue: amount(searchParams.max),
    endsWithinMonths: integer(searchParams.ends, MAX_MONTHS),
    includeEnded: first(searchParams.ended) === "1",
    sort: (SORTS as readonly string[]).includes(sort) ? (sort as Sort) : "value",
    page: integer(searchParams.page, MAX_PAGE) ?? 1,
  };
}

/** Builds a query string without the leading "?". Default values are skipped. */
export function toQueryString(filters: Partial<ProjectFilters>): string {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  for (const name of filters.agencies ?? []) params.append("agency", name);
  for (const name of filters.vendors ?? []) params.append("vendor", name);
  if (filters.minValue != null) params.set("min", String(filters.minValue));
  if (filters.maxValue != null) params.set("max", String(filters.maxValue));
  if (filters.endsWithinMonths != null) params.set("ends", String(filters.endsWithinMonths));
  if (filters.includeEnded) params.set("ended", "1");
  if (filters.sort && filters.sort !== "value") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}
