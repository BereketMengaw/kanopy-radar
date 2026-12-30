import { formatDate, formatTimeLeft, isEndingSoon, termUsed } from "@/components/format";
import { TermBar } from "@/components/projects/term";
import { Reported } from "@/components/ui/reported";

/** The Project page's time card, sized for the preview. The status pill above already says "Ended". */
export function PreviewTerm({
  startDate,
  endDate,
  today,
}: {
  startDate: string | null;
  endDate: string | null;
  today: string;
}) {
  const running = endDate !== null && endDate >= today;
  const used = running ? termUsed(startDate, endDate, today) : null;

  return (
    <section className="rounded-lg border border-line p-4 tabular-nums">
      <h3 className="text-muted">{running ? "Time left" : "Contract term"}</h3>
      {running && (
        <div className="mt-0.5 mb-3 flex flex-wrap items-baseline justify-between gap-x-3">
          <p
            className={`text-xl font-bold tracking-tight ${isEndingSoon(endDate, today) ? "text-soon" : ""}`}
          >
            {formatTimeLeft(endDate, today)}
          </p>
          {used !== null && <p className="font-medium">{used}% of the term used</p>}
        </div>
      )}
      <TermBar startDate={startDate} endDate={endDate} today={today} />
      <dl className="mt-3 flex justify-between gap-4">
        <div>
          <dt className="text-xs text-muted">Start</dt>
          <dd className="font-medium">
            <Reported>{startDate && formatDate(startDate)}</Reported>
          </dd>
        </div>
        <div className="text-right">
          <dt className="text-xs text-muted">End</dt>
          <dd className="font-medium">
            <Reported>{endDate && formatDate(endDate)}</Reported>
          </dd>
        </div>
      </dl>
    </section>
  );
}
