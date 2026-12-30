"use client";

import { useId } from "react";

/** One choice in a filter group: the whole row is the target, and it is tinted while in use. */
export const optionRowClass =
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-canvas has-checked:bg-accent-soft has-checked:font-medium has-checked:text-accent-strong max-lg:py-2";

export function RadioList({
  legend,
  options,
  onSelect,
}: {
  legend: string;
  options: { label: string; checked: boolean }[];
  onSelect: (index: number) => void;
}) {
  const name = useId();
  return (
    <fieldset className="-mx-2">
      <legend className="sr-only">{legend}</legend>
      {options.map(({ label, checked }, index) => (
        <label key={label} className={optionRowClass}>
          <input
            type="radio"
            name={name}
            checked={checked}
            onChange={() => onSelect(index)}
            className="size-4 shrink-0 accent-accent"
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
