/**
 * Makes USAspending's all-capitals text readable: one-line titles for scripts/ingest.mjs
 * and sentence casing for the project page. Callers supply the dictionary (isWord).
 */

export const MAX_TITLE = 110;

const words = (text: string) => new Set(text.trim().split(/\s+/));

/** Everyday words of up to four letters. Any other short word is treated as an acronym. */
const SHORT_WORDS = words(`
  a able act add aid air all also an and any app area arms army as ask at auto away back bank base be been best bill
  bio blue body book both but buy by call camp can card care case cell chip city code core corp cost crew cube cyber
  data date day days debt deep demo desk did do does done down drug dry due each east easy edge end epic fact farm
  fast fee fees file fire firm fit five flow food for form fort four free from fuel full fund gain gate goal goes good
  grid had has have he help high hire his home host hour how i idea if in inc info into iron is item its job join keep
  key kit lab labs lake land last law lead lean less life like line link list live load loan log long low mail main make
  map may meet mid mine more most move much must name navy near need neon net new news next nine no non none north not now of
  off old on one only open or oral order our out over own page paid part past path pay peer per plan play plus pool
  port post pre pro push rate raw re real red rent risk road role root rule run safe same sea see self sell semi send
  set sets she ship site six size soft sole some spot stay step stop such take tank tap task tax team tech ten term
  test text than that the them then they this thru time to too tool top turn two type unit up upon us use used user
  via view wage walk want war was water wave way we web week well were west what when who wide will wing wire with work
  year years yet you your zero zone fold san gen tier hub peak lite big chip mod dev
  true false else ever even same said sum once also they get got gets let lets lot lots ends adds uses hold held keep
  left mean meet note per ran seen sent sign soon sure took turn very vice went were what add amend cut draw due else
  fall few gap half hard idea int late lift lose lost love luck mark mind miss mix note okay pair pick poor pull
  rate rely rest ride rise roll rows sale save says seat seem ship shop shut sick side slow snow sort step stop suit
  talk tend tied tiny told tool trip try vote wait warm wash wear whom wish wood wrap`);

/** Dictionary words of five letters or more that are acronyms or product names here. */
const FORCED_ACRONYMS = words(`
  CONUS OCONUS CENTCOM CLINS CLIN DODIN FEDSIM NAVAIR NAVSEA MATOC FITARA NITAAC SEWP CIOSP TRICARE MILCON EHRM
  BICES SIPR NIPR SCIF JAGNET AWIPS SITEC DISN FISMA HIPAA MIDAS RAVEN`);

/** Ordinary words the dictionary does not know. */
const EXTRA_WORDS = words(`
  accountability agentic authoring backend baselined battlespace centerwide clearinghouse cloud colocation
  cybersecurity cyberspace datacenter datacenters dataset datasets deliverables ebusiness ecommerce email enterprise
  frontend gainsharing governmentwide helpdesk hypersonic internet interoperability lifecycle logistics microservices
  middleware modernization modernized multi multifactor nationwide onboarding offboarding online onsite operationalize
  recompete refactored replatform retasking roadmap roadmaps runtime standalone subtask sustainment telehealth
  telework timeline toolchain transitioning undefinitized virtualization warfighter warfighters warfighting wargaming
  webservices website websites wireless workflow workflows workstream recordkeeping rulemaking analytics`);

