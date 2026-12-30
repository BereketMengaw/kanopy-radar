import Link from "next/link";
import { formatMoney, pluralize, vendorName } from "@/components/format";
import { ArrowRightIcon } from "@/components/ui/icons";
import { cardClass } from "@/components/ui/section";
import { toQueryString } from "@/lib/filters";
import type { ProjectDetail, Tally } from "@/types/project";

export function MoreFrom({ project }: { project: ProjectDetail }) {
  const { vendor, agency, vendorTotals, agencyTotals } = project;
  return (
    <>
      {vendor && (
        <MoreLink
          title="More from this vendor"
          name={vendorName(vendor)}
          totals={vendorTotals}
          href={`/projects?${toQueryString({ vendors: [vendor] })}`}
        />
      )}
      {agency && (
        <MoreLink
          title="More from this agency"
          name={agency}
          totals={agencyTotals}
          href={`/projects?${toQueryString({ agencies: [agency] })}`}
        />
      )}
    </>
  );
}

function MoreLink({
  title,
  name,
  totals,
  href,
}: {
  title: string;
  name: string;
  totals: Tally | null;
  href: string;
}) {
  // The totals include this contract, so one means there is nothing more to see.
  if (!totals || totals.count < 2) return null;
  return (
    <Link
      href={href}
      className={`group flex items-center justify-between gap-4 px-5 py-4 transition-shadow hover:shadow-md hover:shadow-ink/10 ${cardClass}`}
    >
      <span className="min-w-0">
        <span className="block text-muted">{title}</span>
        <span title={name} className="mt-0.5 block truncate font-semibold group-hover:text-accent">
          {name}
        </span>
        <span className="mt-0.5 block text-muted tabular-nums">
          {pluralize(totals.count, "contract")}, {formatMoney(totals.value)} to date
        </span>
      </span>
      <span className="text-accent">
        <ArrowRightIcon />
      </span>
    </Link>
  );
}
