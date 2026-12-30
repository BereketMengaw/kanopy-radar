import { Loading, Skeleton } from "@/components/ui/skeleton";

export default function OverviewLoading() {
  return (
    <Loading label="Loading overview">
      <Skeleton className="h-80" />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
        <Skeleton className="h-44" />
      </div>
      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_2.5fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </Loading>
  );
}
