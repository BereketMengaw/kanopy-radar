import { formatDate, formatMoney, pluralize } from "@/components/format";
import type { Column } from "@/components/ui/column-chart";
import type { FundingEvent } from "@/types/project";

/** Past this many quarters the bars get too thin to read, so they become years. */
const MAX_QUARTERS = 20;

interface Period {
  year: number;
  /** 1 to 4, or null for a whole year. */
  quarter: number | null;
}

/** Net money moved in each period, oldest first, with quiet periods kept as gaps. */
export function fundingColumns(funding: FundingEvent[]): { unit: "quarter" | "year"; columns: Column[] } {
  const moved = funding.filter(({ amount }) => amount !== 0);
  if (moved.length === 0) return { unit: "quarter", columns: [] };

  const quarterIndex = (date: string) =>
    Number(date.slice(0, 4)) * 4 + Math.floor((Number(date.slice(5, 7)) - 1) / 3);
  const indexes = moved.map(({ date }) => quarterIndex(date));
  const span = Math.max(...indexes) - Math.min(...indexes) + 1;
  const unit = span > MAX_QUARTERS ? "year" : "quarter";
  const slot = (date: string) => (unit === "year" ? Number(date.slice(0, 4)) : quarterIndex(date));
  const period = (index: number): Period =>
    unit === "year"
      ? { year: index, quarter: null }
      : { year: Math.floor(index / 4), quarter: (index % 4) + 1 };

  const slots = moved.map(({ date }) => slot(date));
  const first = Math.min(...slots);
  const last = Math.max(...slots);
  const crowded = last - first + 1 > 8;

  const columns = Array.from({ length: last - first + 1 }, (_, offset) => {
    const index = first + offset;
    const events = moved.filter(({ date }) => slot(date) === index);
    const net = events.reduce((sum, { amount }) => sum + amount, 0);
    const { year, quarter } = period(index);
    const name = quarter ? `Q${quarter} ${year}` : String(year);
    const startsYear = quarter === 1 || offset === 0;
    return {
      id: name,
      value: net,
      tick: quarter ? (crowded ? "" : `Q${quarter}`) : String(year),
      // In a crowded chart a partial first year would run into the next label.
      group: quarter && (crowded ? quarter === 1 : startsYear) ? String(year) : "",
      name,
      main: signedMoney(net),
      detail: events.length === 0 ? "No money moved" : pluralize(events.length, "change"),
    };
  });
  return { unit, columns };
}

export function signedMoney(amount: number): string {
  return `${amount > 0 ? "+" : ""}${formatMoney(amount)}`;
}

/** The most recent change that moved money: "$440M added on Sep 17, 2026". */
export function latestChange(funding: FundingEvent[]): string | null {
  const latest = funding.find(({ amount }) => amount !== 0);
  if (!latest) return null;
  const verb = latest.amount > 0 ? "added" : "removed";
  return `${formatMoney(Math.abs(latest.amount))} ${verb} on ${formatDate(latest.date)}`;
}
