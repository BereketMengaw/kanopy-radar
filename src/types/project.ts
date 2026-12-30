/** Shared contract between frontend and backend. Only the lead edits this file. */

/** null always means "not reported by the source". Never guess a value. */
export interface ProjectSummary {
  /** USAspending generated id; used in /projects/[id] (URL-encode it). */
  id: string;
  awardId: string;
  /** Cleaned, readable title derived from the description. */
  title: string;
  description: string | null;
  agency: string | null;
  subAgency: string | null;
  vendor: string | null;
  /** Money committed to date in USD. This is what the source calls the award amount. */
  value: number | null;
  /** ISO dates, YYYY-MM-DD. */
  startDate: string | null;
  endDate: string | null;
  industry: string | null;
}

export interface FundingEvent {
  date: string;
  /** Positive adds money, negative removes it. */
  amount: number;
  modification: string | null;
  action: string | null;
  /** What this change was for, cleaned to readable casing. */
  description: string | null;
}

export interface ProjectDetail extends ProjectSummary {
  /** Total potential value including all options. */
  potentialValue: number | null;
  /** Last possible end date if every option is used. */
  potentialEndDate: string | null;
  bidsReceived: number | null;
  competition: string | null;
  contractType: string | null;
  pricingType: string | null;
  setAside: string | null;
  placeOfPerformance: string | null;
  /** Why it was not fully competed, such as "Public interest". */
  soleSourceReason: string | null;
  /** What is being bought (product or service category). */
  productCategory: string | null;
  /** Parent company, only when different from the vendor. */
  parentCompany: string | null;
  /** The larger contract this order sits under. */
  parentContract: { awardId: string; url: string } | null;
  /** Date the source last changed this contract. */
  lastModified: string | null;
  /** Tracked contracts for this vendor and this agency, including this one. */
  vendorTotals: Tally | null;
  agencyTotals: Tally | null;
  /** Newest first. */
  funding: FundingEvent[];
  /** True when older funding events were left out. */
  fundingTruncated: boolean;
  similar: ProjectSummary[];
  sourceUrl: string;
  /** False when the live source failed and only stored fields are shown. */
  isLive: boolean;
  source: DataSource;
  /** Same meaning as ProjectPage.updatedAt. */
  updatedAt: string | null;
}

export const SORTS = ["value", "ending", "newest"] as const;
export type Sort = (typeof SORTS)[number];

export const PAGE_SIZE = 25;
/** "Ending soon" means the end date is from today to this many months ahead. */
export const ENDING_SOON_MONTHS = 12;

/** Parsed from the URL: ?q=&agency=&vendor=&min=&max=&ends=&ended=&sort=&page= */
export interface ProjectFilters {
  q: string;
  /** Repeatable params; exact names. */
  agencies: string[];
  vendors: string[];
  minValue: number | null;
  maxValue: number | null;
  /** Ends within this many months from today. */
  endsWithinMonths: number | null;
  /** Off by default: contracts whose end date has passed are hidden. ?ended=1 shows them too. */
  includeEnded: boolean;
  sort: Sort;
  page: number;
}

/** "sample" must be labelled as sample data in the UI. */
export type DataSource = "usaspending" | "sample";

export interface ProjectPage {
  items: ProjectSummary[];
  total: number;
  /** Across all matching contracts, not only this page. */
  totalValue: number;
  endingSoon: Tally;
  page: number;
  pageCount: number;
  source: DataSource;
  /** ISO timestamp of the last data refresh. */
  updatedAt: string | null;
}

export interface FacetOption {
  name: string;
  count: number;
  value: number;
}

/** Counts cover contracts that have not ended. */
export interface Facets {
  /** Highest count first. */
  agencies: FacetOption[];
  vendors: FacetOption[];
}

/** A count of contracts and their combined value to date. */
export interface Tally {
  count: number;
  value: number;
}

export interface MonthTally extends Tally {
  /** YYYY-MM */
  month: string;
}

/** Every figure covers contracts that have not ended. A missing end date counts as not ended. */
export interface Overview {
  projectCount: number;
  totalValue: number;
  endingSoonCount: number;
  endingSoonValue: number;
  /** Ends within 3 months. Matches /projects?ends=3 */
  endingIn3Months: Tally;
  /** $50M or more and ends within 6 months. Matches /projects?min=50000000&ends=6 */
  largeEndingIn6Months: Tally;
  /** Started in the last 90 days. */
  recentlyStarted: Tally;
  /** The current month and the next 11, in order, including months with zero. Sums to endingSoon*. */
  endingByMonth: MonthTally[];
  /** The 5 highest-value contracts of largeEndingIn6Months. Same order as /projects?min=50000000&ends=6 */
  endingSoon: ProjectSummary[];
  /** Top 5 by value. */
  topAgencies: FacetOption[];
  topVendors: FacetOption[];
  source: DataSource;
  updatedAt: string | null;
}

export interface TeamMember {
  email: string;
}

/**
 * Backend modules the pages import:
 *
 * "@/lib/filters"      parseFilters(searchParams: Record<string, string | string[] | undefined>): ProjectFilters
 *                      toQueryString(filters: Partial<ProjectFilters>): string   (no leading "?", skips defaults)
 *                      Both are pure and safe to import in client components.
 * "@/lib/projects"     searchProjects(filters): Promise<ProjectPage>
 *                      getFacets(): Promise<Facets>
 *                      getOverview(): Promise<Overview>
 *                      getProject(id: string): Promise<ProjectDetail | null>
 *                      All server-only, and all call requireTeamMember() themselves.
 * "@/lib/auth"         requireTeamMember(): Promise<TeamMember>
 *                      Redirects to /login when logged out, /no-access when not allowed.
 * "@/lib/auth-actions" signIn(state: SignInState, formData: FormData): Promise<SignInState>   (fields: email, password)
 *                      signOut(): Promise<void>
 */
export interface SignInState {
  error: string | null;
}
