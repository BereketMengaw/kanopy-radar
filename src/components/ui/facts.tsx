import type { ReactNode } from "react";
import { Reported } from "./reported";

/** Label and value pairs. */
export function Facts({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <dl className={`divide-y divide-line ${className}`}>{children}</dl>;
}

export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-4 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words tabular-nums">
        <Reported>{children}</Reported>
      </dd>
    </div>
  );
}
