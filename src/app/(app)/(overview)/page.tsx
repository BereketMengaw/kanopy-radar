import type { Metadata } from "next";
import { Alerts } from "@/components/overview/alerts";
import { BarList } from "@/components/overview/bar-list";
import { BrandBanner, bannerWindow } from "@/components/overview/brand-banner";
import { EndingChart } from "@/components/overview/ending-chart";
import { EndingList } from "@/components/overview/ending-list";
import { HeadlineFigures } from "@/components/overview/headline-figures";
import { SampleNotice } from "@/components/ui/data-status";
import { Section, SectionLink } from "@/components/ui/section";
import { getToday } from "@/components/today";
import { toQueryString } from "@/lib/filters";
import { getOverview } from "@/lib/projects";
import { ENDING_SOON_MONTHS } from "@/types/project";

export const metadata: Metadata = { title: "Overview" };

/** Matches how the backend picks these: the largest of $50M or more that end within 6 months. */
const largeEndingQuery = toQueryString({ minValue: 50_000_000, endsWithinMonths: 6 });

export default async function OverviewPage() {
  const overview = await getOverview();
  const today = await getToday();

  return (
    <>
      <BrandBanner overview={overview} />
      <SampleNotice source={overview.source} />
      <Alerts overview={overview} bannerMonths={bannerWindow(overview)?.months ?? null} />

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_2.5fr]">
        <HeadlineFigures overview={overview} />
        <Section
          title="When contracts end"
          note={`Contracts ending each month, next ${ENDING_SOON_MONTHS} months`}
        >
          <EndingChart months={overview.endingByMonth} />
        </Section>
      </div>

      <div className="mt-8 grid items-start gap-4 lg:grid-cols-[3fr_2fr]">
        <Section
          title="Largest contracts ending soon"
          note="Possible recompetes worth $50M or more, ending within 6 months"
          action={<SectionLink href={`/projects?${largeEndingQuery}`}>View all</SectionLink>}
        >
          <EndingList projects={overview.endingSoon} today={today} query={largeEndingQuery} />
        </Section>
        <div className="grid min-w-0 gap-4">
          <Section title="Top agencies by value">
            <BarList
              options={overview.topAgencies}
              hrefFor={(name) => `/projects?${toQueryString({ agencies: [name] })}`}
            />
          </Section>
          <Section title="Top vendors by value">
            <BarList
              vendors
              options={overview.topVendors}
              hrefFor={(name) => `/projects?${toQueryString({ vendors: [name] })}`}
            />
          </Section>
        </div>
      </div>
    </>
  );
}
