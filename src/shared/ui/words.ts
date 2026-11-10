/**
 * Words on screen (owner decision, 30 Oct 2026: plain English everywhere).
 *
 * The code, database and docs keep their technical names (claim, evidence,
 * mention, tier…). Every user-visible label comes from here, so the screens
 * stay consistent and nobody sees rule numbers, FR ids, phase names or
 * internal codes. See docs/design.md › "Words on screen".
 */

/** Nouns used across the app. */
export const WORDS = {
  claim: "fact",
  claims: "facts",
  Claim: "Fact",
  Claims: "Facts",
  evidence: "proof",
  Evidence: "Proof",
  mention: "name",
  mentions: "names",
  resolve: "match",
  Resolve: "Match",
  triage: "follow-up",
  Triage: "Follow-up",
  override: "set by hand",
  snapshot: "saved text",
  sourceItem: "saved page",
  sourceItems: "saved pages",
  origin: "original page",
} as const;

/** Confidence labels (rule 9.2) and what each means in one line. */
export const CONFIDENCE_WORDS = {
  confirmed: { label: "Proven", hint: "Backed by the agency's own source, or by two independent trusted sources." },
  likely: { label: "Probably true", hint: "One trusted source so far. One more independent source makes it proven." },
  unverified: { label: "Not proven yet", hint: "Only weak sources so far. Find the agency's own page or trusted press." },
  contradicted: { label: "Sources disagree", hint: "A source as strong as the best support says otherwise. Decide on the fact page." },
} as const satisfies Record<"confirmed" | "likely" | "unverified" | "contradicted", { label: string; hint: string }>;

export const DISPUTED_WORDS = {
  label: "A weaker source disagrees",
  hint: "A less reliable source says otherwise. The fact still stands; both quotes are shown side by side.",
} as const;

export const MANUAL_WORDS = { label: "Set by hand", hint: "An approver set this, not the sources." } as const;

/** DFR stages (rule 9.3) in plain words. The technical name is kept for tooltips. */
export const STAGE_WORDS = {
  intent: { label: "Thinking about it", technical: "Intent" },
  pilot: { label: "Testing (pilot)", technical: "Pilot" },
  procurement: { label: "Buying", technical: "Procurement" },
  deployed: { label: "Using it", technical: "Deployed" },
  expanded: { label: "Expanding", technical: "Expanded" },
  ended: { label: "Stopped", technical: "Ended" },
} as const satisfies Record<"intent" | "pilot" | "procurement" | "deployed" | "expanded" | "ended", { label: string; technical: string }>;

/** Source tiers (rule 9.1) as the reader thinks of them. */
export const TIER_WORDS = {
  primary: { label: "Agency's own source", hint: "The agency's site or press release, a tender portal, a regulator, council minutes." },
  strong: { label: "Trusted press", hint: "Established news or trade press with a named author; a DJI partner case study." },
  weak: { label: "Weak source", hint: "Blogs, aggregators, vendor marketing, forums. A lead to check, never proof on its own." },
} as const satisfies Record<"primary" | "strong" | "weak", { label: string; hint: string }>;

/** "Who published this?" — the one question asked when saving a page. */
export const PUBLISHER_CHOICES = [
  { value: "agency", label: "The agency itself", hint: "Its own website, press release or official document.", tier: "primary", isPrimaryPublisher: true },
  { value: "press", label: "News or trade press", hint: "A newspaper, trade magazine or a DJI partner case study.", tier: "strong", isPrimaryPublisher: false },
  { value: "weak", label: "Blog, vendor or forum", hint: "Anything less reliable. Useful as a lead, never proof on its own.", tier: "weak", isPrimaryPublisher: false },
] as const;
export type PublisherChoice = (typeof PUBLISHER_CHOICES)[number]["value"];

/** Evidence stance. */
export const STANCE_WORDS = {
  supports: { label: "Agrees", verb: "agrees with" },
  contradicts: { label: "Disagrees", verb: "disagrees with" },
} as const;

/** Copy / translation / summary of another page. */
export const DERIVATION_WORDS = {
  copy: "Copy of another page",
  translation: "Translation of another page",
  summary: "Summary of another page",
} as const;

/** Mention kinds and their resolution states. */
export const NAME_KIND_WORDS = {
  account: "Organisation",
  person: "Person",
  event: "Event",
} as const;

export const NAME_STATUS_WORDS = {
  proposed: "Not matched yet",
  review: "Needs a match",
  auto_linked: "Matched automatically",
  linked: "Matched",
  created: "Added as new",
  dismissed: "Not relevant",
} as const;

/** Fact (claim) follow-up status. */
export const FACT_STATUS_WORDS = {
  new: "Not checked yet",
  reviewed: "Checked",
  archived: "Set aside",
} as const;

/** A similarity score (0–1) as people read it. */
export function alikePercent(score: number): string {
  return `${Math.round(Math.max(0, Math.min(1, score)) * 100)}% alike`;
}

/**
 * What a card says in its own place right after you finish it, before it
 * fades away (To do inbox). Short, past tense, names the thing.
 */
export const DONE_WORDS = {
  factChecked: "Marked as checked.",
  factSetAside: "Set aside as not relevant.",
  nameMatched: (name: string, target: string) => `Matched “${name}” to ${target}.`,
  nameNotRelevant: (name: string) => `Got it. “${name}” is marked not relevant.`,
} as const;

/** Seniority levels (P6a rank ladders, ≈ Dock Radar CXO / BU head / Operational). */
export const LEVEL_WORDS = {
  agency_head: { label: "Agency head", hint: "Runs the whole agency: chief, commissioner, director-general." },
  command_staff: { label: "Command staff", hint: "Senior leadership under the head: deputy chiefs, commanders, colonels." },
  unit_lead: { label: "Unit lead", hint: "Leads a unit or team: captains, lieutenants, unit heads." },
  operator: { label: "Operator", hint: "Does the work: officers, pilots, technicians, firefighters." },
  civilian: { label: "Civilian staff", hint: "Non-sworn staff: analysts, IT, procurement, communications." },
} as const satisfies Record<"agency_head" | "command_staff" | "unit_lead" | "operator" | "civilian", { label: string; hint: string }>;

/** Where a seniority level came from. */
export const LEVEL_SOURCE_WORDS = {
  ladder: "From the country's rank list",
  title_pattern: "Guessed from the job title",
  manual: "Set by hand",
} as const;

/** Champion status ladder in plain words. */
export const CHAMPION_STATUS_WORDS = {
  candidate: { label: "Possible champion", hint: "A proven fact shows they work on the drone program." },
  engaged: { label: "In touch", hint: "They have replied or met us." },
  champion: { label: "Champion", hint: "An approver confirmed they push for us inside the agency." },
  lost: { label: "No longer a champion", hint: "They said no or left the role." },
} as const satisfies Record<"candidate" | "engaged" | "champion" | "lost", { label: string; hint: string }>;

/** Their part in the drone program. */
export const PROGRAM_ROLE_WORDS = {
  researching: "Looking into drones",
  evaluating: "Testing or comparing drones",
  running: "Runs the drone program",
} as const;

