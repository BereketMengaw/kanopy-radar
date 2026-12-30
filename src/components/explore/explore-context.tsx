"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  createContext,
  use,
  useMemo,
  useOptimistic,
  useTransition,
  type ReactNode,
} from "react";
import { parseFilters, toQueryString } from "@/lib/filters";
import type { ProjectFilters } from "@/types/project";

interface Explore {
  /** The filters as the user last set them, even while the new results load. */
  filters: ProjectFilters;
  pending: boolean;
  /** Changes some filters and returns to page 1, unless the change is the page itself. */
  update: (change: Partial<ProjectFilters>) => void;
}

const ExploreContext = createContext<Explore | null>(null);

export function useExplore(): Explore {
  const explore = use(ExploreContext);
  if (!explore) throw new Error("useExplore must be used inside ExploreProvider");
  return explore;
}

export function exploreHref(filters: Partial<ProjectFilters>): string {
  const query = toQueryString(filters);
  return query ? `/projects?${query}` : "/projects";
}

export function ExploreProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlFilters = useMemo(() => {
    const params: Record<string, string[]> = {};
    for (const key of searchParams.keys()) params[key] = searchParams.getAll(key);
    return parseFilters(params);
  }, [searchParams]);
  const [filters, setFilters] = useOptimistic(urlFilters);
  const [pending, startTransition] = useTransition();

  function update(change: Partial<ProjectFilters>) {
    const next = { ...filters, page: 1, ...change };
    startTransition(() => {
      setFilters(next);
      router.push(exploreHref(next), { scroll: false });
    });
    if (change.page) window.scrollTo({ top: 0 });
  }

  return <ExploreContext value={{ filters, pending, update }}>{children}</ExploreContext>;
}
