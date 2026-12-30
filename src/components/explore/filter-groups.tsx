"use client";

import { use, useState, type ReactNode } from "react";
import { vendorName } from "@/components/format";
import { ChevronDownIcon } from "@/components/ui/icons";
import { EndDateFilter } from "./end-date-filter";
import { EndedSwitch } from "./ended-switch";
import { useExplore } from "./explore-context";
import { FacetFilter } from "./facet-filter";
import type { FacetLists } from "./options";
import { ValueFilter } from "./value-filter";

/** Most agencies start with the same words, which would push the part that differs out of view. */
const agencyLabel = (name: string) => name.replace(/^Department of (the )?/i, "");

/** The same groups serve the desktop sidebar and the phone drawer. */
export function FilterGroups({ facets }: { facets: Promise<FacetLists> }) {
  const { agencies, vendors } = use(facets);
  const { filters, update } = useExplore();
  const hasValue = filters.minValue !== null || filters.maxValue !== null;

  return (
    <div className="divide-y divide-line">
      <EndedSwitch
        on={Boolean(filters.includeEnded)}
        onChange={(includeEnded) => update({ includeEnded })}
      />
      <Group title="Agency" active={filters.agencies.length} startsOpen>
        <FacetFilter
          noun="agencies"
          options={agencies}
          shorten={agencyLabel}
          selected={filters.agencies}
          onChange={(names) => update({ agencies: names })}
        />
      </Group>
      <Group title="Value" active={Number(hasValue)} startsOpen>
        <ValueFilter
          min={filters.minValue}
          max={filters.maxValue}
          onChange={(minValue, maxValue) => update({ minValue, maxValue })}
        />
      </Group>
      <Group title="End date" active={Number(filters.endsWithinMonths !== null)}>
        <EndDateFilter
          months={filters.endsWithinMonths}
          onChange={(endsWithinMonths) => update({ endsWithinMonths })}
        />
      </Group>
      <Group title="Vendor" active={filters.vendors.length}>
        <FacetFilter
          noun="vendors"
          options={vendors}
          display={vendorName}
          selected={filters.vendors}
          onChange={(names) => update({ vendors: names })}
        />
      </Group>
      {/* The facets are not narrowed by the other filters. */}
      <p className="py-3 text-xs text-muted">Counts cover open contracts.</p>
    </div>
  );
}

function Group({
  title,
  active,
  startsOpen = false,
  children,
}: {
  title: string;
  /** How many choices are in use. */
  active: number;
  startsOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(startsOpen || active > 0);
  const [wasActive, setWasActive] = useState(active > 0);

  // Opens when a quick view or Back puts it in use. Clearing it does not close it.
  if (wasActive !== active > 0) {
    setWasActive(active > 0);
    if (active > 0) setOpen(true);
  }

  return (
    <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)} className="group">
      <summary className="flex list-none items-center gap-2 rounded-md py-3 font-semibold hover:text-accent [&::-webkit-details-marker]:hidden">
        {title}
        {active > 0 && (
          <span className="rounded-full bg-accent-soft px-2 text-xs leading-5 text-accent-strong tabular-nums">
            {active}
            <span className="sr-only"> selected</span>
          </span>
        )}
        <span className="ml-auto text-muted transition-transform group-open:rotate-180">
          <ChevronDownIcon />
        </span>
      </summary>
      {/* Long lists are only rendered while their group is open. */}
      {open && <div className="pb-3">{children}</div>}
    </details>
  );
}
