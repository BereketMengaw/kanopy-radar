"use client";

import { inputClass } from "@/components/ui/input";
import { SORTS, type Sort } from "@/types/project";
import { useExplore } from "./explore-context";
import { SORT_LABELS } from "./options";

export function SortSelect({ className = "" }: { className?: string }) {
  const { filters, update } = useExplore();
  return (
    <label className={`flex shrink-0 items-center gap-2 text-muted ${className}`}>
      <span className="max-lg:sr-only">Sort by</span>
      <select
        value={filters.sort}
        onChange={(event) => update({ sort: event.target.value as Sort })}
        className={`${inputClass} max-lg:w-full`}
      >
        {SORTS.map((sort) => (
          <option key={sort} value={sort}>
            {SORT_LABELS[sort]}
          </option>
        ))}
      </select>
    </label>
  );
}
