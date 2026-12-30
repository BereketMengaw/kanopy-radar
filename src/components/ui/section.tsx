import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRightIcon } from "./icons";

export const cardClass = "rounded-xl border border-line bg-surface shadow-sm shadow-ink/5";

/** A titled card. */
export function Section({
  title,
  note,
  action,
  className = "",
  id,
  children,
}: {
  title: string;
  note?: string;
  action?: ReactNode;
  className?: string;
  /** Makes the section a target for the page's section menu. */
  id?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className={`min-w-0 scroll-mt-16 outline-none p-5 md:p-6 ${cardClass} ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight">{title}</h2>
          {note && <p className="mt-0.5 text-muted">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function SectionLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-accent hover:text-accent-strong hover:underline"
    >
      {children}
      <ArrowRightIcon />
    </Link>
  );
}
