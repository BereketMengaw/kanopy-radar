"use client";

/** Ended contracts are hidden by default, so this widens the list instead of narrowing it. */
export function EndedSwitch({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="group/switch flex cursor-pointer items-center justify-between gap-3 py-3 font-semibold hover:text-accent">
      Include ended
      <input
        type="checkbox"
        role="switch"
        checked={on}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className="flex h-5 w-9 shrink-0 items-center rounded-full bg-muted/50 p-0.5 transition-colors group-hover/switch:bg-muted peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent group-hover/switch:peer-checked:bg-accent-strong peer-checked:*:translate-x-4"
      >
        <span className="size-4 rounded-full bg-surface shadow-sm shadow-ink/20 transition-transform" />
      </span>
    </label>
  );
}
