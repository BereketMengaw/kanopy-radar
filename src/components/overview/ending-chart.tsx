"use client";

import { formatCount, formatMoney, monthParts, pluralize } from "@/components/format";
import { ColumnChart } from "@/components/ui/column-chart";
import type { MonthTally } from "@/types/project";

export function EndingChart({ months }: { months: MonthTally[] }) {
  return (
    <>
      <ColumnChart
        label="Contracts ending by month"
        format={formatCount}
        columns={months.map(({ month, count, value }) => {
          const label = monthParts(month);
          return {
            id: month,
            value: count,
            tick: label.month,
            // Under January only: the labels are too tight for more on a phone.
            group: label.month === "Jan" ? label.year : "",
            name: `${label.month} ${label.year}`,
            main: pluralize(count, "contract"),
            detail: `${formatMoney(value)} to date`,
          };
        })}
      />
      <details className="mt-3">
        <summary className="w-fit rounded font-medium text-accent hover:text-accent-strong hover:underline">
          Show as a table
        </summary>
        <table className="mt-3 w-full tabular-nums">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th scope="col" className="py-2 font-medium">Month</th>
              <th scope="col" className="py-2 text-right font-medium">Contracts</th>
              <th scope="col" className="py-2 text-right font-medium">Value to date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {months.map(({ month, count, value }) => (
              <tr key={month}>
                <th scope="row" className="py-2 text-left font-normal">
                  {monthParts(month).month} {monthParts(month).year}
                </th>
                <td className="py-2 text-right">{formatCount(count)}</td>
                <td className="py-2 text-right">{formatMoney(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
