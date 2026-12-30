"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { useExplore } from "./explore-context";
import { countFilters, NO_FILTERS } from "./options";

/** For phones and small tablets. A native modal dialog, so the browser traps focus and handles Escape. */
export function FilterDrawer({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const { filters, update } = useExplore();
  const active = countFilters(filters);
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = dialog.current;
    node?.showModal();
    return () => node?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      onClose={() => {
        // React re-runs effects in development, which closes and reopens the dialog.
        if (!dialog.current?.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-0 ml-auto h-dvh max-h-none w-[22rem] max-w-[90vw] bg-surface text-ink backdrop:bg-ink/40"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-4">
          <h2 id={id} className="text-base font-semibold">
            Filters
            {active > 0 && <span className="ml-2 font-normal text-muted">{active} in use</span>}
          </h2>
          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-md text-muted hover:bg-canvas hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-4">{children}</div>
        <div className="flex gap-2 border-t border-line p-4">
          {/* Keeps the search text, which is not in this drawer. */}
          <Button
            variant="secondary"
            disabled={active === 0}
            onClick={() => update({ ...NO_FILTERS, q: filters.q })}
          >
            Clear filters
          </Button>
          <Button onClick={onClose} className="flex-1">
            Show results
          </Button>
        </div>
      </div>
    </dialog>
  );
}
