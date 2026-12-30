"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "@/components/ui/icons";

type NavigationApi = {
  currentEntry: { index: number } | null;
  entries: () => { url: string | null }[];
};

/** True when the browser's Back button would land on this exact list. */
function cameFrom(href: string): boolean {
  const api = (window as unknown as { navigation?: NavigationApi }).navigation;
  if (!api?.currentEntry) return false;
  const previous = api.entries()[api.currentEntry.index - 1];
  return previous?.url === new URL(href, window.location.href).href;
}

/** A plain link to the list. When the list is one step back, going back also keeps its scroll position. */
export function BackToResults({ href }: { href: string }) {
  const router = useRouter();

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        if (!cameFrom(href)) return;
        event.preventDefault();
        router.back();
      }}
      className="inline-flex items-center gap-2 font-medium text-accent hover:text-accent-strong hover:underline"
    >
      <ArrowLeftIcon />
      Back to results
    </Link>
  );
}
