import { formatTimeLeft, isEndingSoon, termUsed } from "@/components/format";
import { Progress } from "@/components/ui/progress";

interface Term {
  startDate: string | null;
  endDate: string | null;
  today: string;
}

/** Bar only. Shows nothing when a date is missing or the term is over. */
export function TermBar({ startDate, endDate, today }: Term) {
  const used = termUsed(startDate, endDate, today);
  if (used === null || !endDate || endDate < today) return null;
  return <Progress percent={used} tone={isEndingSoon(endDate, today) ? "soon" : "accent"} />;
}

/** Bar and words: "82% of the term used, 3 months left". */
export function TermLine({ startDate, endDate, today }: Term) {
  const used = termUsed(startDate, endDate, today);
  const text = [
    used !== null && endDate && endDate >= today && `${used}% of the term used`,
    timeLeft(endDate, today),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 tabular-nums">
      <span className="w-24 empty:hidden">
        <TermBar startDate={startDate} endDate={endDate} today={today} />
      </span>
      <span className={isEndingSoon(endDate, today) ? "font-medium text-soon" : "text-muted"}>
        {text.charAt(0).toUpperCase() + text.slice(1)}
      </span>
    </span>
  );
}

function timeLeft(endDate: string | null, today: string): string {
  if (!endDate) return "end date not reported";
  if (endDate <= today) return formatTimeLeft(endDate, today).toLowerCase();
  return `${formatTimeLeft(endDate, today)} left`;
}
