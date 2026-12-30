"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** A button that opens a small panel. Closes on Escape, on a click outside, and when focus leaves. */
export function Popover({
  trigger,
  label,
  buttonClassName,
  align = "left",
  children,
}: {
  trigger: ReactNode;
  /** Name of the panel, and of the button when it only shows an icon. */
  label: string;
  buttonClassName: string;
  align?: "left" | "right";
  children: (close: () => void) => ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Pages are hidden, not removed, on navigation. Do not come back to an open panel.
  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Only this panel closes, not the preview behind it.
      event.stopPropagation();
      setOpen(false);
      button.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  // Found by id, because this function is handed out during render, where refs are off limits.
  function close() {
    setOpen(false);
    document.getElementById(`${id}-button`)?.focus();
  }

  return (
    <div
      ref={root}
      className="relative"
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={button}
        id={`${id}-button`}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        className={buttonClassName}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={id}
          role="group"
          aria-label={label}
          className={`absolute top-full z-30 mt-1.5 w-80 rounded-lg border border-line bg-surface p-4 shadow-lg shadow-ink/10 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
