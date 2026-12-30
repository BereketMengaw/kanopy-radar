import type { Metadata } from "next";
import { Results } from "@/components/explore/results";
import { LastUpdated, SampleNotice } from "@/components/ui/data-status";
import { getToday } from "@/components/today";
import { parseFilters } from "@/lib/filters";
import { searchProjects } from "@/lib/projects";

export const metadata: Metadata = { title: "Explore" };

export default async function ExplorePage({ searchParams }: PageProps<"/projects">) {
  const result = await searchProjects(parseFilters(await searchParams));
  const today = await getToday();

  return (
    <>
      <SampleNotice source={result.source} />
      <Results result={result} today={today} />
      <LastUpdated
        source={result.source}
        updatedAt={result.updatedAt}
        className="mt-6 text-xs text-muted"
      />
    </>
  );
}