/** Buying roles in sales words (owner, 30 Oct 2026: MEDDICC-style). DB values stay PRD 9.6. */
export const BUYING_ROLE_WORDS = {
  champion: { label: "Internal advocate", hint: "Has a say in the decision and sells Secura inside the agency." },
  coach: { label: "Coach", hint: "Gives us inside information (budget timing, who decides) but won't push for us." },
  influencer: { label: "Influencer", hint: "Shapes opinion from the side: consultant, integrator, association leader." },
  economic_buyer: { label: "Economic buyer", hint: "Signs off the budget." },
  user: { label: "End user", hint: "Flies the drones every day; may have no say in buying." },
} as const satisfies Record<"champion" | "coach" | "influencer" | "economic_buyer" | "user", { label: string; hint: string }>;

/** The "?" explainer next to every Buying role field. */
export const BUYING_ROLE_HELP = {
  title: "Buying roles",
  intro: "The part this person plays when their agency decides to buy. “Internal advocate” is not the same as the Champion status.",
  items: Object.values(BUYING_ROLE_WORDS),
} as const;

export const EMAIL_STATUS_WORDS = {
  valid: "Works",
  risky: "Not checked",
  bounced: "Bounced",
} as const;

export const APPEARANCE_ROLE_WORDS = {
  speaker: "Speaker",
  panellist: "Panellist",
  attendee: "Attendee",
  exhibitor: "Exhibitor",
  organiser: "Organiser",
} as const;

/** Champion profile sections (the per-person view of accepted facts). */
export const PROFILE_ITEM_WORDS = {
  person_role: "Role",
  "kundali.statement": "Said in public",
  "kundali.past_work": "Past work",
  "kundali.team": "Team",
  "kundali.network_path": "Who knows them",
  appearance: "Events",
  membership: "Communities",
} as const;

/** P6a confirmations shown in place. */
export const PEOPLE_DONE_WORDS = {
  emailAdded: "Email added.",
  jobVerified: "Marked as still in this job today.",
  jobEnded: "Job ended. Their champion record here is now closed.",
  moved: (org: string) => `Moved to ${org}. Their old job stays in the history.`,
  levelSet: "Level set by hand.",
  championCreated: (name: string) => `${name} is now a possible champion.`,
  championPromoted: (name: string) => `${name} is now a champion.`,
  championLost: "Marked as no longer a champion.",
  appearanceAdded: "Event added.",
  membershipAdded: "Community added.",
  ladderSaved: "Rank list saved as a draft.",
  ladderApproved: "Rank list approved. Levels are being updated.",
} as const;

/** Sources that are not web pages (S-local-11): what to show instead of a link. */
export const CAPTURE_WORDS = {
  pasted_text: "Pasted text",
  file: "Uploaded file",
  team_note: "Our team's note",
  crm: "Argus CRM",
} as const;

/**
 * For an internal source address (`secura://<kind>/<hash>`) the plain label,
 * e.g. "Our team's note"; null for a real web address (show a link).
 */
export function internalSourceLabel(url: string | null | undefined): string | null {
  const m = /^secura:\/\/([a-z_]+)\//.exec(url ?? "");
  if (!m) return null;
  return CAPTURE_WORDS[m[1] as keyof typeof CAPTURE_WORDS] ?? "Saved text";
}

/** SCUBA (owner decision 7): each part 0–3, total 15. */
export const SCUBA_PART_WORDS = {
  scale: { label: "Scale", hint: "How big the agency is: national agency or ministry is high, a single small unit is low." },
  clarity: { label: "Clarity", hint: "How clear and specific their drone use is: proven DJI docks in use is high." },
  urgency: { label: "Urgency", hint: "How close they are to buying now: a tender or a pilot in the last 6 months is high." },
  budget: { label: "Budget", hint: "Whether money is there: a proven grant, tender or budget line is high." },
  authority: { label: "Authority", hint: "Whether we know someone who decides: a confirmed champion who signs the budget is high." },
} as const satisfies Record<"scale" | "clarity" | "urgency" | "budget" | "authority", { label: string; hint: string }>;

/** SCUBA ratings, value 0–3. */
export const SCUBA_RATING_WORDS = { 3: "High", 2: "Med-High", 1: "Med", 0: "Low" } as const;

export const SCUBA_TIER_WORDS = {
  1: { label: "Tier 1", hint: "11–15 points. Research fully; can become a lead." },
  2: { label: "Tier 2", hint: "7–10 points. Light research; can become a lead." },
  3: { label: "Tier 3", hint: "0–6 points. Not a lead yet; cannot be qualified." },
} as const;

/** Blocking (owner decision 6). */
export const BLOCK_STRENGTH_WORDS = {
  block: { label: "Blocked", action: "Block", hint: "If it comes back (a new page, an import, AI) it waits in To do › Came back for you to decide." },
  never: { label: "Never", action: "Never", hint: "Dropped silently whenever it comes back. Only counted." },
} as const;

export const BLOCK_TARGET_WORDS = {
  person: "Person",
  account: "Organisation",
  name_spelling: "Name spelling",
  website: "Website",
} as const;

export const BLOCK_REASON_WORDS = {
  wrong_entity: "Wrong one (not who we mean)",
  not_relevant: "Not relevant to us",
  duplicate: "Duplicate",
  competitor: "Competitor",
  removed_from_agency: "No longer at this agency",
  other: "Other",
} as const;

export const BLOCK_DONE_WORDS = {
  blocked: (label: string) => `Blocked “${label}”. If it comes back it waits in To do.`,
  never: (label: string) => `“${label}” is set to Never. It will be dropped silently.`,
  unblocked: (label: string) => `Unblocked “${label}”.`,
  keptBlocked: "Kept blocked.",
  letThrough: "Let through this once. It is now in Match names.",
} as const;

/** Leads (rule 9.12) and the Champion Brief (9.10), in plain words. */
export const LEAD_WORDS = {
  status: {
    qualified: "Qualified",
    contacted: "Contacted",
    interested: "Interested",
    meeting: "Meeting",
    pipeline_entry: "Pipeline entry",
    disqualified: "Disqualified",
  },
  missing: {
    confirmed_dji_dock: "a Proven DJI dock fact",
    approachable_champion: "a champion we can approach (valid email, checked in the last 12 months, not suppressed)",
    scuba_tier: "a Tier 1 or Tier 2 score",
  },
  // FR-LOOP-6 lead re-check; "Flagged" is the § 2b word.
  flagged: "Flagged",
  recheck: {
    dock_not_proven: "the dock fact is no longer Proven",
    champion_lost: "the champion is no longer a champion",
    champion_not_verified: "the champion's job was not verified in 12 months",
  },
  notApproachable: {
    champion_lost: "no longer a champion",
    no_valid_email: "no valid work email",
    employment_ended: "left the job",
    not_verified_recently: "job not checked in 12 months",
    account_suppressed: "agency suppressed",
  },
  disqualify: {
    wrong_unit: "Wrong unit",
    dock_decommissioned: "Dock decommissioned",
    champion_unreachable: "Champion unreachable",
    existing_relationship: "Existing relationship",
    other: "Other",
  },
} as const;

export const BRIEF_WORDS = {
  status: { draft: "Draft", ready: "Ready", archived: "Archived" },
  pathType: { warm_intro: "Warm intro", shared_event: "Shared event", partner: "Partner", cold: "Cold" },
  readiness: {
    missing_owner: "Assign an owner.",
    missing_next_action: "Add a next action.",
    missing_due_date: "Set a due date.",
    suppressed: "The agency or the champion's email is suppressed.",
    champion_not_verified: "The champion's job was not checked in the last 12 months.",
  },
} as const;

