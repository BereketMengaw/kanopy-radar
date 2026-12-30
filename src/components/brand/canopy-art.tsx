import { useId } from "react";

/*
 * The logo idea drawn large: branches spread from one trunk through canopy
 * layers, and the same layers are radar rings that a slow sweep crosses.
 * Decoration only. The dots stand for contracts in general, not real ones.
 */

const RINGS = [130, 260, 390, 520];
const LIMBS = [162, 126, 90, 54, 18];

/** Point at an angle in degrees, counted from the right and upwards, around the trunk top. */
function at(radius: number, angle: number): string {
  const radians = (angle * Math.PI) / 180;
  return `${(radius * Math.cos(radians)).toFixed(1)} ${(-radius * Math.sin(radians)).toFixed(1)}`;
}

function dome(radius: number): string {
  return `M${-radius} 0A${radius} ${radius} 0 0 1 ${radius} 0Z`;
}

/** One limb splits in two at each of the next two rings. */
function limb(angle: number): string[] {
  const paths = [`M0 0L${at(RINGS[1], angle)}`];
  for (const side of [-9, 9]) {
    const twig = angle + side;
    paths.push(`M${at(RINGS[1], angle)}Q${at(325, angle)} ${at(RINGS[2], twig)}`);
    for (const tip of [-4.5, 4.5]) {
      paths.push(`M${at(RINGS[2], twig)}Q${at(455, twig)} ${at(RINGS[3], twig + tip)}`);
    }
  }
  return paths;
}

const BRANCHES = LIMBS.flatMap(limb).join("");
const TIPS = LIMBS.flatMap((angle) => [-13.5, -4.5, 4.5, 13.5].map((offset) => angle + offset));
/** The one bright contract, on the right where the headline does not cover it. */
const FOUND = 58.5;

export function CanopyArt({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="-560 -560 1120 640"
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopOpacity="0" className="[stop-color:var(--color-highlight)]" />
          <stop offset="1" stopOpacity="0.2" className="[stop-color:var(--color-highlight)]" />
        </linearGradient>
      </defs>

      <g className="fill-brand-raised">
        {[...RINGS].reverse().map((radius, index) => (
          <path key={radius} d={dome(radius)} opacity={0.35 + index * 0.1} />
        ))}
      </g>
      <g fill="none" className="stroke-brand-line">
        {RINGS.map((radius) => (
          <path key={radius} d={dome(radius)} strokeWidth="1.5" strokeDasharray={radius === 390 ? "2 10" : undefined} />
        ))}
        <path d={BRANCHES} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M0 0V80" strokeWidth="10" />
        <path d="M-560 0H560" strokeWidth="1.5" />
      </g>

      <g className="motion-safe:animate-sweep">
        <path d={`M0 0L${at(520, 125)}A520 520 0 0 1 ${at(520, 90)}Z`} fill={`url(#${id})`} />
        <path d="M0 0V-520" strokeWidth="2" className="stroke-highlight" opacity="0.7" />
      </g>

      <g className="fill-on-brand-muted">
        {TIPS.map((angle, index) =>
          angle === FOUND ? null : (
            <circle key={angle} r={index % 3 === 0 ? 7 : 4.5} transform={`translate(${at(520, angle)})`} />
          ),
        )}
      </g>
      <g transform={`translate(${at(520, FOUND)})`}>
        <circle r="26" className="fill-highlight" opacity="0.15" />
        <circle r="17" fill="none" strokeWidth="1.5" className="stroke-highlight" />
        <circle r="9" className="fill-highlight" />
      </g>
    </svg>
  );
}
