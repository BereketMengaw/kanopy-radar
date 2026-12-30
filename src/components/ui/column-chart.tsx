"use client";

import { useRef, useState, type KeyboardEvent } from "react";

export interface Column {
  id: string;
  value: number;
  /** Text under the bar, and a second line below it. Either may be empty. */
  tick: string;
  group: string;
  /** Tooltip lines. Joined, they are also the bar's name for screen readers. */
  name: string;
  main: string;
  detail: string;
}

/** Round axis steps around the data, always including zero. */
function axis(values: number[]): { lines: number[]; low: number; high: number } {
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const rough = (max - min || 1) / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? power;
  const first = Math.floor(min / step);
  const last = Math.max(Math.ceil(max / step), first + 1);
  const lines = Array.from({ length: last - first + 1 }, (_, index) => (first + index) * step);
  return { lines, low: lines[0], high: lines[lines.length - 1] };
}

/** One series of bars. Hover, tap, or use the arrow keys to read a bar. */
export function ColumnChart({
  label,
  columns,
  format,
}: {
  label: string;
  columns: Column[];
  /** For the axis and the label on the tallest bar. */
  format: (value: number) => string;
}) {
  // One Tab stop for the whole chart; the arrow keys move between the bars.
  const [current, setCurrent] = useState(0);
  const bars = useRef<(HTMLButtonElement | null)[]>([]);
  const values = columns.map(({ value }) => value);
  const { lines, low, high } = axis(values);
  const position = (value: number) => ((value - low) / (high - low)) * 100;
  const peak = values.indexOf(Math.max(...values));

  function onKeyDown(event: KeyboardEvent) {
    const last = columns.length - 1;
    const next = {
      ArrowRight: Math.min(last, current + 1),
      ArrowLeft: Math.max(0, current - 1),
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setCurrent(next);
    bars.current[next]?.focus();
  }

  return (
    <div className="flex gap-3">
      <div aria-hidden="true" className="mt-6 grid h-60 text-right text-xs text-muted tabular-nums">
        {lines.map((line) => (
          <span key={line} className="relative col-start-1 row-start-1">
            {/* The hidden copy gives the column its width. */}
            <span className="invisible">{format(line)}</span>
            <span className="absolute right-0 translate-y-1/2" style={{ bottom: `${position(line)}%` }}>
              {format(line)}
            </span>
          </span>
        ))}
      </div>
      <div className="relative min-w-0 flex-1 pt-6">
        <div aria-hidden="true" className="absolute inset-x-0 top-6 h-60">
          {lines.map((line) => (
            <span
              key={line}
              className={`absolute inset-x-0 border-t ${line === 0 ? "border-muted/50" : "border-line"}`}
              style={{ bottom: `${position(line)}%` }}
            />
          ))}
        </div>
        <div
          role="group"
          aria-label={`${label}. Use the arrow keys to move between bars.`}
          onKeyDown={onKeyDown}
          className="relative flex"
        >
          {columns.map(({ id, value, tick, group, name, main, detail }, index) => (
            <button
              key={id}
              ref={(node) => {
                bars.current[index] = node;
              }}
              type="button"
              tabIndex={index === current ? 0 : -1}
              onFocus={() => setCurrent(index)}
              aria-label={`${name}: ${main}. ${detail}`}
              className="group relative min-w-0 flex-1 cursor-default! rounded-md"
            >
              <span className="relative block h-60">
                {value !== 0 && (
                  <span
                    className={`absolute left-1/2 min-h-0.5 w-3/4 max-w-10 -translate-x-1/2 ${
                      value > 0
                        ? "rounded-t bg-accent group-hover:bg-accent-strong group-focus:bg-accent-strong"
                        : "rounded-b bg-muted group-hover:bg-ink group-focus:bg-ink"
                    }`}
                    style={{
                      bottom: `${position(Math.min(value, 0))}%`,
                      height: `${position(Math.abs(value) + low)}%`,
                    }}
                  />
                )}
                {index === peak && value > 0 && (
                  <span
                    className="absolute left-1/2 mb-1 -translate-x-1/2 font-semibold tabular-nums group-hover:invisible group-focus:invisible"
                    style={{ bottom: `${position(value)}%` }}
                  >
                    {format(value)}
                  </span>
                )}
              </span>
              <span className="mt-2 flex h-8 flex-col items-center text-[0.625rem] leading-4 whitespace-nowrap text-muted sm:text-xs">
                <span>{tick}</span>
                <span>{group}</span>
              </span>
              <span
                className={`pointer-events-none invisible absolute top-0 z-10 rounded-lg bg-brand px-3 py-2 text-left text-xs whitespace-nowrap text-on-brand-muted shadow-lg shadow-ink/20 group-hover:visible group-hover:z-20 group-focus:visible ${
                  index < columns.length / 4
                    ? "left-0"
                    : index >= (columns.length * 3) / 4
                      ? "right-0"
                      : "left-1/2 -translate-x-1/2"
                }`}
              >
                {name}
                <span className="block text-sm font-semibold text-on-brand tabular-nums">{main}</span>
                <span className="tabular-nums">{detail}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
