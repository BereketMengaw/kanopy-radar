import type { ReactNode } from "react";
import { formatCount, formatMoney } from "@/components/format";
import { Progress } from "@/components/ui/progress";
import { cardClass } from "@/components/ui/section";
import { ENDING_SOON_MONTHS, type Overview } from "@/types/project";

export function HeadlineFigures({ overview }: { overview: Overview }) {
  const { projectCount, totalValue, endingSoonCount, endingSoonValue } = overview;
  const share = projectCount > 0 ? Math.round((endingSoonCount / projectCount) * 100) : 0;

  return (
    <dl className="grid grid-cols-2 gap-4 *:last:col-span-2 sm:grid-cols-3 sm:*:last:col-span-1 lg:grid-cols-1 lg:grid-rows-3">
      <Figure label="Contracts tracked" value={formatCount(projectCount)} />
      <Figure label="Total value to date" value={formatMoney(totalValue)} />
      <Figure label={`Ending in ${ENDING_SOON_MONTHS} months`} value={formatCount(endingSoonCount)}>
        <Progress percent={share} tone="soon" />
        <p className="mt-2 text-muted tabular-nums">
          {share}% of all contracts, {formatMoney(endingSoonValue)}
        </p>
      </Figure>
    </dl>
  );
}

function Figure({ label, value, children }: { label: string; value: string; children?: ReactNode }) {
  return (
    <div className={`flex flex-col justify-center px-5 py-4 md:px-6 ${cardClass}`}>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-0.5 text-3xl font-bold tracking-tight tabular-nums">{value}</dd>
      {children && <dd className="mt-3">{children}</dd>}
    </div>
  );
}
