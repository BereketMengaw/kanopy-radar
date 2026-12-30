import { Suspense, type ReactNode } from "react";
import { BrandBand } from "@/components/explore/brand-band";
import { DrawerButton } from "@/components/explore/drawer-button";
import { ExploreProvider } from "@/components/explore/explore-context";
import { ExploreSearch } from "@/components/explore/explore-search";
import { ExploreSkeleton, SidebarSkeleton } from "@/components/explore/explore-skeleton";
import { FilterChips } from "@/components/explore/filter-chips";
import { FilterGroups } from "@/components/explore/filter-groups";
import type { FacetLists } from "@/components/explore/options";
import { QuickViews } from "@/components/explore/quick-views";
import { SortSelect } from "@/components/explore/sort-select";
import { cardClass } from "@/components/ui/section";
import { getFacets } from "@/lib/projects";
import type { FacetOption } from "@/types/project";

/*
 * The filters live in the layout, not the page, because a layout is not
 * rendered again when only the query string changes. The long agency and vendor
 * lists are therefore sent once, not on every filter change.
 */
export default function ExploreLayout({ children }: { children: ReactNode }) {
  // Not awaited: the sidebar and the drawer share it, and the results do not wait for it.
  const facets = loadFacets();

  return (
    <Suspense fallback={<ExploreSkeleton />}>
      <ExploreProvider>
        <BrandBand>
          <ExploreSearch />
          <QuickViews />
        </BrandBand>
        <div className="group/explore mt-6 flex items-start gap-6">
          {/* Gives its room to the preview when all three columns would not fit. */}
          <aside
            aria-label="Filters"
            className={`sticky top-4 max-h-[calc(100dvh-2rem)] w-64 shrink-0 overflow-y-auto px-4 max-lg:hidden max-[100rem]:group-has-data-preview/explore:hidden ${cardClass}`}
          >
            <Suspense fallback={<SidebarSkeleton />}>
              <FilterGroups facets={facets} />
            </Suspense>
          </aside>
          <div className="min-w-0 flex-1">
            {/* On wide screens the sidebar and the results header do these jobs. */}
            <div className="mb-4 flex gap-2 lg:hidden">
              <DrawerButton facets={facets} />
              <SortSelect className="flex-1" />
            </div>
            <FilterChips />
            {children}
          </div>
        </div>
      </ExploreProvider>
    </Suspense>
  );
}

async function loadFacets(): Promise<FacetLists> {
  const { agencies, vendors } = await getFacets();
  return { agencies: agencies.map(slim), vendors: vendors.map(slim) };
}

function slim({ name, count }: FacetOption) {
  return { name, count };
}