export const SUPPRESSION_WORDS = {
  customer: "Customer",
  open_deal: "Open deal",
  do_not_contact: "Do not contact",
  opt_out: "Opted out",
  other_crm: "In another CRM",
} as const;

/**
 * Account page › Research and News alerts (1 Nov 2026, owner: "what do these do, where does the output go?").
 * Conventions: "News alerts" (Google Alerts), "Pending review" / "AI suggestions" (ux-audit § 2b), "Save for later".
 */
export const ACCOUNT_RESEARCH_WORDS = {
  researchTitle: "Research",
  researchAbout:
    "Click Research now: the AI searches the web for this account, saves the pages it finds and reads them. What it finds becomes AI suggestions for you to approve under Pending review; nothing becomes a fact until you approve it. The Kundli goal also writes a research document.",
  goal: "Research goal",
  run: "Research now",
  running: "Searching and saving pages. This takes one to three minutes; the steps appear below when it finishes.",
  pendingReview: (n: number) => `${n} AI suggestion${n === 1 ? "" : "s"} pending review`,
  openReview: "Review now",
  noPending: "No AI suggestions waiting for this account.",
  unlinkedTitle: "Names found on this account's pages, not linked yet",
  unlinkedHelp:
    "The pages spell the agency differently from our record, so their AI suggestions are on hold under that name. If a name is this agency, link it: its suggestions move here and the spelling is kept, so the next page links by itself. Other agencies stay in Inbox › Match review.",
  unlinkedLine: (pages: number, parked: number) => `on ${pages} page${pages === 1 ? "" : "s"} · ${parked} AI suggestion${parked === 1 ? "" : "s"} on hold`,
  linkHere: "Same agency, link it",
  runLine: (pages: number, suggestions: number) => `${pages} page${pages === 1 ? "" : "s"} saved · ${suggestions} AI suggestion${suggestions === 1 ? "" : "s"} from them`,
  alertsTitle: "News alerts",
  alertsAbout:
    "When switched on, searches the news for this agency in its own language every few days and saves new pages. They go to the Inbox like any page, and the AI reads them. Off by default.",
  alertsOn: "Alerts on",
  alertsOff: "Alerts off",
  alertsLine: (days: number, pages: number) => `every ${days} days · ${pages} page${pages === 1 ? "" : "s"} found by alerts`,
  alertsNever: "Not switched on yet, so it has found nothing.",
} as const;

/** Feeds (P9b, S-10): plain words for Research › Feeds and the cards they produce. */
export const FEED_WORDS = {
  kind: {
    account_watch: "News alerts",
    topic: "Topic search",
    register: "Official register",
    site: "Agency website",
    feed_url: "Newsroom feed",
  },
  lane: { register: "Official registers", news: "News", agency_site: "Agency websites" },
  switch: {
    feeds: "All feeds",
    feed_register: "Official registers (TED)",
    feed_news: "News per agency (Google News)",
    feed_agency_site: "Agency websites",
  },
  wordSort: { relevant: "Looks relevant", maybe: "Mentions drones", noise: "Hidden as noise" },
  triage: { to_read: "To read", added: "Added", watching: "Saved for later", dismissed: "Dismissed" },
  stop: {
    budget: "Stopped: budget used up",
    searches_cap: "Stopped: search cap",
    pages_cap: "Stopped: pages cap for this run",
    tokens_cap: "Stopped: token cap",
    cooldown: "Skipped: cooling down after a block",
    switch_off: "Skipped: switched off",
    lock_taken: "Skipped: already running",
    error: "Failed",
    done: "Done",
  },
  run: { running: "Running", succeeded: "Succeeded", failed: "Failed", skipped: "Skipped" },
  unreadable: "This page may not have saved properly",
  judge: { 0: "Unrelated", 1: "Drones in passing", 2: "A drone programme", 3: "A docked programme" },
} as const;

/** Standard CRM / review-tool vocabulary (ux-audit § 2b): never coin a phrase, name the convention. */
export const ORIGIN_WORDS = { ai: "Source: AI", import: "Source: Import", manual: "Source: Manual" } as const;
export const SUGGESTION_WORDS = {
  one: "AI suggestion",
  many: "AI suggestions",
  status: { proposed: "Pending review", accepted: "Approved", edited: "Approved with changes", rejected: "Rejected" },
  verdict: { ok: "Verification agrees", wrong: "Flagged by verification", not_supported: "Flagged: not supported", missed: "Found by verification" },
} as const;
export const INBOX_WORDS = {
  title: "Inbox",
  pendingReview: "Pending review",
  matchReview: "Match review",
  processingErrors: "Processing errors",
  cameBack: "Came back",
  qualification: { would: "Would qualify", none: "—" },
  addSelected: "Approve selected",
  addAll: "Add all shown",
  needsReview: "Needs a look",
  notRelevant: "Not relevant",
  existing: "Existing account…",
} as const;

/** The Accounts page (S-local-18): pipeline stages and saved views, in standard CRM terms. */
export const ACCOUNTS_OVERVIEW_WORDS = {
  pipeline: "Pipeline",
  steps: {
    universe: { label: "All accounts", help: "Every account in the list" },
    facts: { label: "Researched", help: "At least one accepted fact" },
    dji: { label: "DJI dock confirmed", help: "A confirmed DJI Dock deployment on the account itself (a parent's dock does not count)" },
    champion: { label: "Champion identified", help: "At least one candidate or champion" },
    tier12: { label: "Tier 1–2", help: "SCUBA score Tier 1 or 2" },
    qualified: { label: "Qualified leads", help: "Accounts with a qualified lead" },
  },
  views: { all: "All accounts", ready: "Ready to qualify", new: "Added this week", pending: "Pending review", not_researched: "Not researched", vendor_unknown: "Dock vendor unknown" }, // vendor_unknown: CRM picklist "Unknown"
  breakdown: "Breakdown",
  byStage: "Stage",
  byTier: "Tier",
  byCountry: "Country",
  addedWeekly: "Added per week",
  hiddenCrm: (n: number) => `${n} accounts in a hidden CRM are not counted`,
  groupByParent: "Group by parent",
  units: (n: number) => `${n} ${n === 1 ? "unit" : "units"}`,
  unitsMatch: (m: number, n: number) => `${m} of ${n} units match`,
  showAllUnits: (n: number) => `Show all ${n} units`,
  showUnits: (n: number, name: string) => `Show ${n} units of ${name}`,
  hideUnits: (name: string) => `Hide the units of ${name}`,
  unitsPending: (n: number) => `${n} pending review`,
  unitsDji: (n: number) => `${n} with a DJI dock`,
  unitsBestTier: (t: number) => `best Tier ${t}`,
} as const;

/**
 * Tenders page (P9c, owner decision 13). Every label comes from a named
 * convention (owner rule, ux-audit § 2b): OCDS stages, TED / eForms notice
 * types, UK Find a Tender fields and statuses, Salesforce relative dates,
 * ZoomInfo / HG Insights technographics, and the § 2b app vocabulary.
 */
