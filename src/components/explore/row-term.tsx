import { formatTimeLeft, isEndingSoon, monthParts } from "@/components/format";
import { StatusPill } from "@/components/projects/status-pill";
import { TermBar } from "@/components/projects/term";

/** "7 months left · Jul 2027" over the time bar. An ended contract gets a pill and no bar. */
export function RowTerm({
  startDate,
  endDate,
  today,
}: {
  startDate: string | null;
  endDate: string | null;
  today: string;
}) {
  if (!endDate) return <span className="text-muted">End date not reported</span>;

  const { month, year } = monthParts(endDate.slice(0, 7));
  if (endDate < today) {
    return (
      <span className="flex items-center gap-2 text-muted">
        <StatusPill startDate={startDate} endDate={endDate} today={today} />
        {month} {year}
      </span>
    );
  }

  const left = formatTimeLeft(endDate, today);
  return (
    <>
      <span className="block whitespace-nowrap">
        <span className={`font-medium ${isEndingSoon(endDate, today) ? "text-soon" : ""}`}>
          {endDate === today ? left : `${left} left`}
        </span>
        <span className="text-muted">
          {" · "}
          {month} {year}
        </span>
      </span>
      <span className="mt-2 block empty:hidden">
        <TermBar startDate={startDate} endDate={endDate} today={today} />
      </span>
    </>
  );
}
