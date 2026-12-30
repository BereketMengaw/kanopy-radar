import Link from "next/link";
import type { ReactNode } from "react";
import { formatCount, formatMoney } from "@/components/format";
import { ArrowRightIcon, ClockIcon, FlagIcon, StackIcon } from "@/components/ui/icons";
import { cardClass } from "@/components/ui/section";
import { toQueryString } from "@/lib/filters";
import type { Overview, Tally } from "@/types/project";

interface Alert {
  title: string;
  text: string;
  tally: Tally;
  href: string;
  linkText: string;
  icon: ReactNode;
  soon: boolean;
}

function alertsFor(overview: Overview, bannerMonths: number | null): Alert[] {
  const alerts: Alert[] = [
    {
      title: "Ending within 3 months",
      text: "Little time left to prepare for a possible recompete.",
      tally: overview.endingIn3Months,
      href: `/projects?${toQueryString({ endsWithinMonths: 3, sort: "ending" })}`,
      linkText: "View these contracts",
      icon: <ClockIcon className="size-5" />,
      soon: true,
    },
    {
      title: "Large, ending within 6 months",
      text: "Each is worth $50M or more to date.",
      tally: overview.largeEndingIn6Months,
      href: `/projects?${toQueryString({ minValue: 50_000_000, endsWithinMonths: 6 })}`,
      linkText: "View these contracts",
      icon: <StackIcon className="size-5" />,
      soon: true,
    },
    {
      title: "Started in the last 90 days",
      text: "Recent awards show which agencies are buying now.",
      tally: overview.recentlyStarted,
      href: `/projects?${toQueryString({ sort: "newest" })}`,
      // The list has no start date filter, so the link must not promise one.
      linkText: "Browse all, newest first",
      icon: <FlagIcon className="size-5" />,
      soon: false,
    },
  ];
  // The banner already leads with the 3 month figure, so do not say it twice.
  const shown = bannerMonths === 3 ? alerts.slice(1) : alerts;
  return shown.filter(({ tally }) => tally.count > 0);
}

export function Alerts({
  overview,
  bannerMonths,
}: {
  overview: Overview;
  /** The window the banner's headline covers, or null. */
  bannerMonths: number | null;
}) {
  const alerts = alertsFor(overview, bannerMonths);
  return (
    <section aria-labelledby="needs-attention" className="mt-8">
      <h2 id="needs-attention" className="text-lg font-semibold tracking-tight">
        Needs attention
      </h2>
      {alerts.length === 0 ? (
        <p className="mt-2 text-muted">Nothing needs attention right now.</p>
      ) : (
        <ul className="mt-3 grid gap-4 md:auto-cols-fr md:grid-flow-col">
          {alerts.map((alert) => (
            <li key={alert.title}>
              <AlertCard {...alert} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Text on the left and the figure on the right, so two cards fill a row without looking stretched. */
function AlertCard({ title, text, tally, href, linkText, icon, soon }: Alert) {
  return (
    <Link
      href={href}
      className={`group flex h-full items-start gap-4 p-5 transition-shadow hover:shadow-md hover:shadow-ink/10 md:p-6 ${cardClass}`}
    >
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
          soon ? "bg-soon-soft text-soon" : "bg-accent-soft text-accent"
        }`}
      >
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col self-stretch">
        <span className={`font-semibold ${soon ? "text-soon" : "text-accent-strong"}`}>{title}</span>
        <span className="mt-1 text-muted">{text}</span>
        <span className="mt-auto flex items-center gap-1.5 pt-3 font-medium text-accent group-hover:text-accent-strong group-hover:underline">
          {linkText}
          <ArrowRightIcon />
        </span>
      </span>
      <span className="shrink-0 text-right tabular-nums">
        <span className="block text-3xl leading-none font-bold tracking-tight">
          {formatCount(tally.count)}
        </span>
        <span className="mt-1.5 block text-muted">{formatMoney(tally.value)}</span>
      </span>
    </Link>
  );
}
