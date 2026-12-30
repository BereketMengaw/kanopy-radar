"use client";

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { formatMoneyFull, vendorName } from "@/components/format";
import { projectHref } from "@/components/projects/project-href";
import { StatusPill } from "@/components/projects/status-pill";
import { ButtonLink } from "@/components/ui/button";
import { CloseIcon } from "@/components/ui/icons";
import { Reported } from "@/components/ui/reported";
import type { ProjectSummary } from "@/types/project";
import { ClampedText } from "./clamped-text";
import { PreviewTerm } from "./preview-term";

/** Space kept clear above and below the panel, and the least height it gets. */
const GAP = 16;
const MIN_HEIGHT = 320;

/** Beside the list from lg up, over its right edge on tablets, not used on phones. */
export function PreviewPanel({
  project,
  today,
  query,
  takeFocus,
  onClose,
}: {
  project: ProjectSummary;
  today: string;
  query: string;
  /** Whether focus should move into the panel when it opens. */
  takeFocus: () => boolean;
  onClose: () => void;
}) {
  const id = useId();
  const panel = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const onOpen = useEffectEvent(() => {
    if (takeFocus()) closeButton.current?.focus({ preventScroll: true });
  });
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    // With the filter drawer open on top, Escape belongs to the drawer.
    if (document.querySelector("dialog[open]")) return;
    onClose();
  });

  useEffect(() => {
    onOpen();
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // Before the page is scrolled the panel starts partway down the screen. Ending it at the
  // screen's edge keeps "Open project" in view there too.
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node) return;
    const fit = () => {
      const top = Math.max(GAP, node.getBoundingClientRect().top);
      node.style.setProperty("--room", `${Math.max(MIN_HEIGHT, window.innerHeight - top - GAP)}px`);
    };
    fit();
    window.addEventListener("scroll", fit, { passive: true });
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("scroll", fit);
      window.removeEventListener("resize", fit);
    };
  }, []);

  const { title, description, agency, subAgency, vendor, value, startDate, endDate } = project;

  return (
    <aside
      ref={panel}
      data-preview
      aria-labelledby={id}
      className="flex w-80 shrink-0 flex-col border-line bg-surface max-lg:fixed max-lg:inset-y-0 max-lg:right-0 max-lg:z-20 max-lg:w-96 max-lg:border-l max-lg:shadow-lg max-lg:shadow-ink/10 max-md:hidden lg:sticky lg:top-4 lg:max-h-(--room) lg:rounded-xl lg:border lg:shadow-sm lg:shadow-ink/5 xl:w-96"
    >
      <div className="flex min-h-12 items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-5">
        <StatusPill startDate={startDate} endDate={endDate} today={today} />
        <button
          ref={closeButton}
          type="button"
          aria-label="Close preview"
          onClick={onClose}
          className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-canvas hover:text-ink"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
        <h2 id={id} className="text-lg leading-snug font-bold tracking-tight break-words">
          {title}
        </h2>
        <dl className="mt-3 space-y-2">
          <Who label="Agency">{agency}</Who>
          <Who label="Vendor">{vendor && vendorName(vendor)}</Who>
        </dl>

        <p className="mt-5 text-muted">Value to date</p>
        <p className="mt-0.5 text-3xl font-bold tracking-tight break-words tabular-nums">
          <Reported>{value === null ? null : formatMoneyFull(value)}</Reported>
        </p>
        <div className="mt-4">
          <PreviewTerm startDate={startDate} endDate={endDate} today={today} />
        </div>

        {!sameText(description, title) && (
          <section className="mt-5">
            <h3 className="mb-1 font-semibold">Description</h3>
            {description ? <ClampedText>{description}</ClampedText> : <Reported>{null}</Reported>}
          </section>
        )}

        <section className="mt-5">
          <h3 className="font-semibold">Key facts</h3>
          <dl className="mt-1 divide-y divide-line">
            <Fact label="Award ID">{project.awardId}</Fact>
            {/* The source repeats the agency when there is no separate office. */}
            {(subAgency === null || subAgency !== agency) && <Fact label="Office">{subAgency}</Fact>}
            <Fact label="Industry">{project.industry}</Fact>
          </dl>
        </section>
      </div>

      <div className="border-t border-line p-4">
        <ButtonLink href={projectHref(project.id, query)} size="lg" className="w-full">
          Open project
        </ButtonLink>
      </div>
    </aside>
  );
}

function Who({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-medium break-words">
        <Reported>{children}</Reported>
      </dd>
    </div>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5rem_1fr] gap-3 py-2">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 font-medium break-words">
        <Reported>{children}</Reported>
      </dd>
    </div>
  );
}

/** Titles are cleaned descriptions, so compare letters and digits only, as the Project page does. */
function sameText(description: string | null, title: string): boolean {
  const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return description !== null && plain(description) === plain(title);
}
