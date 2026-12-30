import type { ReactNode } from "react";
import { formatDate, formatMoney, formatTimeLeft, isEndingSoon, pluralize } from "@/components/format";
import { CalendarIcon, CoinsIcon, PeopleIcon, TrendIcon } from "@/components/ui/icons";
import { cardClass } from "@/components/ui/section";
import type { ProjectDetail } from "@/types/project";
import { latestChange } from "./funding";

interface Finding {
  icon: ReactNode;
  text: string;
  soon?: boolean;
}

/** Facts read straight from the record. A finding with missing data is left out, never guessed. */
function findingsFor(project: ProjectDetail, today: string): Finding[] {
  const { competition, soleSourceReason, bidsReceived, value, potentialValue, endDate, funding } = project;
  const findings: Finding[] = [];

  if (competition) {
    // "Not competed" and "Not available for competition" are the source's own words.
    const closed = /^not\b/i.test(competition);
    // The regulation number in brackets stays in the key facts.
    const reason = soleSourceReason?.replace(/\s*\([^)]*\)$/, "");
    const extra = closed
      ? reason && `: ${reason.charAt(0).toLowerCase()}${reason.slice(1)}`
      : bidsReceived !== null && `, ${pluralize(bidsReceived, "bid")} received`;
    findings.push({ icon: <PeopleIcon />, text: `${competition}${extra || ""}` });
  } else if (bidsReceived !== null) {
    findings.push({ icon: <PeopleIcon />, text: `${pluralize(bidsReceived, "bid")} received` });
  }

  if (value !== null && potentialValue !== null && potentialValue > 0) {
    const open = potentialValue - value;
    findings.push({
      icon: <CoinsIcon />,
      text:
        open > 0
          ? `${formatMoney(open)} of potential value is not committed`
          : "All potential value is committed",
    });
  }

  if (endDate) {
    const text =
      endDate < today
        ? `Ended on ${formatDate(endDate)}`
        : endDate === today
          ? "Ends today"
          : `Ends in ${formatTimeLeft(endDate, today)}`;
    findings.push({ icon: <CalendarIcon />, text, soon: isEndingSoon(endDate, today) });
  }

  const change = latestChange(funding);
  if (change) findings.push({ icon: <TrendIcon />, text: change });
  return findings;
}

export function AtAGlance({ project, today }: { project: ProjectDetail; today: string }) {
  const findings = findingsFor(project, today);
  // One fact alone is not a summary; the cards below already show it.
  if (findings.length < 2) return null;

  return (
    <section aria-label="At a glance" className="mt-4">
      <ul className="grid gap-3 sm:grid-cols-2 xl:auto-cols-fr xl:grid-flow-col xl:grid-cols-none">
        {findings.map(({ icon, text, soon }) => (
          <li key={text} className={`flex items-center gap-3 px-4 py-3.5 ${cardClass}`}>
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                soon ? "bg-soon-soft text-soon" : "bg-accent-soft text-accent"
              }`}
            >
              {icon}
            </span>
            <span className={`min-w-0 font-semibold break-words ${soon ? "text-soon" : ""}`}>{text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
