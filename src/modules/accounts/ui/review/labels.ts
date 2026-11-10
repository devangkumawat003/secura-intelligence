/**
 * Words on the agency review screen (owner decision 10, docs/design.md §7).
 * Kept here, not in src/shared/ui/words.ts (owned by another stream); plain
 * English, no rule numbers, ids or table names.
 */
import type { ReviewQuestion } from "../../rules/answers";
import type { ResearchStatus } from "../../server/types";

export const REVIEW_LABELS = {
  title: "Review new answers",
  about: "Five questions about this agency. Check each new answer against its words on the page, then accept, fix or reject it.",
  reviewButton: (open: number) => (open > 0 ? `Review (${open})` : "Review"),
  backToAgency: "Back to the agency",
  notResearched: "Not researched yet",
  notResearchedHint: "No accepted fact yet. Review its answers or add a fact from a saved page.",
  knownNow: "Known now",
  nothingKnown: "Nothing accepted yet.",
  newAnswers: "New",
  nothingNew: "No new answers.",
  accept: "Accept",
  edit: "Edit",
  reject: "Reject",
  acceptAll: "Accept all agreed",
  acceptAllNone: "Nothing can be accepted in one go: every new answer has a flag, a conflict or something missing.",
  acceptAllTitle: "Accept all agreed answers?",
  acceptAllIntro: "These facts will be created, each with its words as proof. Answers with a flag or a conflict are left for you.",
  acceptAllConfirm: (n: number) => `Accept ${n}`,
  matchPersonFirst: "Match the person first",
  matchPersonLink: "Go to Match names",
  whoIsThis: "Who is this?",
  whoIsThisHelp: "The AI found a role on the page but no person record yet. Add them as a new contact at this account, or pick someone we already have. Then the fact is accepted.",
  addNewPerson: "Add as new person",
  chooseExistingPerson: "Choose someone we already have",
  personNameLabel: "Full name, as the page spells it",
  personNameHelp: "It must appear on the page.",
  addAndAccept: "Add and accept",
  searchPeople: "Search people",
  noPeopleFound: "No one found. Add them as a new person instead.",
  pickAndAccept: "Pick and accept",
  dateOnly: "This date has no fact to go with yet. Accept the fact first, or reject the date.",
  dateOtherPage: "The date is on a different page than the fact, so it is not added. Add it on the fact page.",
  words: "Words on the page",
  page: "Page",
  rejectTitle: "Reject this answer",
  rejectReason: "Why is it wrong?",
  rejectNote: "Note (optional)",
  rejectConfirm: "Reject",
  inEnglish: "In English:",
  editTitle: "Fix the answer",
  editIntro: "Change what was read wrong. Every value must still be in the words on the page.",
  // Dock vendor (owner, 3 Nov 2026): "Unknown" is the standard empty-value word in CRM picklists.
  vendorPlaceholder: "Select vendor",
  vendorHelp: "Vendors named on this page, or Unknown when the page doesn't say who makes the dock.",
  vendorMissing: "No vendor in these words. Edit to pick a vendor named on this page, or Unknown.",
  editConfirm: "Accept with changes",
  valueNotInWords: (field: string) => `“${field}” is not in the words on the page. Fix it or reject the answer.`,
  cancel: "Cancel",
  contradictions: "Where sources disagree",
  contradictionsAbout: "Accepted facts and new answers that say different things.",
  noContradictions: "Nothing disagrees.",
  gaps: "What is still missing",
  gapsAbout: "Questions no page answers yet.",
  noGaps: "Nothing obvious is missing.",
  impact: "Effect on the score",
  impactAbout: "The score from accepted facts, and what it would be if you accept the new answers.",
  impactNoProfile: "Set the agency type to see the effect on the score.",
  impactSame: (tier: string, before: number, after: number) =>
    before === after ? `Stays ${tier} (${before}/15).` : `Stays ${tier} (${before}/15 → ${after}/15).`,
  impactChange: (before: string, after: string) => `${before} → ${after} if you accept these.`,
  research: "Research",
  markResearched: "Mark researched",
  markResearching: "Mark being researched",
  newFact: "new answer",
  fromNewAnswer: "a new answer",
  doneAccepted: (what: string) => `Accepted: ${what}`,
  doneRejected: (what: string) => `Rejected: ${what}`,
  doneAcceptedAll: (n: number) => `Accepted ${n} answer${n === 1 ? "" : "s"}.`,
  doneResearched: "Marked as researched.",
  doneResearching: "Marked as being researched.",
} as const;

export const QUESTION_LABELS: Record<ReviewQuestion, { label: string; hint: string }> = {
  dock: { label: "Docks", hint: "Does the agency run drone docks? Which maker (DJI?), model, how many, where." },
  stage: { label: "Stage", hint: "How far the agency is with drones as first responders." },
  money: { label: "Money", hint: "Tenders and grants for drones." },
  people: { label: "Who leads", hint: "People with a proven role in the drone program." },
  date: { label: "When", hint: "Dates a page states in its own words." },
};

export const RESEARCH_STATUS_LABELS: Record<ResearchStatus, { label: string; hint: string }> = {
  not_researched: { label: "Not researched yet", hint: "Nobody has checked this agency's pages yet." },
  researching: { label: "Being researched", hint: "Someone is reading this agency's pages." },
  researched: { label: "Researched", hint: "The five questions have been checked." },
};

export const ORIGIN_LABELS = {
  ai: "From AI",
  import: "Imported",
  manual: "Added by a person",
} as const;

export const VERDICT_LABELS = {
  ok: { label: "Second reader agrees", color: "positive" },
  wrong: { label: "Wrong", color: "negative" },
  not_supported: { label: "Not supported", color: "negative" },
  missed: { label: "Found by the second reader", color: "information" },
} as const;

/** Rejection reasons (closed list), in plain words. */
export const REJECT_REASON_LABELS = {
  wrong_entity: "About another agency or person",
  not_in_text: "Not in the words on the page",
  overstated: "Says more than the page does",
  outdated: "Out of date",
  irrelevant: "Not relevant",
  duplicate: "Already known",
} as const;

export const FIELD_LABELS: Record<string, string> = {
  vendor: "Maker",
  model: "Model",
  count: "How many",
  site: "Where",
  stage: "Stage",
  "tender.title": "Tender",
  "tender.reference": "Tender reference",
  "tender.deadline": "Tender deadline",
  "tender.portal": "Tender portal",
  "tender.estimatedValue": "Tender value",
  "grant.programme": "Grant",
  "grant.amount": "Grant amount",
  role: "Role",
  proofType: "How the page shows it",
  championRole: "Part in the program",
  date: "Date",
};

export const GAP_LABELS = {
  noStatedDate: "No stated start date on any page",
  oneSource: "Only one source",
  noDockMaker: "No dock maker named",
  noPerson: "No person proven",
  mayFill: (n: number) => `${n} new answer${n === 1 ? "" : "s"} may fill this.`,
} as const;