const NAMES: Record<string, string> = Object.fromEntries(
  `Accenture Aberdeen Allen American Americans AmeriCorps Anduril Appian April Arizona Arlington Australian Avaya Boise Bragg
  Broadcom Buckley California Carahsoft Carolina Carson Cerner Cincinnati Dassault Dayton December Deloitte DevOps DevSecOps Diego DocuSign
  eCASE eDiscovery eFile Eisenhower FedRAMP February Georgia Germany Ginnie GitHub GitLab Gordon GovCloud Guidehouse Hamilton Hawaii
  Honeywell Huachuca Humphreys Indian Indians Italy Jacobs January Kennedy Kirtland Korea Kuwait Leidos Lockheed Login.gov
  ManTech Maryland Meade Microsoft Miramar Monterey NextGen November October Okinawa Oklahoma Oracle Palantir Patterson
  Pensacola Peraton Pentagon Quantico Qualtrics Salesforce Seattle September ServiceNow SharePoint SolarWinds Splunk Stewart
  Taiwan Teamcenter Tivoli Ukraine UiPath Unisys Virginia VMware Washington Wiesbaden Zscaler Everfox Everest Makalu
  Alabama Alaska Arkansas Colorado Connecticut Delaware Florida Idaho Illinois Indiana Iowa Kansas Kentucky Louisiana
  Massachusetts Michigan Minnesota Mississippi Missouri Montana Nebraska Nevada Ohio Oregon Pennsylvania Tennessee
  Texas Utah Vermont Wisconsin Wyoming Chicago Dallas Houston Denver Atlanta Boston Philadelphia Vancouver Anchorage
  Cleveland Portland Phoenix Orlando Omaha Tampa Memphis Nashville Louisville Pittsburgh Baltimore Detroit Milwaukee
  Minneapolis Tucson Sacramento Honolulu Norfolk Huntsville Charleston Savannah Jacksonville Indianapolis Austin
  Albany Buffalo Rochester Syracuse Springfield Columbus Richmond Birmingham Montgomery Reno Spokane Tacoma Fresno
  Bethesda Rockville Stennis Langley Belvoir Benning Riley Sill Knox Campbell Lejeune Monroe Lincoln Christi
  Louis Paul Francisco Antonio York Jersey Hampshire Rico Europe European Pacific Atlantic Congress Medicare Medicaid
  Cleveland Japan England Canada Mexico Afghanistan Iraq
  myUSCIS myNavy myData mySSA IoT SaaS PaaS IaaS DoD HealtheVet Ops`
    .split(/\s+/)
    .map((name) => [name.toLowerCase(), name]),
);

const isName = (token: string) => Object.hasOwn(NAMES, token.toLowerCase());

const SMALL_WORDS = words(
  "a an and as at by for from in into is its nor of on or per the to via vs with that which be are under this",
);

/** Who or what the sentence talks about, in the boilerplate that opens many descriptions. */
const SUBJECT =
  "(?:(?:bridge|new|call|delivery|task|follow[- ]on|logical|base|bilateral|unilateral|administrative|contract|labor[- ]hour|hybrid|firm[- ]fixed[- ]price|ffp|t&m|bpa|idiq|current|proposed|overall|primary)[ /-]+)*" +
  "(?:task order|delivery order|call order|purchase order|bpa call|order|call|contract action|action|contract|modification|mod|award|procurement|requirement|requirements|acquisition|effort|project|program|task|to|t\\.o\\.|bpa|pws|sow|performance work statement|statement of work|contractor)" +
  "(?: award| modification| order)?(?: \\(?(?:to|pws|sow|mod)\\)?)?";

