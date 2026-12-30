import type { ReactNode } from "react";

export function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <p role="note" className="mt-4 rounded-md border border-line bg-surface px-4 py-3 text-muted">
      <strong className="font-semibold text-ink">{title}.</strong> {children}
    </p>
  );
}
