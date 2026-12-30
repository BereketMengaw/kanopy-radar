import type { ReactNode } from "react";
import { vendorName } from "@/components/format";
import { CanopyArt } from "@/components/brand/canopy-art";
import { ExternalIcon } from "@/components/ui/icons";
import type { ProjectDetail } from "@/types/project";
import { CopyButton } from "./copy-button";
import { StatusPill } from "./status-pill";

export function ProjectHeader({ project, today }: { project: ProjectDetail; today: string }) {
  const { title, agency, vendor, parentCompany, awardId, sourceUrl } = project;
  return (
    <header className="relative isolate mt-3 overflow-hidden rounded-2xl bg-brand px-5 py-6 text-on-brand md:px-8 md:py-8">
      <CanopyArt className="absolute right-2 bottom-0 -z-10 h-full w-auto opacity-50 max-xl:hidden" />
      <StatusPill startDate={project.startDate} endDate={project.endDate} today={today} />
      <h1 className="mt-3 max-w-4xl text-2xl leading-tight font-bold tracking-tight text-balance break-words md:text-3xl">
        {title}
      </h1>
      <dl className="mt-5 flex flex-wrap gap-x-10 gap-y-4">
        <Item label="Agency">{agency ?? "Not reported"}</Item>
        <Item label="Vendor">
          {vendor ? vendorName(vendor) : "Not reported"}
          {parentCompany && (
            <span className="block text-on-brand-muted">Part of {vendorName(parentCompany)}</span>
          )}
        </Item>
        <Item label="Award ID">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="min-w-0 break-all">{awardId}</span>
            <CopyButton text={awardId} label="Copy award ID" />
          </span>
        </Item>
      </dl>
      <a
        href={sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-5 inline-flex items-center gap-1.5 rounded font-medium underline decoration-brand-line underline-offset-4 outline-on-brand hover:decoration-on-brand"
      >
        View on USAspending.gov
        <ExternalIcon />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </header>
  );
}

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-on-brand-muted">{label}</dt>
      <dd className="mt-0.5 font-medium break-words">{children}</dd>
    </div>
  );
}
