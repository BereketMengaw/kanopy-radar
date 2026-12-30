import { formatCount, formatMoney, pluralize } from "@/components/format";
import { ENDING_SOON_MONTHS, type ProjectPage } from "@/types/project";
import { SortSelect } from "./sort-select";

/** Totals for everything that matches, not only the page on screen. */
export function ResultsHeader({ result }: { result: ProjectPage }) {
  const { total, totalValue, endingSoon } = result;
  const allSoon = endingSoon.count === total;
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0 tabular-nums">
        <h2 className="text-xl font-bold tracking-tight">{pluralize(total, "contract")}</h2>
        <p className="mt-0.5 text-muted">
          {formatMoney(totalValue)} to date
          {endingSoon.count > 0 && (
            <>
              {" · "}
              <span className="font-medium text-soon">
                {allSoon ? "all" : formatCount(endingSoon.count)} ending within {ENDING_SOON_MONTHS} months
              </span>
              {!allSoon && `, worth ${formatMoney(endingSoon.value)}`}
            </>
          )}
        </p>
      </div>
      <SortSelect className="max-lg:hidden" />
    </div>
  );
}