export const TENDER_WORDS = {
  title: "Tenders", // Find a Tender
  description: "Tender notices from your data sources: planning, open, awarded and cancelled notices, with Bid/No-Bid decisions and win/loss.",
  tabs: { notices: "Notices", bids: "Bids" }, // Find a Tender "Notices"; Shipley "Bids"
  status: "Status", // Find a Tender status filter
  allStatuses: "All statuses",
  // Status values: OCDS stage `planning` (TED prior information notice); Find a Tender Open / Closed / Awarded / Cancelled;
  // "Closing date: next 14 days" = Find a Tender "Closing date" + Salesforce relative date "Next 14 days".
  lanes: {
    early: { label: "Planning", hint: "Prior information and market engagement notices" },
    closing_soon: { label: "Act now", hint: "Open, closing date within 14 days" }, // owner's word (2 Nov 2026), Dock Radar Tender Radar
    open: { label: "Open", hint: "Open notices" },
    closed: { label: "Closed", hint: "Closing date passed; no award notice yet" },
    awarded: { label: "Awarded", hint: "Contract award notices" },
    cancelled: { label: "Cancelled", hint: "Cancelled notices" },
  },
  kpi: {
    closing: "Act now", // owner's word (2 Nov 2026), Dock Radar Tender Radar
    bidPending: "Bid/No-Bid pending", // Shipley
    bidPendingHint: "Open notices without a Bid/No-Bid decision",
    planning: "Planning notices", // OCDS planning / TED PIN
    planningHint: "Prior information and market engagement notices",
    unmatched: "Unmatched buyers", // § 2b Match review
    unmatchedHint: "Buyers not matched to an account",
    added: "Added this week", // § 2b Accounts view
  },
  closesIn: (n: number) => (n === 0 ? "Closes today" : n === 1 ? "Closes in 1 day" : `Closes in ${n} days`), // Find a Tender "Closing date"
  closingDate: (d: string) => `Closing date ${d}`,
  closingNotStated: "Closing date: not stated",
  awardedOn: (d: string | null) => (d ? `Awarded ${d}` : "Awarded"),
  publishedOn: (d: string) => `Published ${d}`, // Find a Tender "Published date"
  awardedSupplier: "Awarded supplier", // Find a Tender
  awardedSuppliers: "Awarded suppliers (last 12 months)",
  awardedSuppliersHint: "From contract award notices. Technologies are shown only where a notice mentions them, with its words.",
  contractEnd: (d: string) => `Contract end ${d}`, // OCDS contractPeriod.endDate
  awards: (n: number) => `${n} ${n === 1 ? "award" : "awards"}`,
  technologies: "Technologies mentioned", // ZoomInfo / HG Insights technographics
  unmatched: "Unmatched", // § 2b
  viewNotice: "View notice", // Find a Tender / TED
  sourceAi: "Source: AI", // § 2b
  sourceIntegration: "Source: Integration", // HubSpot property source
  lowRelevance: "Low relevance", // search relevance scoring
  dismissed: "Dismissed", // GitHub / Gmail
  aiSuggestions: "AI suggestions: tenders", // § 2b
  aiSuggestionsHint: "Tender details the AI found on sources that are not tender notices. Review them on the account.",
  reviewOnAccount: "Review",
  bidNoBid: "Bid/No-Bid", // Shipley
  empty: "No tender notices yet. Add a data source in Settings › Data sources.",
  emptyTitle: "No tender notices",
  noMatchTitle: "No results",
  noMatch: "Change or clear the filters.",
  truncated: "Showing the newest 1,000 notices. Filter by country or status.",
  showMore: (n: number) => `Show more (${n})`, // Dock Radar board columns
  // P9c audit (2 Nov 2026): board, card, filter bar. Conventions: Blade / Jira / Trello board and card
  // ("More actions", "Expand", "Collapse"), Accounts quick views and filter chips (§ 2b), TED notices.
  views: {
    all: "All", // Blade QuickFilter, Accounts quick views
    act_now: "Act now", // owner's word
    bid_pending: "Bid/No-Bid pending", // Shipley
    planning: "Planning", // OCDS
    unmatched: "Unmatched buyers", // § 2b
    added: "Added this week", // § 2b
  },
  chips: {
    country: "Country",
    buyer: "Buyer", // OCDS / Find a Tender
    matched: "Matched", // § 2b
    unmatched: "Unmatched",
    technology: "Technology mentioned", // technographics
    anyDock: "Any dock",
    none: "None",
    source: "Source", // § 2b Source: Integration / AI
    integration: "Integration",
    ai: "AI",
    hidden: "Hidden", // GitHub / Gmail "show hidden"
    show: "Show",
  },
  moreActions: "More actions", // Blade / Jira card menu
  expand: (column: string) => `Expand ${column}`, // Jira collapsed column
  collapse: (column: string) => `Collapse ${column}`,
  noticeCount: (n: number) => `${n} notices`, // TED: a procedure's notices
  noticesOfProcedure: "Notices",
  originalTitle: "Original title", // translation convention (Google Translate "original")
  lowRelevanceWhy: (reason: string) => `Low relevance: ${reason}`,
  saveForLater: "Save for later", // § 2b
  dismiss: "Dismiss",
  undo: "Undo",
  supplierTable: { supplier: "Supplier", awards: "Awards", countries: "Countries", technologies: "Technologies mentioned" }, // Find a Tender, technographics
  moreSuppliers: (n: number) => `+${n}`,
  columnEmpty: "No notices",
  board: "Notices by status",
  accountCard: "Notices where this account is the buyer.",
  accountEmpty: "No notices with this account as buyer.",
  filters: {
    country: "Country",
    allCountries: "All countries",
    buyer: "Buyer", // OCDS / Find a Tender
    all: "All",
    matched: "Matched", // § 2b
    unmatched: "Unmatched",
    technology: "Technology mentioned: any dock",
    added: "Added this week",
    showHidden: (n: number) => `Show hidden (${n})`, // GitHub / Gmail
    search: "Search",
    searchPlaceholder: "Title, buyer, supplier, reference",
  },
} as const;

