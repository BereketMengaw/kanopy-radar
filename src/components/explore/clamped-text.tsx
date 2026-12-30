"use client";

import { useLayoutEffect, useRef, useState } from "react";

/** Four lines, with a button for the rest. The button only shows when there is a rest. */
export function ClampedText({ children }: { children: string }) {
  const text = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [cut, setCut] = useState(false);

  useLayoutEffect(() => {
    const node = text.current;
    // Open text always fits, so there is nothing to measure.
    if (!node || expanded) return;
    const observer = new ResizeObserver(() => setCut(node.scrollHeight > node.clientHeight + 1));
    observer.observe(node);
    return () => observer.disconnect();
  }, [expanded]);

  return (
    <>
      <p ref={text} className={`leading-6 break-words ${expanded ? "whitespace-pre-line" : "line-clamp-4"}`}>
        {children}
      </p>
      {(cut || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-1 rounded font-medium text-accent hover:text-accent-strong hover:underline"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </>
  );
}
