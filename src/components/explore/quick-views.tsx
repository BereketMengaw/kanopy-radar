"use client";

import Link from "next/link";
import { ENDING_SOON_MONTHS, type ProjectFilters } from "@/types/project";
import { toQueryString } from "@/lib/filters";
import { exploreHref, useExplore } from "./explore-context";
import { NO_FILTERS } from "./options";

const EVERYTHING = { ...NO_FILTERS, includeEnded: false, sort: "value" } satisfies Partial<ProjectFilters>;

const VIEWS: { label: string; filters: Partial<ProjectFilters> }[] = [
  { label: "All", filters: EVERYTHING },
  {
    label: "Ending soon",
    filters: { ...EVERYTHING, endsWithinMonths: ENDING_SOON_MONTHS, sort: "ending" },
  },
  { label: "$50M+", filters: { ...EVERYTHING, minValue: 50_000_000 } },
  { label: "Newest", filters: { ...EVERYTHING, sort: "newest" } },
];

/** Ready-made URLs. One is active only when the current list is exactly that view, on any page. */
export function QuickViews() {
  const { filters, update } = useExplore();
  const current = toQueryString({ ...filters, page: 1 });

  return (
    <nav aria-label="Quick views" className="mt-4">
      <ul className="flex flex-wrap gap-1.5 sm:gap-2">
        {VIEWS.map((view) => {
          const active = toQueryString(view.filters) === current;
          return (
            <li key={view.label}>
              <Link
                href={exploreHref(view.filters)}
                aria-current={active ? "page" : undefined}
                onNavigate={(event) => {
                  event.preventDefault();
                  update(view.filters);
                }}
                className={`flex h-9 items-center rounded-full border px-2.5 font-medium whitespace-nowrap outline-on-brand sm:px-4 ${
                  active
                    ? "border-on-brand bg-on-brand text-brand"
                    : "border-brand-line bg-brand-raised text-on-brand hover:border-on-brand-muted"
                }`}
              >
                {view.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
