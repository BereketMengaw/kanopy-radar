import type { ReactNode } from "react";
import { formatCount, vendorName } from "@/components/format";
import { ExternalIcon } from "@/components/ui/icons";
import type { ProjectDetail } from "@/types/project";

type FactRow = [label: string, value: ReactNode];

function groupsFor(project: ProjectDetail): { title: string; facts: FactRow[] }[] {
  const { parentContract, agency, subAgency, bidsReceived } = project;
  return [
    {
      title: "Who",
      facts: [
        ["Agency", agency],
        // The source repeats the agency when there is no separate office.
        ...(subAgency !== null && subAgency === agency ? [] : [["Office", subAgency] satisfies FactRow]),
        ["Vendor", project.vendor && vendorName(project.vendor)],
        // Null here means "same as the vendor", so it is never listed as missing.
        ...(project.parentCompany ? [["Parent company", vendorName(project.parentCompany)] satisfies FactRow] : []),
      ],
    },
    {
      title: "How it was bought",
      facts: [
        ["Competition", project.competition],
        ...(project.soleSourceReason ? [["Reason", project.soleSourceReason] satisfies FactRow] : []),
        ["Bids received", bidsReceived === null ? null : formatCount(bidsReceived)],
        ["Set-aside", project.setAside],
        ["Pricing", project.pricingType],
        ["Contract type", project.contractType],
        ...(parentContract
          ? [["Parent contract", <ParentLink key="parent" {...parentContract} />] satisfies FactRow]
          : []),
      ],
    },
    {
      title: "What and where",
      facts: [
        ["Category", project.productCategory],
        ["Industry", project.industry],
        ["Place", project.placeOfPerformance],
      ],
    },
  ];
}

function ParentLink({ awardId, url }: { awardId: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex max-w-full items-center gap-1.5 text-accent hover:text-accent-strong hover:underline"
    >
      <span className="min-w-0 break-all">{awardId}</span>
      <ExternalIcon />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Missing facts share one line at the end, so gaps do not bury what is known. */
export function KeyFacts({ project }: { project: ProjectDetail }) {
  const groups = groupsFor(project);
  const missing = groups.flatMap(({ facts }) =>
    facts.filter(([, value]) => value === null).map(([label]) => label.toLowerCase()),
  );

  return (
    <>
      {groups.map(({ title, facts }) => {
        const known = facts.filter(([, value]) => value !== null);
        if (known.length === 0) return null;
        return (
          <div key={title} className="mt-5 first-of-type:mt-0">
            <h3 className="text-xs font-semibold text-muted">{title}</h3>
            <dl className="mt-1 divide-y divide-line">
              {known.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-3 py-2">
                  <dt className="text-muted">{label}</dt>
                  <dd className="min-w-0 font-medium break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        );
      })}
      {missing.length > 0 && (
        <p className="mt-4 rounded-lg bg-canvas px-3 py-2 text-muted">
          Not reported: {missing.join(", ")}
        </p>
      )}
    </>
  );
}
