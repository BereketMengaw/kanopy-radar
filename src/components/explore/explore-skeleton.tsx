import { cardClass } from "@/components/ui/section";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { BrandBand } from "./brand-band";

/** The real heading with nothing under it yet, so the page does not jump. */
export function ExploreSkeleton() {
  return (
    <>
      <BrandBand />
      <div className="mt-6">
        <ResultsSkeleton />
      </div>
    </>
  );
}

export function SidebarSkeleton() {
  return (
    <Loading label="Loading filters">
      <div className="space-y-3 py-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-5" />
        ))}
      </div>
    </Loading>
  );
}

export function ResultsSkeleton() {
  return (
    <Loading label="Loading contracts">
      <Skeleton className="h-7 w-40" />
      <Skeleton className="mt-1.5 h-4 w-72 max-w-full" />
      <div className={`mt-4 divide-y divide-line ${cardClass}`}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-5 py-4">
            <Skeleton className="size-11 shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-2/5" />
            </div>
            <Skeleton className="h-8 w-40 max-sm:hidden" />
          </div>
        ))}
      </div>
    </Loading>
  );
}