/** Bids (S-local-21): Shipley Bid/No-Bid, Salesforce opportunity stages and fields, win/loss analysis. Nothing goes to a CRM. */
export const BID_WORDS = {
  title: "Bids",
  bidNoBid: "Bid/No-Bid", // Shipley
  decision: "Bid/No-Bid decision",
  stages: {
    undecided: "Bid/No-Bid pending", // Shipley
    no_bid: "No bid",
    bid: "Bid",
    preparing: "Proposal", // Salesforce opportunity stage
    submitted: "Submitted",
    won: "Closed won", // Salesforce / HubSpot
    lost: "Closed lost",
    withdrawn: "Withdrawn", // RFP standard
  },
  // Salesforce Path: the button names the stage it moves to.
  reasonLabel: { no_bid: "No-bid reason", lost: "Closed lost reason", withdrawn: "Withdrawal reason" },
  reasons: {
    not_a_fit: "Poor fit", // Shipley no-bid criteria
    no_dji_option: "Requirements not met",
    too_short: "Insufficient time",
    price: "Price", // Salesforce Closed Lost Reason
    partner_declined: "Partner declined",
    other: "Other",
  },
  note: "Note",
  bidder: "Bidder", // RFP / procurement
  bidders: { secura: "Secura", partner: "Partner" },
  partner: "Partner",
  owner: "Owner",
  noOwner: "No owner",
  clarificationDeadline: "Clarification deadline", // eForms "deadline for clarification requests"
  submissionDeadline: "Submission deadline",
  bidAmount: "Bid amount", // Salesforce "Amount"
  currency: "Currency",
  edit: "Edit",
  editTitle: (t: string) => `Edit bid: ${t}`,
  editSubtitle: "Internal. Not sent to AI or to any CRM.",
  closerOnly: "Only an approver or admin can set Closed won, Closed lost or Withdrawn.",
  kpi: {
    due: "Submission deadline: next 14 days", // Salesforce relative date
    dueHint: "Bids in Bid/No-Bid pending, Bid or Proposal",
    winRate: "Win rate", // win/loss analysis
    decided: "Bid/No-Bid decided",
  },
  sections: { open: "Open bids", winLoss: "Win/loss", closed: "Closed bids" }, // Salesforce "Open opportunities"; win/loss analysis
  sectionHints: { open: "Soonest submission deadline first", winLoss: "From bids set to Closed won or Closed lost", closed: "No bid, Closed won, Closed lost, Withdrawn" },
  lossReasons: "Loss reasons", // win/loss analysis
  wonLost: (won: number, lost: number) => `${won} closed won · ${lost} closed lost`,
  files: "Files", // Salesforce / HubSpot
  filesHint: "PDF, Word, Excel, PowerPoint, PNG or JPEG, up to 15 MB. Internal; not sent to AI.",
  addFile: "Add file",
  upload: "Upload",
  noFiles: "No files",
  empty: "No bids yet. Open a notice and choose Bid/No-Bid.",
  emptyTitle: "No bids",
  dueBadge: (n: number) => (n < 0 ? "Submission deadline passed" : n === 0 ? "Due today" : n === 1 ? "Due in 1 day" : `Due in ${n} days`),
  dueCount: (n: number) => `${n} due in next 14 days`,
  accountCard: "Bids on this account's notices.",
  save: "Save",
  cancel: "Cancel",
} as const;

/** Settings › Data sources (S-local-20): Airbyte / Fivetran connector vocabulary, OCDS `publisher`, compliance review. */
export const DATA_SOURCE_WORDS = {
  title: "Data sources", // Airbyte / Fivetran / Looker
  description: "Tender notice data sources by country or portal. A data source syncs once its terms of use are reviewed and it is switched on.",
  settingsHint: "The tender data sources the Tenders page reads. Add one by choosing a connector; it stays off until its terms of use are reviewed.",
  open: "Open data sources",
  connector: "Connector", // Airbyte / Fivetran
  connectors: {
    ted: "TED (EU)",
    ocds: "OCDS API",
    rss_atom: "RSS / Atom",
    list_page: "Web page list (coming soon)",
    faa_part107: "FAA Part 107 waivers",
    find_a_tender: "Find a Tender (UK)",
  },
  connectorHelp: {
    find_a_tender: "UK public procurement notices (OCDS API, Open Government Licence, no key).",
    ted: "EU, Norway, Switzerland and UK notices on Tenders Electronic Daily (no key).",
    ocds: "Any portal that publishes OCDS release packages.",
    rss_atom: "Sources only; the AI suggests the tender details (Source: AI).",
  },
  add: "Add data source",
  addButton: "Add",
  edit: "Edit data source",
  editButton: "Edit",
  addHint: "Choose a connector. Most portals use one of these, so a new country needs settings, not code.",
  listHint: "Each data source syncs on its frequency when switched on. Every change and review is logged.",
  name: "Name",
  publisher: "Publisher", // OCDS `publisher`
  country: "Country",
  apiEndpoint: "API endpoint", // Airbyte / Fivetran
  apiEndpointHint: "The portal's OCDS release package endpoint",
  noticeUrl: "Notice URL template",
  noticeUrlHint: "{id} is replaced by the notice ID",
  sourceId: "Source ID", // Airbyte
  sourceIdHint: "Lower case, e.g. canada_buys",
  keywords: "Keywords",
  keywordsHint: "Comma-separated, in the portal's language. Empty = drone, drones, UAV, UAS, unmanned aerial, RPAS, drone in a box, BVLOS. CPV 35613000 is always included.",
  feedUrl: "Feed URL",
  frequency: "Sync frequency (days)", // Fivetran
  syncNow: "Sync now", // Fivetran / Airbyte
  lastSync: (d: string) => `Last sync ${d}`,
  neverSynced: "Not synced yet",
  lastSyncFailed: "Last sync failed",
  notices: (n: number) => `${n} ${n === 1 ? "notice" : "notices"}`,
  terms: { reviewed: "Terms of use: Reviewed", notReviewed: "Terms of use: Not reviewed" }, // compliance review
  termsOfUse: "Terms of use",
  reviewTerms: "Review terms of use",
  reviewTitle: (name: string) => `Review terms of use: ${name}`,
  reviewSubtitle: "Check the site's terms of use before switching a data source on.",
  reviewNotes: "Review notes",
  reviewNotesPlaceholder: "Open data under the Open Government Licence; no API key.",
  markReviewed: "Mark as reviewed",
  termsNote: (t: string) => `Review notes: ${t}`,
  close: "Close",
  save: "Save",
  emptyTitle: "No data sources",
  empty: "Add a data source to start collecting tender notices.",
  // Health and status (2 Nov 2026 audit): Fivetran / Airbyte connector states.
  status: {
    active: "Active",
    paused: "Paused",
    failing: "Failing",
    overdue: "Overdue",
    needs_review: "Needs review",
    not_synced: "Not synced yet",
  },
  statusHint: {
    active: "Syncing on schedule.",
    paused: "Switched off. Nothing is collected.",
    failing: "The last sync failed.",
    overdue: "The next sync is more than a day late. Check that the scheduled job is running.",
    needs_review: "Review the terms of use before it can be switched on.",
    not_synced: "Switched on, waiting for its first sync.",
  },
  columns: { source: "Data source", countries: "Countries", status: "Status", lastSync: "Last sync", nextSync: "Next sync", notices: "Notices" },
  thisWeek: (n: number) => `+${n} this week`,
  never: "Never",
  notScheduled: "—",
  moreActions: "More actions",
  viewDetails: "View details",
  syncHistory: "Sync history", // Fivetran
  viewNotices: "View notices",
  details: "Details",
  searchTerms: "Search terms",
  cpvCodes: "CPV codes",
  every: (n: number) => (n === 1 ? "Every day" : `Every ${n} days`),
  termsReviewedBy: (who: string, when: string) => `Reviewed by ${who} on ${when}`,
  fetched: "Fetched",
  saved: "Saved",
  started: "Started",
  noRuns: "No syncs yet.",
  stopReason: { done: "Completed", budget: "Stopped: budget", pages_cap: "Stopped: page limit", restricted: "Stopped: blocked by the site", cooldown: "Skipped: waiting after a block", error: "Error" } as Record<string, string>,
  countriesCount: (n: number) => `${n} ${n === 1 ? "country" : "countries"}`,
  // Coverage (where we are blind)
  coverageTitle: "Coverage gaps",
  coverageHint: "Countries with accounts but no tender data source. Notices from these countries are not collected.",
  coverageAccounts: (n: number) => `${n} ${n === 1 ? "account" : "accounts"}`,
  coverageOnTed: "Available on TED",
  coverageNoConnector: "Needs its own portal",
  coverageNone: "Every country with accounts has a data source.",
  addTedFor: (cc: string) => `Add TED for ${cc}`,
  coverageMore: (n: number) => `Show ${n} more`,
  // Add flow: connector catalogue
  chooseConnector: "Choose a connector",
  comingSoon: "Coming soon",
  connectorCards: {
    find_a_tender: "UK public procurement notices. Open Government Licence, no key.",
    ted: "EU, EEA and Swiss notices on Tenders Electronic Daily. Choose countries.",
    ocds: "Any portal that publishes OCDS release packages.",
    rss_atom: "Any RSS or Atom feed. The AI suggests the tender details.",
    list_page: "A portal page that lists notices, with PDFs.",
    faa_part107: "US flight waivers (Part 107).",
  },
  tedCountries: "Countries",
  addCountries: "Add countries",
  frequencyLabel: "Sync frequency",
  tedCountriesHint: "One data source per country. Countries that already have one are not listed.",
  addCount: (n: number) => (n === 1 ? "Add 1 data source" : `Add ${n} data sources`),
  // How a notice flows
  flowTitle: "What happens to a notice",
  flowSteps: [
    "Each sync fetches new notices that match the search terms and saves each one as a primary source.",
    "Its status, buyer, closing date, value and awarded supplier are read by code and shown on the Tenders board.",
    "Notices with no drone words are marked low relevance and hidden on the board; non-English titles are translated.",
    "The AI reads each notice and suggests facts for review on the buyer's account. Organisation names it finds go to Match review.",
    "Nothing becomes an account, contact or fact until a person approves it.",
  ],
  manageInSettings: "Manage in Settings",
  researchRegisterHint: "Tender data sources are managed in Settings › Data sources.",
} as const;

