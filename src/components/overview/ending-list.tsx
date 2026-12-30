import Link from "next/link";
import { formatDate, formatMoney, vendorName } from "@/components/format";
import { projectHref } from "@/components/projects/project-href";
import { TermLine } from "@/components/projects/term";
import { Reported } from "@/components/ui/reported";
import type { ProjectSummary } from "@/types/project";

export function EndingList({
  projects,
  today,
  query,
}: {
  projects: ProjectSummary[];
  today: string;
  query: string;
}) {
  if (projects.length === 0) return <p className="text-muted">No contract of this size ends in the next 6 months.</p>;
  return (
    <ul className="-mx-3 divide-y divide-line">
      {projects.map((project) => (
        <Row key={project.id} project={project} today={today} query={query} />
      ))}
    </ul>
  );
}

function Row({ project, today, query }: { project: ProjectSummary; today: string; query: string }) {
  const { id, title, agency, vendor, value, startDate, endDate } = project;

  return (
    <li className="relative px-3 py-4 hover:bg-canvas">
      <div className="flex items-start justify-between gap-4">
        <Link
          href={projectHref(id, query)}
          title={title}
          className="line-clamp-2 min-w-0 font-semibold break-words after:absolute after:inset-0 hover:text-accent"
        >
          {title}
        </Link>
        <span className="shrink-0 text-base font-semibold tabular-nums">
          <Reported>{value === null ? null : formatMoney(value)}</Reported>
        </span>
      </div>
      <p className="mt-0.5 truncate text-muted">
        {agency ?? "Agency not reported"} · {vendor ? vendorName(vendor) : "Vendor not reported"}
      </p>
      <div className="mt-2.5 flex items-center justify-between gap-4 text-xs">
        <TermLine startDate={startDate} endDate={endDate} today={today} />
        {endDate && (
          <span className="text-muted tabular-nums max-sm:hidden">Ends {formatDate(endDate)}</span>
        )}
      </div>
    </li>
  );
}
