/**
 * A tree whose outer canopy layer is a radar sweep. The dot at the end of the
 * sweep is the contract that was found.
 */
export function LogoMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 1.5 24 24" aria-hidden="true" className={`shrink-0 ${className}`}>
      <g fill="none" strokeWidth="2.4" strokeLinecap="round" className="stroke-on-brand">
        <path d="M2 16A10 10 0 0 1 16.7 7.2" />
        <path d="M7.6 16.2a3 3 0 0 1 .5-5.9 4.2 4.2 0 0 1 7.8 0 3 3 0 0 1 .5 5.9z" className="fill-on-brand" stroke="none" />
        <path d="M12 16v6" />
      </g>
      <circle cx="20.2" cy="10.6" r="2.8" className="fill-highlight" />
    </svg>
  );
}

const sizes = {
  md: { tile: "size-8 rounded-lg", mark: "size-6", text: "text-base" },
  lg: { tile: "size-11 rounded-xl", mark: "size-9 md:size-11", text: "text-xl md:text-2xl" },
};

/** On light surfaces the mark sits on a dark tile, so its colours are the same everywhere. */
export function Logo({
  on = "light",
  size = "md",
  shortOnPhone = false,
}: {
  on?: "light" | "brand";
  size?: keyof typeof sizes;
  /** Shows only "Kanopy" on phones, where the navigation bar is tight. */
  shortOnPhone?: boolean;
}) {
  const { tile, mark, text } = sizes[size];
  const dark = on === "brand";
  return (
    <span className="inline-flex items-center gap-2.5">
      {dark ? (
        <LogoMark className={mark} />
      ) : (
        <span className={`flex items-center justify-center bg-brand ${tile}`}>
          <LogoMark className={mark} />
        </span>
      )}
      <span className={`${text} tracking-tight whitespace-nowrap ${dark ? "text-on-brand" : "text-ink"}`}>
        <span className="font-bold">Kanopy</span>{" "}
        <span className={`${dark ? "text-on-brand-muted" : "text-muted"} ${shortOnPhone ? "max-sm:sr-only" : ""}`}>
          Radar
        </span>
      </span>
    </span>
  );
}