/**
 * Settings (ux-audit § 3.12, 2 Nov 2026): a sub-navigation in groups, one page per item.
 * Labels follow GitHub / Linear / Vercel / HubSpot settings conventions (ux-audit § 2b).
 */
export const SETTINGS_WORDS = {
  title: "Settings",
  navLabel: "Settings sections",
  groups: { account: "Account", workspace: "Workspace", data: "Data", ai: "AI", integrations: "Integrations", admin: "Administration" },
  profile: { title: "Profile", description: "Your name, email and role." }, // GitHub / Linear "Profile"
  members: { title: "Members", description: "Everyone who can sign in, and their role. Admins can change roles." }, // GitHub / Linear / Slack "Members"
  imports: { title: "Imports", description: "Add accounts or research in bulk from a file." }, // HubSpot "Imports"
  dataSources: { title: "Data sources", description: "Where tender notices come from." }, // Airbyte / Fivetran
  scoring: { title: "Scoring", description: "How accounts are scored (SCUBA) and tiered." }, // HubSpot / Salesforce "Lead scoring"
  rankLists: { title: "Rank lists", description: "Each country's police and fire ranks, and the level each rank means." },
  ai: { title: "AI features", description: "Turn AI features on or off and watch usage. Nothing the AI suggests counts until a person approves it." },
  logs: { title: "Logs", description: "Every AI run: what it read, what it suggested and what failed validation." }, // Vercel / OpenAI "Logs"
  prompts: { title: "Prompts", description: "The instructions each AI feature uses, with versions." }, // OpenAI / LangSmith "Prompts"
  auditLog: { title: "Audit log", description: "Every change: who or what made it (a person, a job, the AI), what changed and why. Approvers and admins only." }, // Salesforce / GitHub "Audit log"
  jobs: { title: "Jobs", description: "Scheduled jobs: their switch, last run and failures in the last 7 days." }, // Vercel / GitHub Actions "Jobs"
  ruleVersions: { title: "Rule versions", description: "Every threshold the rules use, with its versions. A change closes the current version and opens a new one." }, // FR-LOOP-3
  monitoring: { title: "Monitoring", description: "Approval rate of AI suggestions, alerts, and each live prompt's test-set score." }, // LangSmith / Datadog "Monitoring"
  integrations: { title: "CRM", description: "Read-only sync with our CRMs: find warm introductions and keep existing customers out of leads." }, // HubSpot "Integrations"
  // Profile
  email: "Email",
  name: "Name",
  role: "Role",
  status: "Status",
  active: "Active",
  deactivated: "Deactivated",
  noName: "No name set",
  roles: { admin: "Admin", approver: "Approver", member: "Member" },
  roleStale: "Your role changed. Sign out and back in to apply it.",
  roleMissing: "Your role is not in your session yet. Sign out and back in; if it stays, ask an admin.",
  noRecordTitle: "No team record found",
  noRecord: "You are signed in, but you have no team record yet. Ask an admin.",
  // Imports
  importAccounts: { title: "Import accounts", format: "CSV", hint: "A list of agencies to research. You approve each new account.", action: "Import accounts" },
  importResearch: { title: "Import research", format: "JSON", hint: "Answers from your research pipeline. Each one is checked against its source.", action: "Import research" },
  backToImports: "Back to Imports",
  // Scoring
  scoringHint: "Each account gets a SCUBA score (Scale, Clarity, Urgency, Budget, Authority) suggested from its verified facts. Parts set by hand are never changed.",
  tiers: "Tier 1: 11–15 · Tier 2: 7–10 · Tier 3: 0–6. Only Tier 1 and 2 can be qualified as leads.",
  recalculate: "Recalculate scores", // HubSpot / Salesforce
  // Data sources / rank lists
  openDataSources: "Manage data sources",
  // AI
  provider: "Provider",
  connected: "Connected",
  notConfigured: "Not configured",
  technicalDetails: "Technical details",
  baseUrl: "Base URL",
  models: "Models",
  features: "Features",
  allFeatures: "All AI features",
  allFeaturesHint: "Switching this off stops every AI feature. Suggestions already made stay in review.",
  changedBy: (who: string, when: string | null) => `Changed by ${who}${when ? ` on ${when}` : ""}`,
  usage: "Usage & limits", // OpenAI / Vercel
  monthlySpend: "Monthly spend",
  runsToday: "Runs today",
  pendingReview: "Pending review",
  pendingLimit: (n: number) => `AI pauses at ${n}`,
  unread: "Unread sources",
  unreadHint: (n: number) => `${n} per run`,
  approvalRate: "Approval rate",
  approvalRateHint: "Last 30 days",
  notMeasured: "—",
  processNow: "Process unread sources",
  // Logs
  logStatus: { running: "Running", succeeded: "Succeeded", failed: "Failed", skipped: "Skipped" },
  feature: "Feature",
  source: "Source",
  suggestions: "Suggestions",
  failedValidation: "Failed validation", // ux-audit § 2b
  cost: "Cost",
  time: "Time",
  allFeaturesFilter: "All features",
  allStatuses: "All statuses",
  noLogs: "No AI runs yet.",
  previous: "Previous",
  next: "Next",
  pageOf: (from: number, to: number, total: number) => `${from}–${to} of ${total}`,
  // Prompts
  liveVersion: "Live version",
  versions: "Versions",
  noPrompts: "Each feature's first prompt is added the first time it runs.",
  // Integrations
  readOnly: "Read-only",
  syncEnabled: "Sync enabled",
  syncOff: "Not configured",
  lastSynced: "Last synced",
  never: "Never",
  syncNow: "Sync now",
  excludeFromLeads: "Exclude from leads", // HubSpot / Salesforce exclusion lists
  excludeLabel: "Companies that can never become a lead",
  hideFromLists: "Hide from lists",
  hideFromListsHint: (crm: string) => `Hide accounts that are in ${crm} from every list. Each list has a Show link.`,
  syncedRecords: "Synced records",
  customers: "Customers",
  partners: "Partners",
  prospects: "Prospects",
  contacts: "Contacts",
  matching: "Matching",
  matched: "Matched",
  needsReview: "Needs review",
  unmatched: "Unmatched",
  howItWorks: "How CRM sync works",
  howItWorksBody:
    "We only read from our CRMs. Nothing is created or changed from a CRM, and CRM data never goes into an AI prompt. Matches become suggestions on account pages; a person decides.",
  recalcWarmIntros: "Recalculate warm introductions", // ux-audit § 2b
  recalcWarmIntrosHint: "Uses the records already synced; does not call a CRM.",
} as const;

