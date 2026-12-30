"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { formatMoney, vendorName } from "@/components/format";
import { projectHref } from "@/components/projects/project-href";
import { ChevronRightIcon } from "@/components/ui/icons";
import { cardClass } from "@/components/ui/section";
import type { ProjectSummary } from "@/types/project";
import { AgencyTile } from "./agency-tile";
import { RowTerm } from "./row-term";

/**
 * A click on a row opens the preview. Below md there is no room for one, so
 * the whole row is a link to the project. The row's columns follow the width
 * of the list, not the screen, because the preview and the sidebar change it.
 */
export function ResultsList({
  items,
  today,
  query,
  selectedId,
  onPreview,
}: {
  items: ProjectSummary[];
  today: string;
  query: string;
  selectedId: string | null;
  /** `button` is set when the preview was opened from its button, null for a click on the row. */
  onPreview: (id: string, button: HTMLElement | null) => void;
}) {
  return (
    // The role is not redundant: Safari drops list semantics when list-style is none.
    <ul role="list" aria-label="Contracts" className={`@container divide-y divide-line ${cardClass}`}>
      {items.map((project) => (
        <Row
          key={project.id}
          project={project}
          today={today}
          href={projectHref(project.id, query)}
          selected={project.id === selectedId}
          onPreview={(button) => onPreview(project.id, button)}
        />
      ))}
    </ul>
  );
}

function Row({
  project,
  today,
  href,
  selected,
  onPreview,
}: {
  project: ProjectSummary;
  today: string;
  href: string;
  selected: boolean;
  onPreview: (button: HTMLElement | null) => void;
}) {
  const { title, awardId, agency, vendor, value, startDate, endDate } = project;

  function onClick(event: MouseEvent) {
    if ((event.target as Element).closest("a, button")) return;
    // Dragging to copy text is not a click on the row.
    if (window.getSelection()?.toString()) return;
    onPreview(null);
  }

  return (
    <li
      onClick={onClick}
      className={`group/row relative flex gap-4 px-4 py-4 transition-colors first:rounded-t-xl last:rounded-b-xl md:cursor-pointer @3xl:px-5 ${
        selected
          ? "bg-accent-soft before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent"
          : "hover:bg-canvas has-focus-visible:bg-canvas"
      }`}
    >
      <span className="@max-md:hidden">
        <AgencyTile agency={agency} />
      </span>
      <div className="flex min-w-0 flex-1 gap-x-6 gap-y-3 @max-xl:flex-col @3xl:items-center">
        <div className="min-w-0 flex-1">
          <h3>
            <Link
              href={href}
              title={title}
              className="line-clamp-2 text-base leading-snug font-semibold break-words hover:text-accent group-hover/row:text-accent max-md:after:absolute max-md:after:inset-0"
            >
              {title}
            </Link>
          </h3>
          <p className="mt-1 text-muted @3xl:flex @3xl:items-baseline @3xl:gap-3">
            <span className="line-clamp-2 @3xl:line-clamp-1">
              {agency ?? "Agency not reported"} · {vendor ? vendorName(vendor) : "Vendor not reported"}
            </span>
            <span className="block shrink-0 text-xs @max-3xl:mt-0.5">
              <span className="sr-only">Award ID </span>
              {awardId}
            </span>
          </p>
        </div>
        <div className="shrink-0 tabular-nums @max-xl:flex @max-xl:items-start @max-xl:justify-between @max-xl:gap-4 @xl:w-44 @3xl:flex @3xl:w-72 @3xl:items-center @3xl:gap-6">
          <p className="text-lg leading-snug font-bold tracking-tight @3xl:w-24 @3xl:text-right">
            <span className="sr-only">Value to date </span>
            {value === null ? (
              <span className="text-sm font-normal tracking-normal text-muted">Value not reported</span>
            ) : (
              formatMoney(value)
            )}
          </p>
          <div className="text-xs @xl:max-3xl:mt-1.5 @3xl:flex-1">
            <RowTerm startDate={startDate} endDate={endDate} today={today} />
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label={`Preview ${title}`}
        aria-expanded={selected}
        onClick={(event) => onPreview(event.currentTarget)}
        className="flex size-8 shrink-0 items-center justify-center self-center rounded-md text-muted group-hover/row:text-accent hover:bg-line max-md:hidden"
      >
        <ChevronRightIcon />
      </button>
    </li>
  );
}
