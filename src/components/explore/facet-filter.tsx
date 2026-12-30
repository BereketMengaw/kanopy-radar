"use client";

import { useRef, useState } from "react";
import { formatCount, pluralize } from "@/components/format";
import { SearchField } from "@/components/ui/search-field";
import type { Option } from "./options";
import { optionRowClass } from "./radio-list";

const VISIBLE = 8;

/**
 * The top matches, in a fixed order so rows do not jump when ticked. Ticked names
 * outside the top matches are pinned above them. Never renders the whole list.
 */
export function FacetFilter({
  noun,
  options,
  selected,
  display = (name) => name,
  shorten = (name) => name,
  onChange,
}: {
  /** Plural, lower case: "agencies". */
  noun: string;
  options: Option[];
  selected: string[];
  /** How a name reads on screen. onChange always gets the exact name. */
  display?: (name: string) => string;
  /** A shorter label for the narrow list. The full name stays as tooltip and accessible name. */
  shorten?: (name: string) => string;
  onChange: (names: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const searchField = useRef<HTMLInputElement>(null);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = options.filter(({ name }) => {
    // Both spellings: people type what they see, "Inc." as well as "INC".
    const text = `${name} ${words.length > 0 ? display(name) : ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  const top = matches.slice(0, VISIBLE);
  const pinned = selected.filter((name) => !top.some((option) => option.name === name));
  const hidden = matches.filter(({ name }) => !pinned.includes(name)).length - top.length;

  return (
    <div>
      {options.length > VISIBLE && (
        <SearchField
          ref={searchField}
          label={`Find ${noun}`}
          placeholder={`Find ${noun}`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mb-1.5"
        />
      )}
      <ul className="-mx-2">
        {pinned.map((name) => (
          <Row
            key={name}
            name={display(name)}
            label={shorten(display(name))}
            count={options.find((option) => option.name === name)?.count}
            checked
            onToggle={(input) => {
              // This row is about to go away. Keep keyboard users in the group.
              if (input.matches(":focus-visible")) searchField.current?.focus();
              onChange(selected.filter((other) => other !== name));
            }}
          />
        ))}
        {top.map(({ name, count }) => {
          const checked = selected.includes(name);
          return (
            <Row
              key={name}
              name={display(name)}
            label={shorten(display(name))}
              count={count}
              checked={checked}
              onToggle={() =>
                onChange(checked ? selected.filter((other) => other !== name) : [...selected, name])
              }
            />
          );
        })}
      </ul>
      <p role="status" className="mt-1.5 text-xs text-muted empty:hidden">
        {matches.length === 0 && search && `No ${noun} match “${search}”.`}
        {hidden > 0 && `${formatCount(hidden)} more. Search to find them.`}
      </p>
    </div>
  );
}

function Row({
  name,
  label,
  count,
  checked,
  onToggle,
}: {
  name: string;
  label: string;
  count: number | undefined;
  checked: boolean;
  onToggle: (input: HTMLInputElement) => void;
}) {
  return (
    <li>
      <label title={name} className={optionRowClass}>
        <input
          type="checkbox"
          aria-label={count === undefined ? name : `${name}, ${pluralize(count, "contract")}`}
          checked={checked}
          onChange={(event) => onToggle(event.currentTarget)}
          className="size-4 shrink-0 accent-accent"
        />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {count !== undefined && (
          <span className="shrink-0 text-xs text-muted tabular-nums">
            {formatCount(count)}
          </span>
        )}
      </label>
    </li>
  );
}