/** AI features (Settings › AI features, Logs, Prompts). Labels per ux-audit § 2b; Kundli is the owner's word. */
export const AI_FEATURE_WORDS = {
  reader: { label: "Extraction", hint: "Reads each new source and suggests facts for review." },
  verifier: { label: "Verification", hint: "A second check that flags doubtful suggestions." },
  relevance: { label: "Relevance scoring", hint: "Sorts new sources into relevant and low relevance." },
  research: { label: "Research", hint: "Runs a research goal on one account." },
  discovery: { label: "Discovery", hint: "Finds new accounts in a region." },
  ask: { label: "Ask", hint: "Turns a typed request into a research plan." },
  translate: { label: "Translation", hint: "Translates sources into English for reading." },
  chat: { label: "Researcher", hint: "The chat assistant. Every change it proposes needs your approval." },
  kundli: { label: "Kundli", hint: "The research dossier for one account, on request." },
  account_brief: { label: "Account Brief", hint: "The summary card built from approved facts." },
} as const;

/** Parent account on the account page (FR-ACCT-2). "Parent account" / "Units" follow CRM account-hierarchy convention (ux-audit § 2b). */
export const PARENT_WORDS = {
  partOf: "Part of",
  setParent: "Set parent account",
  change: "Change",
  modalTitle: "Parent account",
  modalHint: "Choose the body this account belongs to, in the same country. Its units stay with it.",
  searchLabel: "Search accounts",
  searchPlaceholder: "Type at least 2 letters of a name",
  noResults: "No account in this country matches. A parent must be in the same country, or be a parent body.",
  current: "Now part of",
  none: "No parent account",
  reasonLabel: "Why",
  reasonHelp: "For example: \"listed as a unit on the state police's organisation page\". At least 5 characters.",
  save: "Save parent",
  remove: "Remove parent",
  cancel: "Cancel",
  setByHand: (name: string, date: string) => `Set by hand by ${name} on ${date}. Imports will not change it.`,
} as const;

/** Settings › AI › Monitoring (P11a, FR-AIC-10, PRD 3.3 / 15.2). Every label names its convention. */
export const AI_MONITORING_WORDS = {
  approvalRate: "Approval rate", // same word as Settings › AI features (HubSpot / Salesforce "approval rate")
  window: (days: number) => `Last ${days} days`,
  byPrompt: "By prompt version", // LangSmith / OpenAI "prompt version"
  byClaimType: "By fact type", // PRD 3.3 "per claim type"; screen word "fact" (owner decision 5)
  bySource: "By source", // § 2b "Source"
  decided: "Reviewed", // review-queue convention
  approved: "Approved", // § 2b AI suggestion status
  rejected: "Rejected", // § 2b AI suggestion status
  topReason: "Top rejection reason", // Salesforce "Closed Lost Reason" pattern
  noDecisions: "No AI suggestions were reviewed in this window.",
  threshold: (pct: number, days: number, min: number) => `A source or AI feature whose approval rate stays below ${pct}% over ${days} days (at least ${min} reviewed) is paused automatically.`,
  alerts: "Alerts", // Datadog / PagerDuty "Alerts"
  noAlerts: "No open alerts.",
  alertKinds: { auto_pause: "Paused (approval rate below threshold)", drift: "Test-set score dropped", budget: "Budget" }, // FR-AIC-10; PRD 15.2 drift check
  resolve: "Resolve", // PagerDuty / Datadog "Resolve"
  resolved: "Resolved",
  resolveNote: "Resolution note",
  resumeHint: "Resume the paused source or feature with its switch in AI features.",
  raised: "Raised",
  testSet: "Test-set score", // PRD 10.7 / 15.2 "test-set score"
  noScore: "Not evaluated yet",
  precision: "Precision", // ML evaluation
  recall: "Recall", // ML evaluation
  quotesFound: "Quotes found", // PRD 10.7
  overstated: "Overstated stages", // PRD 10.7
  inventedDates: "Invented dates",
  checks: "Automatic checks", // PRD FR-AIC-8 gate
  checksPassed: "Passed",
  checksFailed: "Failed",
  evaluatedOn: "Evaluated",
  switchedOff: "Switched off", // standard toggle state
  noneOff: "Every AI feature and source is on.",
  reasons: {
    wrong_entity: "About another agency or person",
    not_in_text: "Not in the words on the page",
    overstated: "Says more than the page does",
    outdated: "Out of date",
    irrelevant: "Not relevant",
    duplicate: "Already known",
  }, // same words as the review screen's reject reasons (PRD FR-SIG-8 codes)
  factTypes: { dock: "Docks", stage: "Stage", money: "Money", people: "Who leads", date: "When" }, // same words as the review screen's questions
  noSource: "No source in the catalogue (pasted or found by a feed)",
} as const;

/** Priority accounts, Buying signals, Next best action (owner decision 14, P11b). Every label names its convention. */
export const PRIORITY_WORDS = {
  title: "Priority accounts", // ABM "priority / target accounts"
  about: "Accounts ranked by tier, how close they are to a lead, and how recent their buying signals are. Each row suggests one next step; nothing runs until you click it.",
  columns: { account: "Account", priority: "Priority", signals: "Buying signals", qualification: "Qualification", next: "Next best action" }, // Salesforce Priority; 6sense buying signals; MEDDIC qualification; Salesforce Einstein Next Best Action
  levels: { high: "High", medium: "Medium", low: "Low" }, // Salesforce / HubSpot Priority picklist
  qualification: (missing: number) => (missing === 0 ? "Would qualify" : missing === 1 ? "1 criterion missing" : `${missing} criteria missing`), // § 2b
  qualified: "Qualified", // Lead status
  actions: {
    write_brief: "Write the Champion Brief",
    qualify: "Qualify",
    bid_decision: "Bid/No-Bid decision", // Shipley
    review: "Review suggestions", // § 2b Review
    reverify: "Verify contact", // CRM data hygiene
    verify_vendor: "Verify dock vendor", // CRM data hygiene ("Verify …"), vendor = the dock's Unknown vendor
    find_dock: "Research: Find dock evidence", // research goal
    find_champion: "Research: Find who leads", // research goal
    score: "Set the agency type to score", // Scoring card
  },
  noNextAction: "—",
  lowHidden: (n: number) => `${n} Low priority account${n === 1 ? "" : "s"} not shown.`,
  empty: "No account has a buying signal or a Tier 1–2 score yet.",
  // Buying signals card and lines
  signalsTitle: "Buying signals", // 6sense / ZoomInfo
  signalsAbout: "Everything that tells us this account is moving, newest first. Only accepted facts count as proof.",
  noSignals: "No buying signals yet.",
  origin: { fact: "Fact", ai_suggestion: "Pending review", integration: "Source: Integration", crm: "Warm introduction", research: "Research run", stale: "Stale", event: "Event" }, // § 2b; Event (P9e)
  kind: {
    stage: "Stage",
    tender: "Tender",
    grant: "Grant",
    initiative: "Initiative",
    dock_deployment: "Dock",
    person_role: "Contact role",
    ai_suggestion: "AI suggestions",
    tender_notice: "Tender notice",
    warm_intro: "Warm introduction",
    research_run: "Research run",
    stale_contact_role: "Contact role not verified in 12 months",
    stale_stage: "Deployed stage with no recent evidence",
    waiver: "Waiver",
    waiver_record: "Certificate of Waiver",
    event_person: "At an event",
    event_presence: "At an event",
  },
  suggestionsOnPage: (n: number) => `${n} AI suggestion${n === 1 ? "" : "s"} on this source`,
  // Stale records (Inbox)
  staleTitle: "Stale records", // CRM data hygiene
  staleAbout: "Contacts whose role was not verified in the last 12 months, and Deployed stages with no recent evidence. A lead needs a contact verified within 12 months.",
  staleNone: "No stale records.",
} as const;

