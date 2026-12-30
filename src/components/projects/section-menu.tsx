"use client";

import { useEffect, useRef, useState } from "react";

interface SectionLink {
  id: string;
  label: string;
  /** Sits beside the others on wide screens, where it needs no link. */
  beside?: boolean;
}

/** A section counts as current once its top is this close to the top of the screen. */
const LINE = 140;

function currentSection(links: Map<string, HTMLElement>): string | undefined {
  // Links hidden at this width are skipped.
  const ids = [...links].filter(([, link]) => link.offsetParent !== null).map(([id]) => id);
  const { scrollHeight, clientHeight, scrollTop } = document.documentElement;
  // The last section may be too short to ever reach the line.
  if (scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 4) return ids[ids.length - 1];
  const passed = ids.filter((id) => {
    const node = document.getElementById(id);
    return node && node.getBoundingClientRect().top <= LINE;
  });
  return passed[passed.length - 1] ?? ids[0];
}

/** Jumps within the page. It leaves the URL alone, so Back still returns to the list. */
export function SectionMenu({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const links = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    const update = () => setActive((before) => currentSection(links.current) ?? before);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <nav
      aria-label="On this page"
      className="sticky top-0 z-10 -mx-4 mt-6 overflow-x-auto border-b border-line bg-canvas px-4 md:-mx-6 md:px-6"
    >
      <ul className="flex gap-6">
        {sections.map(({ id, label, beside }) => (
          <li
            key={id}
            ref={(node) => {
              if (node) links.current.set(id, node);
              else links.current.delete(id);
            }}
            className={beside ? "lg:hidden" : undefined}
          >
            <a
              href={`#${id}`}
              aria-current={id === active ? "true" : undefined}
              onClick={(event) => {
                event.preventDefault();
                const node = document.getElementById(id);
                node?.scrollIntoView();
                node?.focus({ preventScroll: true });
              }}
              className={`block border-b-2 py-3 font-medium whitespace-nowrap -outline-offset-2 ${
                id === active ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
