import { Loading, Skeleton } from "@/components/ui/skeleton";

export default function ProjectLoading() {
  return (
    <Loading label="Loading project">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="mt-3 h-56" />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </div>
    </Loading>
  );
}
