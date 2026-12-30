import type { ReactNode } from "react";
import { formatDate, formatMoneyFull, formatTimeLeft, isEndingSoon, termUsed } from "@/components/format";
import { Progress } from "@/components/ui/progress";
import { Reported } from "@/components/ui/reported";
import { cardClass } from "@/components/ui/section";
import type { ProjectDetail } from "@/types/project";

export function ProgressCards({ project, today }: { project: ProjectDetail; today: string }) {
  return (
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <TimeCard project={project} today={today} />
      <MoneyCard project={project} />
    </div>
  );
}

function TimeCard({ project, today }: { project: ProjectDetail; today: string }) {
  const { startDate, endDate, potentialEndDate } = project;
  const used = termUsed(startDate, endDate, today);
  const soon = isEndingSoon(endDate, today);
  const headline = !endDate
    ? null
    : endDate > today
      ? formatTimeLeft(endDate, today)
      : formatTimeLeft(endDate, today);

  return (
    <Card title="Time left" headline={headline} soon={soon} aside={used !== null && `${used}% of the term used`}>
      {used !== null && <Progress size="lg" percent={used} tone={soon ? "soon" : "accent"} />}
      <Ends
        left={["Start", startDate && formatDate(startDate)]}
        right={["End", endDate && formatDate(endDate)]}
      />
      {potentialEndDate && endDate && potentialEndDate > endDate && potentialEndDate >= today && (
        <p className="mt-3 text-muted">
          Options could extend it to {formatDate(potentialEndDate)}.
        </p>
      )}
    </Card>
  );
}

function MoneyCard({ project }: { project: ProjectDetail }) {
  const { value, potentialValue } = project;
  const open = value !== null && potentialValue !== null ? potentialValue - value : null;
  const percent =
    value !== null && potentialValue !== null && potentialValue > 0
      ? committedPercent(value, potentialValue)
      : null;

  return (
    <Card
      title="Value to date"
      headline={value === null ? null : formatMoneyFull(value)}
      aside={percent !== null && `${percent}% committed`}
    >
      {percent !== null && <Progress size="lg" percent={percent} />}
      <Ends
        left={["Not committed yet", open === null ? null : formatMoneyFull(Math.max(0, open))]}
        right={["Potential value", potentialValue === null ? null : formatMoneyFull(potentialValue)]}
      />
    </Card>
  );
}

/** Rounded, but only says 100% when nothing is left to commit. */
function committedPercent(value: number, potential: number): number {
  const percent = Math.round((value / potential) * 100);
  return percent === 100 && value < potential ? 99 : percent;
}

function Card({
  title,
  headline,
  aside,
  soon = false,
  children,
}: {
  title: string;
  headline: string | null;
  aside: string | false;
  soon?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={`p-5 md:p-6 ${cardClass}`}>
      <h2 className="text-muted">{title}</h2>
      <div className="mt-1 mb-4 flex flex-wrap items-baseline justify-between gap-x-4 tabular-nums">
        <p className={`text-2xl font-bold tracking-tight ${soon ? "text-soon" : ""}`}>
          <Reported>{headline}</Reported>
        </p>
        {aside && <p className="font-medium">{aside}</p>}
      </div>
      {children}
    </section>
  );
}

type End = [label: string, value: string | null];

function Ends({ left, right }: { left: End; right: End }) {
  return (
    <dl className="mt-3 flex justify-between gap-4 tabular-nums">
      {[left, right].map(([label, value], index) => (
        <div key={label} className={index === 1 ? "text-right" : undefined}>
          <dt className="text-xs text-muted">{label}</dt>
          <dd className="font-medium">
            <Reported>{value}</Reported>
          </dd>
        </div>
      ))}
    </dl>
  );
}
