import type { ProjectFilters, Sort } from "@/types/project";
import { formatMoney } from "@/components/format";

export interface Option {
  name: string;
  count: number;
}

export interface FacetLists {
  agencies: Option[];
  vendors: Option[];
}

/** Every tracked contract is $10M or more. */
export const VALUE_RANGES: { label: string; min: number | null; max: number | null }[] = [
  { label: "Any value", min: null, max: null },
  { label: "$10M-$25M", min: 10e6, max: 25e6 },
  { label: "$25M-$50M", min: 25e6, max: 50e6 },
  { label: "$50M-$100M", min: 50e6, max: 100e6 },
  { label: "$100M+", min: 100e6, max: null },
];

export const END_WINDOWS = [3, 6, 12, 18, 24];

export const SORT_LABELS: Record<Sort, string> = {
  value: "Highest value",
  ending: "Ending soonest",
  newest: "Newest",
};

export const endLabel = (months: number) => `Ends within ${months} ${months === 1 ? "month" : "months"}`;

export function valueLabel(min: number | null, max: number | null): string {
  if (min !== null && max !== null) return `${formatMoney(min)} to ${formatMoney(max)}`;
  if (min !== null) return `${formatMoney(min)} or more`;
  if (max !== null) return `Up to ${formatMoney(max)}`;
  return "Any value";
}

/** Everything "Clear all" resets. The sort order stays. */
export const NO_FILTERS = {
  q: "",
  agencies: [],
  vendors: [],
  minValue: null,
  maxValue: null,
  endsWithinMonths: null,
  includeEnded: false,
} satisfies Partial<ProjectFilters>;

export function countFilters(filters: ProjectFilters): number {
  return (
    filters.agencies.length +
    filters.vendors.length +
    Number(filters.minValue !== null || filters.maxValue !== null) +
    Number(filters.endsWithinMonths !== null) +
    Number(Boolean(filters.includeEnded))
  );
}
