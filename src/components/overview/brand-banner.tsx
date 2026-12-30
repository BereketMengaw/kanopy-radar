import { CanopyArt } from "@/components/brand/canopy-art";
import { formatCount, formatMoney } from "@/components/format";
import { ButtonLink } from "@/components/ui/button";
import { LastUpdated } from "@/components/ui/data-status";
import { ArrowRightIcon } from "@/components/ui/icons";
import { toQueryString } from "@/lib/filters";
import { ENDING_SOON_MONTHS, type Overview, type Tally } from "@/types/project";

/** The most pressing window that has any contracts in it. */
export function bannerWindow(overview: Overview): { tally: Tally; months: number } | null {
  if (overview.endingIn3Months.count > 0) return { tally: overview.endingIn3Months, months: 3 };
  if (overview.endingSoonCount > 0) {
    return {
      tally: { count: overview.endingSoonCount, value: overview.endingSoonValue },
      months: ENDING_SOON_MONTHS,
    };
  }
  return null;
}

export function BrandBanner({ overview }: { overview: Overview }) {
  const found = bannerWindow(overview);
  const one = found?.tally.count === 1;

  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-brand px-6 py-8 text-on-brand md:px-10 md:py-11">
      <CanopyArt className="absolute bottom-0 -z-10 w-auto max-md:left-1/4 max-md:h-3/4 max-md:opacity-40 md:right-2 md:h-full md:max-xl:-right-40 md:max-xl:opacity-60" />
      <h1 className="max-w-xl text-3xl leading-tight font-bold tracking-tight text-balance md:text-4xl lg:text-5xl lg:leading-[1.08]">
        {found
          ? `${formatCount(found.tally.count)} ${one ? "contract ends" : "contracts end"} in the next ${found.months} months`
          : `No contracts end in the next ${ENDING_SOON_MONTHS} months`}
      </h1>
      {found && (
        <p className="mt-3 max-w-md text-base text-on-brand-muted">
          {formatMoney(found.tally.value)} awarded to date. {one ? "It is" : "Each one is"} a possible
          recompete.
        </p>
      )}
      <ButtonLink
        href={
          found
            ? `/projects?${toQueryString({ endsWithinMonths: found.months, sort: "ending" })}`
            : "/projects"
        }
        variant="onBrand"
        size="lg"
        className="mt-7"
      >
        {found ? (one ? "View it" : "View them") : "Explore all contracts"}
        <ArrowRightIcon />
      </ButtonLink>
      <LastUpdated
        source={overview.source}
        updatedAt={overview.updatedAt}
        className="mt-6 text-xs text-on-brand-muted"
      />
    </section>
  );
}
