import { ENDING_SOON_MONTHS } from "@/types/project";

/** Pure formatters. Dates are handled as YYYY-MM-DD text, so no timezone can shift them. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_MS = 86_400_000;
const UNITS: [number, string][] = [
  [1e12, "T"],
  [1e9, "B"],
  [1e6, "M"],
  [1e3, "K"],
];

const wholeDollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const wholeNumber = new Intl.NumberFormat("en-US");

/** Short money for lists: $1.59B, $25M, $940K. */
export function formatMoney(amount: number): string {
  const sign = amount < 0 ? "-" : "";
  // Three significant digits first, so 999,999,999 becomes $1B and not $1000M.
  const size = Number(Math.abs(amount).toPrecision(3));
  const unit = UNITS.find(([scale]) => size >= scale);
  if (!unit) return `${sign}$${Math.round(size)}`;
  return `${sign}$${Number((size / unit[0]).toPrecision(3))}${unit[1]}`;
}

/** Full money for the project page: $1,590,000,000. */
export function formatMoneyFull(amount: number): string {
  return wholeDollars.format(amount);
}

export function formatCount(count: number): string {
  return wholeNumber.format(count);
}

export function pluralize(count: number, noun: string): string {
  return `${formatCount(count)} ${noun}${count === 1 ? "" : "s"}`;
}

function parts(date: string): [number, number, number] {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  return [year, month, day];
}

/** 2027-06-30 becomes "Jun 30, 2027". */
export function formatDate(date: string): string {
  const [year, month, day] = parts(date);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

function toUtc(date: string): number {
  const [year, month, day] = parts(date);
  return Date.UTC(year, month - 1, day);
}

/** 2027-01 becomes { month: "Jan", year: "2027" }. */
export function monthParts(month: string): { month: string; year: string } {
  const [year, number] = month.split("-");
  return { month: MONTHS[Number(number) - 1], year };
}

/** How much of the term has passed, 0 to 100. Null when the dates do not allow an answer. */
export function termUsed(startDate: string | null, endDate: string | null, today: string): number | null {
  if (!startDate || !endDate || startDate >= endDate) return null;
  const start = toUtc(startDate);
  const share = (toUtc(today) - start) / (toUtc(endDate) - start);
  if (share >= 1) return 100;
  // Only a finished term says 100%.
  return Math.min(99, Math.max(0, Math.round(share * 100)));
}

/** Whole calendar months from one date to a later one. */
function monthsBetween(from: string, to: string): number {
  const [fromYear, fromMonth, fromDay] = parts(from);
  const [toYear, toMonth, toDay] = parts(to);
  const months = (toYear - fromYear) * 12 + (toMonth - fromMonth);
  return toDay < fromDay ? months - 1 : months;
}

export function formatTimeLeft(endDate: string, today: string): string {
  const days = Math.round((toUtc(endDate) - toUtc(today)) / DAY_MS);
  if (days < 0) return "Ended";
  if (days === 0) return "Ends today";
  if (days < 60) return pluralize(days, "day");
  // To the nearest month: 12 months and 30 days reads better as 13 months.
  const months = Math.round(days / 30.4375);
  if (months < 24) return pluralize(months, "month");
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return rest === 0 ? `${years} years` : `${years} yr ${rest} mo`;
}

export type ContractStatus = "upcoming" | "active" | "soon" | "ended";

/** Null when there is no end date to judge by. */
export function contractStatus(
  { startDate, endDate }: { startDate: string | null; endDate: string | null },
  today: string,
): ContractStatus | null {
  if (!endDate) return null;
  if (endDate < today) return "ended";
  if (startDate && startDate > today) return "upcoming";
  return isEndingSoon(endDate, today) ? "soon" : "active";
}

/** From today up to and including the same day ENDING_SOON_MONTHS ahead. */
export function isEndingSoon(endDate: string | null, today: string): boolean {
  if (!endDate || endDate < today) return false;
  const months = monthsBetween(today, endDate);
  return months < ENDING_SOON_MONTHS || (months === ENDING_SOON_MONTHS && parts(endDate)[2] === parts(today)[2]);
}

const SMALL_WORDS = new Set("AND OF THE FOR BY AT IN ON TO".split(" "));
const SUFFIXES: Record<string, string> = { INC: "Inc.", CORP: "Corp.", CO: "Co.", LTD: "Ltd." };
/** Up to three letters is usually an acronym (IBM, REI). These are ordinary words. */
const SHORT_WORDS = new Set(
  "AD AGE AIR ALL ASK BAY BIG BOT BOW CAN DEV DOT DUN EYE FED FOX FU HOC ICE IVY KEY LAB MAX NET NEW OAK ONE PAR PRO RED REX SAN SEA SKY SUN TEK TOP WEB ZEN".split(
    " ",
  ),
);
/** Longer acronyms that contain a vowel, so the rule below would miss them. */
const LONG_ACRONYMS = new Set(
  "AGOVX ASRC BCMC CACI CSIOS CTIS FAAC HLINC IHIT MITRE PTSI SAIC TACG TJFACT VITG".split(" "),
);

function vendorWord(word: string, isFirst: boolean): string {
  if (word === "L3HARRIS") return "L3Harris";
  if (word === "AT&T") return word;
  if (SUFFIXES[word] && !isFirst) return SUFFIXES[word];
  if (SMALL_WORDS.has(word)) return isFirst ? word.charAt(0) + word.slice(1).toLowerCase() : word.toLowerCase();
  if (/^\d+(ST|ND|RD|TH)/.test(word)) return word.toLowerCase();
  const isAcronym =
    LONG_ACRONYMS.has(word) ||
    (word.length <= 3 && !SHORT_WORDS.has(word)) ||
    (word.length <= 4 && /\d/.test(word)) ||
    !/[AEIOUY]/.test(word);
  if (isAcronym) return word;
  // Keeps a leading digit: "1CYBERFORCE" becomes "1Cyberforce".
  return word.toLowerCase().replace(/[a-z]/, (letter) => letter.toUpperCase());
}

/**
 * "ACCENTURE FEDERAL SERVICES LLC" becomes "Accenture Federal Services LLC".
 * For display only. Filters and URLs need the source's exact name.
 */
export function vendorName(name: string): string {
  // Names that already have small letters were written with care; leave them alone.
  if (/[a-z]/.test(name)) return name;
  return name
    .replace(/AT&T|[A-Z0-9]+(?:['’][A-Z]+)*/g, (word, offset: number) => vendorWord(word, offset === 0))
    .replace(/\.\.+/g, ".");
}
