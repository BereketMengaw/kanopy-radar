"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SearchIcon } from "@/components/ui/icons";
import { largeInputClass } from "@/components/ui/input";
import { useExplore } from "./explore-context";

/** The main action of the page. Searches on Enter or with the button. */
export function ExploreSearch() {
  const { filters, update } = useExplore();
  const [text, setText] = useState(filters.q);
  const [lastQuery, setLastQuery] = useState(filters.q);

  // Follow the URL when Back, a chip or "Clear all" changes the search.
  if (lastQuery !== filters.q) {
    setLastQuery(filters.q);
    setText(filters.q);
  }

  return (
    <form
      role="search"
      className="relative max-w-3xl"
      onSubmit={(event) => {
        event.preventDefault();
        update({ q: text });
      }}
    >
      <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
      <input
        type="search"
        aria-label="Search contracts"
        placeholder="Search contracts"
        maxLength={200}
        autoComplete="off"
        enterKeyHint="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className={`${largeInputClass} w-full pr-24 pl-12 outline-on-brand`}
      />
      <Button type="submit" className="absolute top-1.5 right-1.5">
        Search
      </Button>
    </form>
  );
}
