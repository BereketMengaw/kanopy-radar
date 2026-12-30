import type { ComponentProps } from "react";
import { SearchIcon } from "./icons";
import { inputClass } from "./input";

export function SearchField({
  label,
  className = "",
  onBrand = false,
  ...props
}: ComponentProps<"input"> & { label: string; onBrand?: boolean }) {
  return (
    <div className={`relative ${className}`}>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
      <input
        type="search"
        aria-label={label}
        maxLength={200}
        autoComplete="off"
        {...props}
        className={`${inputClass} w-full pl-9 ${onBrand ? "outline-on-brand" : ""}`}
      />
    </div>
  );
}
