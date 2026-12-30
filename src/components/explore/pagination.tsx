"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { formatCount } from "@/components/format";
import { PAGE_SIZE } from "@/types/project";
import { exploreHref, useExplore } from "./explore-context";

/** First, last, and the pages around the current one. null marks a gap. */
function pageList(page: number, pageCount: number): (number | null)[] {
  const list: (number | null)[] = [];
  let previous = 0;
  for (let number = 1; number <= pageCount; number++) {
    const show = number === 1 || number === pageCount || Math.abs(number - page) <= 1;
    if (!show) continue;
    if (number - previous > 1) list.push(null);
    list.push(number);
    previous = number;
  }
  return list;
}

export function Pagination({
  page,
  pageCount,
  total,
}: {
  page: number;
  pageCount: number;
  total: number;
}) {
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 tabular-nums">
      <p className="text-muted">
        {formatCount(first)}–{formatCount(last)} of {formatCount(total)}
      </p>
      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-1">
          {page > 1 && <PageLink page={page - 1}>Previous</PageLink>}
          {pageList(page, pageCount).map((number, index) =>
            number === null ? (
              <span key={`gap-${index}`} className="px-1 text-muted max-sm:hidden">
                …
              </span>
            ) : (
              <PageLink key={number} page={number} current={number === page} number>
                {formatCount(number)}
              </PageLink>
            ),
          )}
          {page < pageCount && <PageLink page={page + 1}>Next</PageLink>}
        </nav>
      )}
    </div>
  );
}

function PageLink({
  page,
  current = false,
  number = false,
  children,
}: {
  page: number;
  current?: boolean;
  /** Numbers are hidden on phones, where Previous and Next are enough. */
  number?: boolean;
  children: ReactNode;
}) {
  const { filters, update } = useExplore();
  return (
    <Link
      href={exploreHref({ ...filters, page })}
      aria-label={number ? `Page ${page}` : undefined}
      aria-current={current ? "page" : undefined}
      onNavigate={(event) => {
        // Same address, but through update() so the list shows that it is loading.
        event.preventDefault();
        update({ page });
      }}
      className={`flex h-9 min-w-9 items-center justify-center rounded-md px-2 font-medium ${
        number ? "max-sm:hidden" : ""
      } ${current ? "bg-accent-soft text-accent-strong" : "text-ink hover:bg-line"}`}
    >
      {children}
    </Link>
  );
}