/** Events (P9e, owner decision 15). Event-platform words (Cvent, Bizzabo, HubSpot Marketing Events) and ABM target-account words. */
export const EVENT_WORDS = {
  title: "Events",
  description: "Events and communities where your champions, leads, customers and target accounts appear, from saved pages. Use it to choose which events to attend.",
  tabs: { events: "Events", communities: "Communities" },
  columns: {
    event: "Event",
    next: "Next edition",
    latest: "Latest edition",
    champions: "Champions",
    tier1: "Tier 1",
    leads: "Leads",
    customers: "Customers",
    targetAccounts: "Target accounts attending", // ABM
    people: "People",
    community: "Community",
    members: "Members",
  },
  status: { expected: "Expected", confirmed: "Confirmed", past: "Past", cancelled: "Cancelled" }, // PRD FR-EVT-5
  appearanceRoles: { speaker: "Speaker", panellist: "Panelist", attendee: "Attendee", exhibitor: "Exhibitor", organiser: "Organizer" }, // Cvent roles
  presenceRoles: { exhibitor: "Exhibitor", presenter: "Presenter", delegation: "Delegation", sponsor: "Sponsor" },
  noDate: "Dates not announced",
  empty: "No events yet. Add an event from a saved page on a person's page (Events and communities), or record an account at an event here.",
  emptyCommunities: "No communities yet. Add one on a person's page.",
  editions: "Editions",
  addExpected: "Add next edition (expected)", // FR-EVT-5
  addExpectedHint: "Creates next year's edition as Expected, in the event's usual month, so it can be planned before dates are announced.",
  setDates: "Set dates", // the organiser published them → Confirmed
  startDate: "Start date",
  endDate: "End date",
  city: "City",
  eventWebsite: "Event website",
  whoIsThere: "Attendees", // Cvent / Bizzabo "Attendees"
  noOneYet: "No one recorded at this edition yet.",
  addAccount: "Add account", // record an account at this edition
  accountLabel: "Account",
  roleLabel: "Role",
  pageLabel: "Saved page (its address or link)",
  pageHelp: "The page must already be in Saved pages, e.g. the exhibitor list.",
  wordsLabel: "Words on the page that show it",
  wordsHelp: "Copy them exactly; they are checked against the saved page.",
  viaPerson: (name: string, role: string) => `${name} · ${role}`,
  champion: "Champion",
  lead: "Lead",
  customer: "Customer",
  done: { expected: (label: string) => `Added ${label} as Expected.`, dates: "Dates saved. The edition is Confirmed.", presence: (account: string) => `Added ${account}.` },
} as const;

/** Waivers (P9d, owner decision 13). FAA Certificate of Waiver words; Salesforce relative dates; § 2b technographics and match review. */
export const WAIVER_WORDS = {
  title: "Waivers",
  description: "Certificates of Waiver issued to public-safety operators: who is cleared to fly beyond sight, at night or over people, and until when. Read as buying signals.",
  coverage: "The FAA publishes Part 107 waivers only. Police COAs (public aircraft operations) are not public, so an agency can fly drones without appearing here.",
  insights: {
    issued30: "Issued in the last 30 days",
    expiring: "Expiration date: next 90 days", // Salesforce relative date
    dji: "Technologies mentioned: DJI Dock", // § 2b technographics
    competitor: "Competitor dock named",
    unmatched: "Unmatched operators", // § 2b Match review
    nearCustomer: "Warm introduction or nearby customer", // § 2b Warm introductions
  },
  filters: { all: "All", issued30: "Issued in the last 30 days", expiring: "Expiration date: next 90 days", dock: "Technologies mentioned", unmatched: "Unmatched operators", matched: "In your accounts" },
  tags: { bvlos: "Beyond visual line of sight", multi_uas: "Multiple aircraft", over_people: "Over people", night: "Night", other: "Other" }, // 14 CFR 107 section titles
  columns: { operator: "Operator", waiver: "Waiver number", regulations: "Regulations waived", issued: "Issued", expires: "Expiration date", account: "Account", technologies: "Technologies mentioned" },
  viewCertificate: "View certificate", // the saved PDF text
  addFact: "Add as fact",
  addFactHint: "Records the waiver as a fact of the account, with the certificate's words as proof (Primary source).",
  factAdded: "Added as a fact of the account.",
  needsAccount: "Match the operator to an account first (open the certificate and match the name).",
  unmatchedChip: "Unmatched",
  expired: "Expired",
  empty: "No waivers yet. Add the FAA Part 107 data source in Settings › Data sources, review its terms of use, switch it on and Sync now.",
  connectorHint: "Only public-safety operators (police, sheriff, fire, rescue, emergency management…) are saved.",
} as const;

/** Reports (P12, PRD 15.2 report names). */
export const REPORT_WORDS = {
  title: "Reports",
  description: "Weekly output, claim quality, and AI and collectors, from the data as it is now. Each count links to its list.",
  tabs: { weekly: "Weekly output", quality: "Claim quality", ai: "AI and collectors" }, // PRD 15.2
  week: "Week of",
  weekly: {
    triaged: "Facts triaged",
    accepted: "AI suggestions approved",
    qualified: "Leads qualified",
    ready: "Briefs Ready",
    outreach: "Sent · Replies · Meetings",
    onHold: "On hold (outreach is not built: owner decision 1)",
  },
  quality: {
    precision: "Sample precision",
    precisionNotMeasured: "Not measured yet: the sample review (a second person re-checks Proven facts) is not built.",
    contradicted: "Facts with sources that disagree",
    staleStages: "Deployed stages with no recent evidence",
    tierMix: "Tier mix",
    tierLabel: (t: number | null) => (t ? `Tier ${t}` : "Not scored"),
  },
  ai: {
    decided: "AI suggestions reviewed (30 days)",
    approvalRate: "Approval rate",
    costPerApproved: "Cost per approved suggestion",
    switchesOff: "Switches off",
    feeds: "Data sources and feeds",
    feed: "Feed",
    pagesMonth: "Pages this month",
    withFacts: "With a fact",
    yield: "Yield", // PRD glossary
    costMonth: "Cost this month",
    details: "Approval rate by prompt version, fact type and source, alerts and test-set scores: Settings › AI › Monitoring.",
  },
} as const;
