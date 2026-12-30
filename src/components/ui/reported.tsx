import type { ReactNode } from "react";

/** Shows the value, or "Not reported" when the source left it out. */
export function Reported({ children }: { children: ReactNode }) {
  if (children === null || children === undefined || children === "") {
    return <span className="font-normal text-muted">Not reported</span>;
  }
  return children;
}
