const tones = {
  accent: { track: "bg-accent-soft", fill: "bg-accent" },
  soon: { track: "bg-soon-soft", fill: "bg-soon" },
};

/** Decorative: always place the same figure next to it as text. */
export function Progress({ percent, tone = "accent", size = "md" }: {
  percent: number;
  tone?: keyof typeof tones;
  size?: "md" | "lg";
}) {
  const { track, fill } = tones[tone];
  return (
    <span aria-hidden="true" className={`block overflow-hidden rounded-full ${size === "lg" ? "h-2.5" : "h-1.5"} ${track}`}>
      <span
        className={`block h-full min-w-1 rounded-full ${fill}`}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </span>
  );
}
