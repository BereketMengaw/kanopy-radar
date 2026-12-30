"use client";

import { useState } from "react";
import { formatDate, formatMoney, formatMoneyFull } from "@/components/format";
import { Button } from "@/components/ui/button";
import { ColumnChart } from "@/components/ui/column-chart";
import { Reported } from "@/components/ui/reported";
import type { FundingEvent } from "@/types/project";
import { fundingColumns } from "./funding";

const FIRST_ROWS = 8;
/** Do not hide a row or two behind a button. */
const SLACK = 3;

interface Row extends FundingEvent {
  /** Money committed in total after this change. */
  total: number | null;
}

/** Works back from today's value, so it is right even when older changes are left out. */
function withTotals(funding: FundingEvent[], value: number | null): Row[] {
  let total = value;
  return funding.map((event) => {
    const row = { ...event, total };
    if (total !== null) total -= event.amount;
    return row;
  });
}

export function FundingHistory({
  funding,
  truncated,
  value,
}: {
  funding: FundingEvent[];
  truncated: boolean;
  value: number | null;
}) {
  const [showAll, setShowAll] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { unit, columns } = fundingColumns(funding);
  const rows = withTotals(funding, value);
  const moved = rows.filter(({ amount }) => amount !== 0);
  const wanted = showAll ? rows : moved;
  const long = wanted.length > FIRST_ROWS + SLACK;
  const visible = long && !expanded ? wanted.slice(0, FIRST_ROWS) : wanted;
  const quiet = rows.length - moved.length;

  return (
    <>
      {columns.length > 1 && (
        <>
          <p className="text-muted">
            Net money added or removed each {unit}
            {truncated && ". Older changes are left out, so the first bar may be incomplete."}
          </p>
          <ColumnChart label={`Funding by ${unit}`} columns={columns} format={formatMoney} />
        </>
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold">{showAll ? "All changes" : "Changes that moved money"}</h3>
        {quiet > 0 && (
          <label className="flex cursor-pointer items-center gap-2 text-muted">
            <input
              type="checkbox"
              checked={showAll}
              onChange={(event) => setShowAll(event.target.checked)}
              className="size-4 accent-accent"
            />
            Include {quiet} with no money moved
          </label>
        )}
      </div>
      {visible.length === 0 ? (
        <p className="mt-3 text-muted">No change has moved money yet.</p>
      ) : (
        <table className="mt-2 w-full tabular-nums max-sm:block">
          <caption className="sr-only">Funding changes, newest first</caption>
          <thead className="max-sm:sr-only">
            <tr className="border-b border-line text-left text-muted *:py-2 *:font-medium">
              <th scope="col" className="w-28 pr-4">Date</th>
              <th scope="col" className="pr-4">What it was for</th>
              <th scope="col" className="w-36 pr-4 text-right">Amount</th>
              <th scope="col" className="w-24 text-right">Total after</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line max-sm:block">
            {visible.map((row, index) => (
              <tr
                key={index}
                className="align-top max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:py-3 sm:*:py-3"
              >
                <td className="whitespace-nowrap max-sm:text-muted sm:pr-4">{formatDate(row.date)}</td>
                <td className="min-w-0 break-words max-sm:col-span-2 max-sm:row-start-2 max-sm:mt-1 sm:pr-4">
                  <Reported>{row.description ?? row.action}</Reported>
                  {(row.modification || (row.description && row.action)) && (
                    <span className="mt-0.5 block text-xs text-muted">
                      {[row.description && row.action, row.modification && `Change ${row.modification}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  )}
                </td>
                <td
                  className={`text-right whitespace-nowrap sm:pr-4 ${row.amount === 0 ? "text-muted" : "font-medium"}`}
                >
                  {row.amount > 0 && "+"}
                  {formatMoneyFull(row.amount)}
                </td>
                <td className="text-right whitespace-nowrap text-muted max-sm:hidden">
                  <Reported>{row.total === null ? null : formatMoney(row.total)}</Reported>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {long && (
        <Button variant="secondary" className="mt-3" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show fewer" : `Show all ${wanted.length}`}
        </Button>
      )}
      {truncated && (
        <p className="mt-3 text-muted">
          Older changes are not included here. The full history is on USAspending.gov.
        </p>
      )}
    </>
  );
}
