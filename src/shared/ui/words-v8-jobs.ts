/**
 * Settings › Jobs screen words (V8 board V8_Jobs, approved 17 Nov 2026). One card per worker, radar lane and AI
 * step, grouped by stage. Field and status words are standard admin terms (Jobs, Last run, Schedule, Status,
 * Running, Idle, Failed, Off; Vercel / GitHub Actions run lists).
 */
const n = (v: number) => v.toLocaleString("en-GB");

export const V8_JOBS_WORDS = {
  onCount: (on: number, total: number) => `${on} of ${total} on.`,
  kpi: {
    saved: { label: "Pages saved today", note: "News, web search, country sources, registers" },
    read: { label: "Pages read", note: "By the page reader" },
    suggestions: { label: "AI suggestions", note: "From the pages read" },
    added: { label: "Added automatically", note: "Pending Keep or Undo" },
    newMqls: { label: "New MQLs", note: "Qualified automatically" },
  },
  stages: { collect: "Collect", read: "Read", accept: "Accept", index: "Index and write", request: "On request" },
  fields: { reads: "Reads", produces: "Produces", schedule: "Schedule", lastRun: "Last run", days7: "7 days" },
  status: { running: "Running", idle: "Idle", failed: "Failed", off: "Off" },
  neverRun: "Never run",
  counts: (inN: number, outN: number, usd: number | null) => `${n(inN)} in, ${n(outN)} out${usd === null ? "" : `, ${usd.toFixed(2)} USD`}`,
  runs: (count: number) => `${n(count)} ${count === 1 ? "run" : "runs"}`,
  recent: {
    title: "Recent runs",
    cols: { job: "Job", started: "Started", took: "Took", in: "In", out: "Out", state: "State" },
    state: { running: "Running", succeeded: "Succeeded", failed: "Failed", skipped: "Skipped" },
    newestFirst: "Newest first",
    empty: "No runs in the last 7 days.",
  },
  cards: {
    news: {
      name: "News",
      about: "Google News per account, on the radar schedule.",
      reads: "Google News, per account",
      produces: "Saved pages",
      schedule: "Daily for Tier 1–2, leads and Verified DJI docks",
    },
    web: {
      name: "Web search",
      about: "Firecrawl web search per account, and the JavaScript-page fallback.",
      reads: "Firecrawl, per account",
      produces: "Saved pages",
      schedule: "Daily, weekly or every 14 days by tier",
    },
    country: {
      name: "Country sources",
      about: "Each country's source map: agency sites, newsrooms and official pages.",
      reads: "Country source maps",
      produces: "Saved pages",
      schedule: "Daily",
    },
    registers: {
      name: "Registers",
      about: "Tender and waiver registers, TED and national.",
      reads: "TED (EU), Find a Tender",
      produces: "Saved notices",
      schedule: "Daily",
    },
    upkeep: {
      name: "Upkeep",
      about: "Retries unreadable pages and re-checks records older than 12 months.",
      reads: "Processing errors, stale records",
      produces: "Saved pages",
      schedule: "Daily",
    },
    crm: {
      name: "CRM sync",
      about: "Argus, read-only, nightly. Finds warm introductions and existing customers.",
      reads: "Argus CRM, read-only",
      produces: "Warm introductions",
      schedule: "Nightly",
    },
    reader: {
      name: "Page reader",
      about: "Reads one saved page and suggests facts with quotes.",
      reads: "Saved pages",
      produces: "AI suggestions",
      schedule: "Every new page",
    },
    verifier: {
      name: "Second reviewer",
      about: "Checks each suggestion against its page.",
      reads: "AI suggestions",
      produces: "Flags on doubtful suggestions",
      schedule: "Every suggestion",
    },
    translate: {
      name: "Translate",
      about: "Translates sources into English for reading.",
      reads: "Saved pages",
      produces: "English text",
      schedule: "Every new page",
    },
    autoAccept: {
      name: "Auto-accept",
      about: "Accepts suggestions that passed the quote check and qualifies MQLs. Every batch can be undone on its account.",
      reads: "AI suggestions",
      produces: "Accepted facts, MQLs",
      schedule: "After each read",
    },
    detect: {
      name: "Detect changes",
      about: "Records changes of tier, stage, DJI dock evidence and Priority, and writes signals.",
      reads: "Accepted facts",
      produces: "Signals, Priority",
      schedule: "Nightly",
    },
    aiText: {
      name: "AI texts",
      about: "Rebuilds Account Brief, signal, contact, country and event texts whose accepted facts changed.",
      reads: "Accepted facts",
      produces: "Account Briefs and summaries",
      schedule: "When accepted facts change",
    },
    searchIndex: {
      name: "Search index",
      about: "Indexes pages, facts, accounts, people, events and tenders for the Researcher.",
      reads: "Saved pages, accepted facts",
      produces: "Search index",
      schedule: "Every 10 minutes",
    },
    readModel: {
      name: "Read model",
      about: "Rebuilds Signals, the account timeline and review counts when something changed.",
      reads: "Every change",
      produces: "Signals, timeline, counts",
      schedule: "Every 20 s",
    },
    research: {
      name: "Research and Kundli",
      about: "Researches one account and writes the dossier, on click.",
      reads: "Web search, saved pages",
      produces: "Kundli, AI suggestions",
      schedule: "On click",
    },
    discovery: {
      name: "Discovery",
      about: "Finds new accounts in a region.",
      reads: "Web search",
      produces: "New agencies for Match review",
      schedule: "By hand",
    },
    chat: {
      name: "Researcher chat",
      about: "Answers from the database. Radar searches and changes wait for approval.",
      reads: "Search index",
      produces: "Answers, approval cards",
      schedule: "When asked",
    },
  },
} as const;

export type JobCardKey = keyof typeof V8_JOBS_WORDS.cards;
