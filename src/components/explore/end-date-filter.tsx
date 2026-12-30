"use client";

import { END_WINDOWS } from "./options";
import { RadioList } from "./radio-list";

export function EndDateFilter({
  months,
  onChange,
}: {
  months: number | null;
  onChange: (months: number | null) => void;
}) {
  // A link can ask for any number of months. List it too, so the active choice always shows.
  const extra = months !== null && !END_WINDOWS.includes(months) ? [months] : [];
  const windows = [null, ...[...END_WINDOWS, ...extra].sort((a, b) => a - b)];
  return (
    <RadioList
      legend="End date"
      options={windows.map((window) => ({
        label:
          window === null ? "Any end date" : `Within ${window} ${window === 1 ? "month" : "months"}`,
        checked: window === months,
      }))}
      onSelect={(index) => onChange(windows[index])}
    />
  );
}
