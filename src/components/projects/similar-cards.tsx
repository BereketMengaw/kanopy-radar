import Link from "next/link";
import { formatMoney, vendorName } from "@/components/format";
import { Reported } from "@/components/ui/reported";
import { cardClass } from "@/components/ui/section";
import type { ProjectSummary } from "@/types/project";
import { projectHref } from "./project-href";
import { TermLine } from "./term";

export function SimilarCards({
  projects,
  today,
  query,
}: {
  projects: ProjectSummary[];
  today: string;
  query: string;
}) {
  if (projects.length === 0) return <p className="text-muted">No similar contracts found.</p>;
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {projects.map(({ id, title, agency, vendor, value, startDate, endDate }) => (
        <li
          key={id}
          className={`relative flex flex-col p-5 transition-shadow hover:shadow-md hover:shadow-ink/10 ${cardClass}`}
        >
          <Link
            href={projectHref(id, query)}
            title={title}
            className="line-clamp-2 font-semibold break-words after:absolute after:inset-0 hover:text-accent"
          >
            {title}
          </Link>
          <p className="mt-1.5 truncate">
            <Reported>{agency}</Reported>
          </p>
          <p className="truncate text-muted">
            <Reported>{vendor && vendorName(vendor)}</Reported>
          </p>
          <p className="mt-auto pt-4 text-xl font-bold tracking-tight tabular-nums">
            <Reported>{value === null ? null : formatMoney(value)}</Reported>
          </p>
          <div className="mt-2 text-xs">
            <TermLine startDate={startDate} endDate={endDate} today={today} />
          </div>
        </li>
      ))}
    </ul>
  );
}
