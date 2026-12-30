import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AtAGlance } from "@/components/projects/at-a-glance";
import { BackToResults } from "@/components/projects/back-to-results";
import { FundingHistory } from "@/components/projects/funding-history";
import { KeyFacts } from "@/components/projects/key-facts";
import { MoreFrom } from "@/components/projects/more-from";
import { ProgressCards } from "@/components/projects/progress-cards";
import { ProjectHeader } from "@/components/projects/project-header";
import { SectionMenu } from "@/components/projects/section-menu";
import { SimilarCards } from "@/components/projects/similar-cards";
import { LastUpdated, SampleNotice } from "@/components/ui/data-status";
import { Notice } from "@/components/ui/notice";
import { Reported } from "@/components/ui/reported";
import { Section } from "@/components/ui/section";
import { StickyColumn } from "@/components/ui/sticky-column";
import { getToday } from "@/components/today";
import { parseFilters, toQueryString } from "@/lib/filters";
import { getProject } from "@/lib/projects";

/** The title and the page need the same project; load it once per request. */
const loadProject = cache(getProject);

function decodeId(id: string) {
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

/** The title is a cleaned copy of the description, so compare letters and digits only. */
function sameText(description: string | null, title: string) {
  const plain = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
  return description !== null && plain(description) === plain(title);
}

export async function generateMetadata({ params }: PageProps<"/projects/[id]">): Promise<Metadata> {
  const project = await loadProject(decodeId((await params).id));
  return { title: project?.title ?? "Project not found" };
}

export default async function ProjectPage({ params, searchParams }: PageProps<"/projects/[id]">) {
  const project = await loadProject(decodeId((await params).id));
  if (!project) notFound();

  const today = await getToday();
  // Project links carry the list's own parameters, so Back works after a refresh or in a new tab.
  const query = toQueryString(parseFilters(await searchParams));
  // Next.js keeps recent pages hidden in the document, so ids must differ between projects.
  const sections = [
    { id: `summary-${project.id}`, label: "Summary" },
    { id: `funding-${project.id}`, label: "Funding" },
    { id: `facts-${project.id}`, label: "Key facts", beside: true },
    { id: `similar-${project.id}`, label: "Similar" },
  ];
  const [summary, funding, facts, similar] = sections;

  return (
    <>
      <BackToResults href={query ? `/projects?${query}` : "/projects"} />
      <ProjectHeader project={project} today={today} />
      <SampleNotice source={project.source} />
      {!project.isLive && (
        <Notice title="Live details are unavailable">
          Showing stored fields only, so some facts are missing.
        </Notice>
      )}
      <AtAGlance project={project} today={today} />
      <ProgressCards project={project} today={today} />

      <SectionMenu sections={sections} />
      <div className="mt-6 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <Section id={summary.id} title={summary.label} note="Description from the source">
            {sameText(project.description, project.title) ? (
              <p className="text-muted">The source gives no description beyond the title.</p>
            ) : (
              <p className="max-w-3xl text-base leading-relaxed break-words whitespace-pre-line">
                <Reported>{project.description}</Reported>
              </p>
            )}
          </Section>
          <Section id={funding.id} title="Funding history">
            {project.funding.length > 0 ? (
              <FundingHistory
                funding={project.funding}
                truncated={project.fundingTruncated}
                value={project.value}
              />
            ) : (
              <p className="text-muted">
                {project.isLive
                  ? "No funding changes reported."
                  : "Funding history needs live details, which are unavailable right now."}
              </p>
            )}
          </Section>
        </div>
        <StickyColumn>
          <Section id={facts.id} title={facts.label}>
            <KeyFacts project={project} />
          </Section>
          <MoreFrom project={project} />
        </StickyColumn>
      </div>

      <section id={similar.id} tabIndex={-1} className="mt-8 scroll-mt-16 outline-none">
        <h2 className="mb-3 text-lg font-semibold tracking-tight">Similar contracts</h2>
        <SimilarCards projects={project.similar} today={today} query={query} />
      </section>
      <LastUpdated
        source={project.source}
        updatedAt={project.updatedAt}
        className="mt-6 text-xs text-muted"
      />
    </>
  );
}
