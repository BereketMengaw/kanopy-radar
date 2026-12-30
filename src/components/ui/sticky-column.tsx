"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Room for the section menu above, and a small gap below. */
const TOP = 64;
const BOTTOM = 16;

/**
 * A side column that follows the scroll from lg up. One taller than the screen
 * sticks by its bottom edge instead, so its last items can still be reached.
 */
export function StickyColumn({ children }: { children: ReactNode }) {
  const column = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = column.current;
    if (!node) return;
    const place = () => {
      node.style.top = `${Math.min(TOP, window.innerHeight - node.offsetHeight - BOTTOM)}px`;
    };
    const observer = new ResizeObserver(place);
    observer.observe(node);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);

  return (
    <div ref={column} className="grid min-w-0 grid-cols-1 gap-4 lg:sticky lg:top-16">
      {children}
    </div>
  );
}
