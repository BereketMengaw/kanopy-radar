"use client";

import { Suspense, useLayoutEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { FilterIcon } from "@/components/ui/icons";
import { useExplore } from "./explore-context";
import { FilterDrawer } from "./filter-drawer";
import { FilterGroups } from "./filter-groups";
import { countFilters, type FacetLists } from "./options";

/** Below lg, where there is no room for the sidebar. */
export function DrawerButton({ facets }: { facets: Promise<FacetLists> }) {
  const { filters } = useExplore();
  const [open, setOpen] = useState(false);
  // Pages are hidden, not removed, on navigation. Do not come back to an open drawer.
  useLayoutEffect(() => () => setOpen(false), []);
  const active = countFilters(filters);

  return (
    <>
      <Button variant="secondary" className="flex-1" onClick={() => setOpen(true)}>
        <FilterIcon />
        Filters{active > 0 && ` (${active})`}
      </Button>
      {open && (
        <FilterDrawer onClose={() => setOpen(false)}>
          <Suspense fallback={<p className="py-4 text-muted">Loading filters…</p>}>
            <FilterGroups facets={facets} />
          </Suspense>
        </FilterDrawer>
      )}
    </>
  );
}
