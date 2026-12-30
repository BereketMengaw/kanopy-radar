/** The short names people use. Anything else falls back to its initials. */
const SHORT_NAMES: Record<string, string> = {
  "Agency for International Development": "USAID",
  "Department of Agriculture": "USDA",
  "Department of Commerce": "DOC",
  "Department of Defense": "DoD",
  "Department of Education": "ED",
  "Department of Energy": "DOE",
  "Department of Health and Human Services": "HHS",
  "Department of Homeland Security": "DHS",
  "Department of Housing and Urban Development": "HUD",
  "Department of Justice": "DOJ",
  "Department of Labor": "DOL",
  "Department of State": "DOS",
  "Department of Transportation": "DOT",
  "Department of Veterans Affairs": "VA",
  "Department of the Interior": "DOI",
  "Department of the Treasury": "TREAS",
  "National Aeronautics and Space Administration": "NASA",
};

function shortName(agency: string): string {
  return (
    SHORT_NAMES[agency] ??
    agency
      .split(/[\s-]+/)
      .filter((word) => /^[A-Z]/.test(word))
      .map((word) => word[0])
      .join("")
      .slice(0, 4)
  );
}

/** Decorative: the full agency name is always written next to it. */
export function AgencyTile({ agency }: { agency: string | null }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-xs font-bold tracking-tight text-muted"
    >
      {agency ? shortName(agency) : "–"}
    </span>
  );
}
