/**
 * Review queue counts (remediation plan Phase 5 item 5, S-local-80). One unit per tab, the same words on the
 * sidebar badge, the bell, the tabs and the Dashboard. Sources: "Pending review" and "Match review" (approval
 * queues, ux-audit § 2b), Account (Salesforce / HubSpot), "AI suggestion" (ux-audit § 2b), "Added
 * automatically" (AUTO_ACCEPT_WORDS, decision 23), speakers / attendees / exhibitors (event marketing),
 * "Second reader" (the review screen's existing name for the verifier, VERDICT_LABELS) and the FR-SIG-8 reject
 * reasons (REJECT_REASON_LABELS). New keys live here so the words.ts relabel can run beside this work.
 */
const n = (v: number) => v.toLocaleString("en-GB");
const plural = (v: number, one: string, many: string) => `${n(v)} ${v === 1 ? one : many}`;

export const REVIEW_COUNT_WORDS = {
  pendingReview: "Pending review",
  /** One phrase per tab: the number and its unit. */
  units: {
    suggestions: (v: number) => plural(v, "account with AI suggestions", "accounts with AI suggestions"),
    auto: (v: number) => plural(v, "account with items added automatically", "accounts with items added automatically"),
    match: (v: number) => plural(v, "name to match", "names to match"),
    errors: (v: number) => plural(v, "unreadable page", "unreadable pages"),
    cameBack: (v: number) => plural(v, "blocked item came back", "blocked items came back"),
    events: (v: number) => plural(v, "speaker, attendee or exhibitor pending review", "speakers, attendees and exhibitors pending review"),
  },
  /** Under the AI suggestions tab's title: the accounts and the suggestions they hold. */
  suggestionsLine: (accounts: number, suggestions: number) =>
    `${plural(accounts, "account", "accounts")} with ${plural(suggestions, "AI suggestion", "AI suggestions")} pending review.`,
  /** What the sidebar badge counts, read after its number: "pending review: 1,422 accounts with AI suggestions, …". */
  badgeLabel: (parts: string[]) => `pending review${parts.length ? `: ${parts.join(", ")}` : ""}`,
  nothingPending: "Nothing pending review.",
  couldNotCount: "Could not count what is pending review. Try again.",
  couldNotCountShort: "Could not count",
  scopeNote: (country: string) => `Showing ${country}. Pages with no source, blocks with no country and events with no country are counted under All countries.`,
  tabs: { auto: "Added automatically" },
  auto: {
    intro: "Accounts where the Auto-accept job added facts, contact statuses, emails, role checks, account matches or MQLs that nobody has kept or undone yet. Open an account to keep or undo each item.",
    cols: { account: "Account", country: "Country", items: "Items", added: "Added", includes: "Includes", facts: "Facts", newest: "Newest", actions: "Actions" },
    /** Decision 30: the account row's expander ("3 facts ▾"). */
    factsButton: (v: number) => plural(v, "fact", "facts"),
    sort: "Accounts with the most items first",
    empty: "No accounts with items added automatically.",
    keepAllTitle: "Keep all?",
    keepAllBody: (account: string) => `Keeps everything added automatically on ${account}. A person's Keep is final: the items stay as facts and are never proposed for undo again.`,
    keepAllConfirm: "Keep all",
    cancel: "Cancel",
  },
  /** Match review after a decision. */
  match: {
    nextName: "Next name",
    doneLinked: "Linked.",
    doneCreated: "Account created.",
    doneDismissed: "Dismissed.",
    lastInCountry: "That was the last name in this country.",
    nextCountry: (country: string) => `Next country: ${country}`,
  },
  /** Account review after the last pending fact. */
  account: {
    nextAccount: "Next account",
    nextAccountNamed: (name: string) => `Next account: ${name}`,
    allDone: "Every suggestion on this account is reviewed.",
    backToQueue: "Back to the Review queue",
  },
  /** The second reader's verdict and reason on each suggestion row. */
  secondReader: {
    label: "Verification", // § 2b
    line: (verdict: string, reason: string | null, note: string | null) => `Verification: ${verdict}${reason ? ` — ${reason}` : ""}${note ? `. ${note}` : ""}`,
  },
} as const;
