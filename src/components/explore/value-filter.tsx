"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/input";
import { VALUE_RANGES } from "./options";
import { RadioList } from "./radio-list";

const MILLION = 1e6;

interface Props {
  min: number | null;
  max: number | null;
  onChange: (min: number | null, max: number | null) => void;
}

export function ValueFilter({ min, max, onChange }: Props) {
  const range = `${min}-${max}`;
  const [customOpen, setCustomOpen] = useState(false);
  const [lastRange, setLastRange] = useState(range);

  // A new range, from here, a chip or Back, decides again which option is in use.
  if (lastRange !== range) {
    setLastRange(range);
    setCustomOpen(false);
  }

  const preset = VALUE_RANGES.findIndex((option) => option.min === min && option.max === max);
  const custom = customOpen || preset === -1;

  function change(newMin: number | null, newMax: number | null) {
    if (newMin !== min || newMax !== max) onChange(newMin, newMax);
  }

  return (
    <div>
      <RadioList
        legend="Value to date"
        options={[
          ...VALUE_RANGES.map(({ label }, index) => ({ label, checked: !custom && index === preset })),
          { label: "Custom", checked: custom },
        ]}
        onSelect={(index) => {
          const picked = VALUE_RANGES[index];
          // "Custom" only opens the fields. Nothing changes until Apply.
          setCustomOpen(!picked);
          if (picked) change(picked.min, picked.max);
        }}
      />
      {custom && <CustomRange key={range} min={min} max={max} onChange={change} />}
    </div>
  );
}

const toText = (value: number | null) => (value === null ? "" : String(value / MILLION));
const toValue = (text: string) => (text.trim() === "" ? null : Math.round(Number(text) * MILLION));

function CustomRange({ min, max, onChange }: Props) {
  const id = useId();
  const [from, setFrom] = useState(toText(min));
  const [to, setTo] = useState(toText(max));
  const [error, setError] = useState(false);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const newMin = toValue(from);
    const newMax = toValue(to);
    const wrongOrder = newMin !== null && newMax !== null && newMin > newMax;
    setError(wrongOrder);
    if (!wrongOrder) onChange(newMin, newMax);
  }

  const field = (label: string, value: string, onValue: (text: string) => void) => (
    <label className="min-w-0 flex-1 text-xs text-muted">
      {label}
      <span className="sr-only">, in millions of dollars</span>
      <input
        type="number"
        min="0"
        max="10000000"
        step="any"
        inputMode="decimal"
        aria-invalid={error}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder="Any"
        value={value}
        onChange={(event) => onValue(event.target.value)}
        className={`${inputClass} mt-1 w-full min-w-0`}
      />
    </label>
  );

  return (
    <form onSubmit={onSubmit} className="mt-2">
      <div className="flex gap-2">
        {field("Min, $M", from, setFrom)}
        {field("Max, $M", to, setTo)}
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-danger">
          Min must not be higher than max.
        </p>
      )}
      <Button type="submit" variant="secondary" className="mt-2 w-full">
        Apply range
      </Button>
    </form>
  );
}
