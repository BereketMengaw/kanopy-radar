"use client";

import { useRef, useState } from "react";
import { pluralize } from "@/components/format";
import { Button } from "@/components/ui/button";
import { Message } from "@/components/ui/message";
import { cardClass } from "@/components/ui/section";
import { toQueryString } from "@/lib/filters";
import type { ProjectPage } from "@/types/project";
import { useExplore } from "./explore-context";
import { NO_FILTERS } from "./options";
import { Pagination } from "./pagination";
import { PreviewPanel } from "./preview-panel";
import { ResultsHeader } from "./results-header";
import { ResultsList } from "./results-list";

export function Results({ result, today }: { result: ProjectPage; today: string }) {
  const { filters, pending, update } = useExplore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** The button that opened the preview by keyboard. It gets focus back on close. */
  const opener = useRef<HTMLElement | null>(null);

  const { items, total, page, pageCount } = result;
  // Looked up in the current page, so the preview closes by itself when its row goes away.
  const selected = items.find((project) => project.id === selectedId) ?? null;
  const query = toQueryString({ ...filters, page });

  const canIncludeEnded = !filters.includeEnded && filters.endsWithinMonths === null;

  function closePreview() {
    setSelectedId(null);
    opener.current?.focus();
    opener.current = null;
  }

  return (
    <div aria-busy={pending} className={`transition-opacity ${pending ? "opacity-60" : ""}`}>
      <p role="status" className="sr-only">
        {pending ? "Loading…" : pluralize(total, "contract")}
      </p>
      {total > 0 && <ResultsHeader result={result} />}

      {items.length === 0 ? (
        <div className={cardClass}>
          <Empty
            pastEnd={total > 0}
            onFirstPage={() => update({ page: 1 })}
            onClear={() => update(NO_FILTERS)}
            onIncludeEnded={canIncludeEnded ? () => update({ includeEnded: true }) : null}
          />
        </div>
      ) : (
        <div className="mt-4 flex items-start gap-4 xl:gap-6">
          <div className="min-w-0 flex-1">
            <ResultsList
              items={items}
              today={today}
              query={query}
              selectedId={selected?.id ?? null}
              onPreview={(id, button) => {
                opener.current = button;
                setSelectedId(id);
              }}
            />
            <Pagination page={page} pageCount={pageCount} total={total} />
          </div>
          {selected && (
            <PreviewPanel
              key={selected.id}
              project={selected}
              today={today}
              query={query}
              takeFocus={() => opener.current !== null}
              onClose={closePreview}
            />
          )}
        </div>
      )}
    </div>
  );
}

function Empty({
  pastEnd,
  onFirstPage,
  onClear,
  onIncludeEnded,
}: {
  pastEnd: boolean;
  onFirstPage: () => void;
  onClear: () => void;
  /** Null when showing ended contracts could not add any. */
  onIncludeEnded: (() => void) | null;
}) {
  if (pastEnd) {
    return (
      <Message title="Nothing on this page" text="The list has fewer pages than this.">
        <Button onClick={onFirstPage}>Go to page 1</Button>
      </Message>
    );
  }
  return (
    <Message
      title="No contracts match"
      text="Try fewer words, or remove a filter to see more contracts."
    >
      <Button variant="secondary" onClick={onClear}>
        Clear all filters
      </Button>
      {onIncludeEnded && (
        <Button variant="secondary" onClick={onIncludeEnded}>
          Include ended contracts
        </Button>
      )}
    </Message>
  );
}
