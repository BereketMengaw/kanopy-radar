"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/ui/icons";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [result, setResult] = useState<"copied" | "failed" | null>(null);

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => setResult(null), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={copy}
        className="-my-1 flex size-7 items-center justify-center rounded-md text-on-brand-muted outline-on-brand hover:bg-brand-raised hover:text-on-brand"
      >
        {result === "copied" ? <CheckIcon /> : <CopyIcon />}
      </button>
      <span role="status" className="text-on-brand-muted">
        {result === "copied" && "Copied"}
        {result === "failed" && "Could not copy"}
      </span>
    </>
  );
}
