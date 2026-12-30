"use client";

import { vendorName } from "@/components/format";
import { CloseIcon } from "@/components/ui/icons";
import type { ProjectFilters } from "@/types/project";
import { useExplore } from "./explore-context";
import { endLabel, NO_FILTERS, valueLabel } from "./options";

interface Chip {
  key: string;
  label: string;
  remove: Partial<ProjectFilters>;
}

function chipsFor(filters: ProjectFilters): Chip[] {
  const { q, agencies, vendors, minValue, maxValue, endsWithinMonths, includeEnded } = filters;
  const chips: Chip[] = [];
  if (q) chips.push({ key: "q", label: `“${q}”`, remove: { q: "" } });
  for (const name of agencies) {
    chips.push({
      key: `agency ${name}`,
      label: name,
      remove: { agencies: agencies.filter((other) => other !== name) },
    });
  }
  for (const name of vendors) {
    chips.push({
      key: `vendor ${name}`,
      label: vendorName(name),
      remove: { vendors: vendors.filter((other) => other !== name) },
    });
  }
  if (minValue !== null || maxValue !== null) {
    chips.push({
      key: "value",
      label: valueLabel(minValue, maxValue),
      remove: { minValue: null, maxValue: null },
    });
  }
  if (endsWithinMonths !== null) {
    chips.push({ key: "ends", label: endLabel(endsWithinMonths), remove: { endsWithinMonths: null } });
  }
  if (includeEnded) {
    chips.push({ key: "ended", label: "Includes ended", remove: { includeEnded: false } });
  }
  return chips;
}

export function FilterChips() {
  const { filters, update } = useExplore();
  const chips = chipsFor(filters);
  if (chips.length === 0) return null;

  return (
    <ul aria-label="Active filters" className="mb-4 flex flex-wrap items-center gap-2">
      {chips.map(({ key, label, remove }) => (
        <li key={key} className="max-w-full">
          <button
            type="button"
            aria-label={`Remove filter: ${label}`}
            onClick={() => update(remove)}
            className="flex h-7 max-w-full items-center gap-1 rounded-full bg-accent-soft pr-2 pl-3 text-accent-strong hover:underline"
          >
            <span title={label} className="max-w-72 truncate">
              {label}
            </span>
            <CloseIcon />
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={() => update(NO_FILTERS)}
          className="h-7 px-1 font-medium text-accent hover:text-accent-strong hover:underline"
        >
          Clear all
        </button>
      </li>
    </ul>
  );
}