const LEADING_JUNK: RegExp[] = [
  /^[\s\-–—:;,.|/\\*&#"'()]+(?=\S)/,
  /^(?:the )?(?:general |primary |overall |main )?(?:purpose|objective|intent|scope|goal)s? (?:of|for) .{0,70}? (?:is|are|was|will be)(?: for)?(?: to)? /i,
  new RegExp(`^(?:this|the)(?: is)?(?: an?| the)? ${SUBJECT} (?:is|are|was|will|shall|seeks|provides?|supports?|represents)(?: be)?(?: issued| used| awarded| placed| required| necessary)?(?: an?| the)?(?: for| to| in support of)* `, "i"),
  new RegExp(`^this is an? ${SUBJECT} (?:for|to|in support of) `, "i"),
  new RegExp(`^${SUBJECT} (?:is )?(?:for|to|in support of|issued for|awarded for|award for|award to) (?:the )?`, "i"),
  /^(?:the )?(?:contractor|vendor|offeror)s? (?:shall|will|must|is to|to) /i,
  /^(?:in order )?to (?=(?:provide|procure|obtain|acquire|award|support|establish|fund|issue|exercise|deliver|develop|execute|define|perform|maintain|purchase|assist|secure)\b)/i,
  /^(?:award(?:ing|ed)?|issue|issuing|issuance of|establish) (?:an? |the |of )?(?:new |bridge |call |delivery |base |initial )*(?:task order|delivery order|call order|order|contract|award)\b(?: (?:award|number|no\.?) ?\S*\d\S*)?(?: (?:for|to|of|in support of))? ?(?:the )?/i,
  /^(?:provid(?:e|es|ing)|procur(?:e|es|ing|ement of)|obtain(?:ing)?|acquir(?:e|es|ing)|acquisition of|purchas(?:e|es|ing)(?: of)?|deliver(?:ing)?|perform(?:ing)?|secure|issue|require[sd]?|the provision of|provision of) (?!and\b|or\b|&)(?:(?:for|the|a|an|all|any|necessary|various|contractor|professional|with|comprehensive) )*/i,
  /^(?:all )?(?:personnel|labor),? (?:equipment|materials?|management|supervision|supplies|tools|facilities)[^.]*? (?:necessary|required|needed|items|services)(?: and non-?personal services)?(?: necessary| required| needed)? (?:to|for) (?:perform |provide |support |maintain |deliver )?/i,
  /^(?:base (?:and all options|award|year|period)|new award|new to|new task order|initial award|award|task order|to|bridge|labor|recompete)\s*[-–—:]+\s*/i,
  /^(?:task order|delivery order|call order|order|contract|t\.?o\.?|call|bpa call|clin|pop|piid|solicitation|rfq|rfp)(?: (?:number|no\.?|#))?:?\s*#?(?=\S*\d)[\w./-]{1,24}\s*(?:[-–—:,]\s*|under .{0,60}? for (?:the )?|(?:is )?(?:for|to|in support of) (?:the )?)?/i,
  /^(?:services|support|contractor support) (?:to|for) (?:provide|support) (?:the )?/i,
  /^(?:the|a|an) (?=\S)/i,
];

/** What is left when a description only says how the contract is administered. */
const EMPTY_TITLE =
  /^(?:labor|materials?|services?|travel|odcs?|base|base (?:year|period|award)|award|task order(?: \d+)?|order|contract|to|n\/?a|none|tbd|new|new award|new task order|support|support services|fund(?:s|ing)|incremental funding|firm fixed price|ffp)(?: (?:clins?|award|labor|hours?|costs?))?$/i;

const ADMINISTRATIVE =
  /^(?:(?:an? )?administrative (?:continuance|modification|change)|(?:exercise|exercising)\b.*\boption|(?:de-?|re-?)?obligat\w*\b|accept transfer|(?:add|provide|providing|award)? ?(?:the )?incremental fund|fund(?:ing)? (?:clin|for clin)|no[- ]cost|close-?out|execute an? (?:administrative|option)|correct\b|transfer (?:of )?(?:administration|task order))/i;

function stripMarkers(text: string): string {
  return text
    .replace(/\\[nrt](?=[A-Z\s\\]|$)/gi, " ")
    .replace(/[\u0000-\u001f\u007f\ufffd]/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/["“”]/g, "")
    // Function-code markers: IGF::OT::IGF, IGF::CL,CT::IGF, IGF CT IGF, "IGF::OT:: IGF".
    .replace(/\bIGF\s*[:;., -]+\s*[A-Z]{2}(?:\s*[,&/]\s*[A-Z]{2})*\s*[:;., -]+\s*IGF\b/gi, " ")
    .replace(/\bIGF\s*:+\s*[A-Z]{2}\b(?:\s*:+)?/gi, " ")
    .replace(/:*\bIGF\b:*/gi, " ")
    // Missing spaces around brackets: "(PTEMS)WHICH", "ADMINISTRATION(FAA)".
    .replace(/\)(?=[A-Z]{3})/gi, ") ")
    .replace(/([A-Z]{4,})\((?=[A-Z]{2})/gi, "$1 (")
    .replace(/([A-Z]{3,})&(?=[A-Z]{3,})/gi, "$1 & ")
    .replace(/_+/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripLeading(text: string): string {
  let current = text;
  for (let pass = 0; pass < 5; pass += 1) {
    const before = current;
    for (const pattern of LEADING_JUNK) {
      const next = current.replace(pattern, "").trim();
      if (next.length >= 8) current = next;
    }
    if (current === before) break;
  }
  return current;
}

/** First sentence, ignoring full stops inside U.S., NO. and similar. */
function firstSentence(text: string): string {
  const pattern = /[.;?!](?=\s)/g;
  for (let match = pattern.exec(text); match; match = pattern.exec(text)) {
    const head = text.slice(0, match.index);
    const lastWord = head.split(/\s/).pop() ?? "";
    if (/^(?:no|inc|corp|dr|mr|ms|st|vs|dept|approx|co|ltd|[a-z]|(?:[a-z]\.)+[a-z])$/i.test(lastWord)) continue;
    if (head.length >= 12) return head;
  }
  return text;
}

function shorten(text: string): string {
  if (text.length <= MAX_TITLE) return text;
  const cut = text.slice(0, MAX_TITLE + 1);
  // Prefer a natural break, then a whole word.
  const natural = Math.max(
    cut.lastIndexOf(", "),
    cut.lastIndexOf(" - "),
    cut.search(/ (?:which|that will|in order to|in accordance with|to include|including|inclusive of)\b(?!.* (?:which|that will|in order to|in accordance with|to include|including|inclusive of)\b)/i),
  );
  let result = natural >= 45 ? cut.slice(0, natural) : cut.slice(0, cut.lastIndexOf(" "));
  const open = result.lastIndexOf("(");
  if (open > 20 && result.indexOf(")", open) === -1) result = result.slice(0, open);
  result = result.replace(/(?:[\s,;:&/(-]+|\s(?:and|or|of|the|for|to|in|with|a|an|by|on|as|at|from|that|its|is|are|be|will|this|which))+$/i, "");
  return `${result}…`;
}

function caseWord(token: string, isWord: (word: string) => boolean, alone: boolean): string {
  const lower = token.toLowerCase();
  const own = (record: Record<string, string>) => (Object.hasOwn(record, lower) ? record[lower] : undefined);
  const name = own(NAMES);
  if (name) return name;
  const possessive = /^(.+)(['’]S)$/i.exec(token);
  if (possessive) return caseWord(possessive[1], isWord, false) + "’s";
  if (/^\d+(?:st|nd|rd|th)$/i.test(token)) return lower;
  if (/\d/.test(token)) return token.toUpperCase();
  if (FORCED_ACRONYMS.has(token.toUpperCase())) return token.toUpperCase();
  const capital = token.charAt(0).toUpperCase() + lower.slice(1);
  if (token.length <= 4) return SHORT_WORDS.has(lower) ? capital : token.toUpperCase();
  const known = isWord(lower) || EXTRA_WORDS.has(lower);
  // "(SAFE)": a single word in brackets is almost always the acronym for what precedes it.
  if (alone && (token.length <= 9 || !known)) return token.toUpperCase();
  // Unknown and short is an acronym; unknown and long is a name or a typo.
  return known || token.length >= 9 ? capital : token.toUpperCase();
}

function applyCase(text: string, isWord: (word: string) => boolean): string {
  if (/[A-Za-z]/.test(text) && !isShouting(text)) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
  let first = true;
  return text.replace(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?/g, (token, offset: number) => {
    const before = text.charAt(offset - 1);
    const after = text.charAt(offset + token.length);
    const alone = before === "(" && after === ")";
    const isFirst = first || /[-–—:]\s$/.test(text.slice(Math.max(0, offset - 2), offset));
    first = false;
    const lower = token.toLowerCase();
    // Letters around "&", "/" or "." are abbreviations: O&M, A/V, U.S.
    if (token.length === 1 && (lower !== "a" || LABELLED.test(text.slice(0, offset)))) return token.toUpperCase();
    if (token.length === 1 && (/[&/.]/.test(before) || /[&/.]/.test(after))) return token.toUpperCase();
    // "TO 21" is a task order number, unlike "1 to 5".
    const isTaskOrder = /^ #?\d/.test(text.slice(offset + 2)) || /\b(?:the|this|new) $/i.test(text.slice(0, offset));
    if (token === "TO" && isTaskOrder && !/\d $/.test(text.slice(0, offset))) return token;
    // US the country, not "us".
    if (token === "US") return token;
    if (!isFirst && SMALL_WORDS.has(lower) && before !== "-" && before !== "/" && after !== "/") return lower;
    if (before === "." && /^(?:gov|com|org|mil)$/.test(lower)) return lower;
    return caseWord(token, isWord, alone);
  });
}

/** A letter used as a label, as in "Section A" or "Option A". */
const LABELLED = /\b(?:section|option|phase|group|part|appendix|attachment|exhibit|schedule|class|block|annex)\s$/i;

/** Capitals mean the source shouted; mixed case is left alone. */
function isShouting(text: string): boolean {
  const letters = text.replace(/[^A-Za-z]/g, "");
  return letters.length > 0 && letters.replace(/[^A-Z]/g, "").length / letters.length >= 0.7;
}

/** Names made of ordinary words, which sentence casing would otherwise lower. */
const PROPER_PHRASES = [
  "Department of (?:the )?(?:Agriculture|Air Force|Army|Commerce|Defense|Education|Energy|Health and Human Services|Homeland Security|Housing and Urban Development|Interior|Justice|Labor|Navy|State|Transportation|Treasury|Veterans Affairs|War)",
  "Air (?:Force|National Guard)(?: Base)?", "Army (?:Reserve|National Guard)", "National Guard", "Space Force", "Coast Guard", "Marine Corps",
  "Social Security Administration", "Veterans (?:Affairs|Health Administration|Benefits Administration)",
  "United States", "New (?:York|Jersey|Mexico|Hampshire|Orleans)", "(?:North|South) (?:Carolina|Dakota)", "West Virginia",
  "Rhode Island", "Puerto Rico", "Los Angeles", "Las Vegas", "Salt Lake City", "San (?:Antonio|Diego|Francisco|Juan)", "Saint Louis", "St\\. Louis",
  "National (?:Institutes? of [A-Z]+|Cancer Institute|Library of Medicine|Science Foundation|Weather Service|Park Service)",
  "Centers for (?:Medicare (?:&|and) Medicaid Services|Disease Control and Prevention)", "Food and Drug Administration",
  "Federal (?:Aviation Administration|Bureau of Investigation|Emergency Management Agency|Student Aid|Acquisition Regulation)",
  "Internal Revenue Service", "Indian Health Service", "Forest Service", "Census Bureau", "Defense (?:Health|Logistics|Information Systems) Agency",
  "General Services Administration", "Customs and Border Protection", "Immigration and Customs Enforcement", "Military Health System",
].map((phrase) => new RegExp(`\\b${phrase}\\b`, "gi"));

const PHRASE_SMALL = words("of the and for");

/** "PORTLAND - VANCOUVER VAMC": the words naming a facility, up to the facility type. */
const FACILITY = /^(?: - | )?(?:[A-Z]+(?: - | ))?(?:VAMCS?|VAMROC|AFB|LAKE VAMC)\b/;

const PREFIXES = words("de re co un pre pro non sub multi inter");

const PURPOSE =
  /^(?:the )?(?:purpose|intent|objective) (?:of|for) .{0,60}? (?:is|are|was|will be)(?: for)?(?: to:?)? |^(?:this|the) (?:task order |contract |administrative |bilateral |unilateral )*(?:modification|mod|action)(?: (?:number |no\.? ?)?[a-z]?\d+)? (?:is|are|was)(?: issued| being issued| hereby issued)?(?: for| to:?)? /i;

/** Drops "The purpose of this modification is to", so the useful part comes first. */
export function withoutPurpose(raw: string | null): string | null {
  if (!raw) return null;
  const text = stripMarkers(raw);
  const rest = text.replace(PURPOSE, "");
  return rest.length >= 8 ? rest.charAt(0).toUpperCase() + rest.slice(1) : text;
}

/** "PUBLIC INTEREST (FAR 6.302-7)" becomes "Public interest (FAR 6.302-7)". */
export function toSentence(raw: string, isWord: (word: string) => boolean): string {
  const text = stripMarkers(raw).replace(/^[\s\-–—:;,.]+|[\s,;:]+$/g, "");
  if (!isShouting(text)) return text;
  const cased = text.replace(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?/g, (token, offset: number) => {
    const before = text.slice(Math.max(0, offset - 12), offset);
    const after = text.charAt(offset + token.length);
    const starts = !/[A-Za-z0-9]/.test(before) || /[.!?:]\s+$/.test(before);
    if (token.length === 1 && (token !== "A" || LABELLED.test(before))) return token;
    if (PREFIXES.has(token.toLowerCase()) && /^-[A-Z]{4}/.test(text.slice(offset + token.length))) {
      return starts ? token.charAt(0) + token.slice(1).toLowerCase() : token.toLowerCase();
    }
    if (token === "ST" && after === ".") return "St";
    if (token.length === 1 && (/[&/.]$/.test(before) || /[&/.]/.test(after))) return token;
    if (token === "US") return token;
    const word = caseWord(token, isWord, false);
    // Only ordinary words come back as "Word"; names and acronyms keep their capitals.
    const ordinary = word === token.charAt(0) + token.slice(1).toLowerCase() && !isName(token) && !/\d/.test(token);
    const facility = token.length > 3 && FACILITY.test(text.slice(offset + token.length));
    return ordinary && !starts && !facility ? word.toLowerCase() : word;
  });
  return PROPER_PHRASES.reduce(
    (result, phrase) =>
      result.replace(phrase, (match) =>
        match.replace(/[A-Za-z]+/g, (word, at: number) =>
          at > 0 && PHRASE_SMALL.has(word.toLowerCase()) ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
        ),
      ),
    cased,
  );
}

/** "ORACLE CORP" becomes "Oracle Corp". */
export function toName(raw: string, isWord: (word: string) => boolean): string {
  // Unlike contract text, a long unknown word here is a name, not an acronym.
  return applyCase(raw.replace(/\s+/g, " ").trim(), (word) => word.length >= 5 || isWord(word));
}

export interface TitleInput {
  description: string | null;
  industry: string | null;
  office: string | null;
}

export function deriveTitle(input: TitleInput, isWord: (word: string) => boolean): string {
  const fallback = [input.industry ?? "Software contract", input.office].filter(Boolean).join(" – ");
  const cleaned = stripMarkers(input.description ?? "");
  if (!cleaned) return fallback;

  // An administrative first sentence says nothing about the work; try the next one.
  let rest = cleaned;
  let candidate = "";
  for (let i = 0; i < 3 && rest; i += 1) {
    const sentence = firstSentence(rest);
    candidate = stripLeading(sentence);
    rest = rest.slice(sentence.length + 1).trim();
    if (!ADMINISTRATIVE.test(candidate) && !EMPTY_TITLE.test(candidate)) break;
    if (!rest) break;
  }
  candidate = candidate.replace(/[\s.,;:\-–—/\\*(]+$/, "").trim();
  if (candidate.replace(/[^A-Za-z]/g, "").length < 3 || EMPTY_TITLE.test(candidate)) return fallback;
  return applyCase(shorten(candidate), isWord);
}
