// Plain types shared by the pages queries, actions and client views (no runtime deps).

export const PAGE_TIERS = ["primary", "strong", "weak"] as const;
export type PageTier = (typeof PAGE_TIERS)[number];

export const MENTION_KINDS = ["account", "person", "event"] as const;
export type MentionKind = (typeof MENTION_KINDS)[number];

export const MENTION_RESOLUTIONS = ["proposed", "auto_linked", "review", "linked", "created", "dismissed"] as const;
export type MentionResolution = (typeof MENTION_RESOLUTIONS)[number];

export const PAGE_DERIVATIONS = ["copy", "translation", "summary"] as const;
export type PageDerivation = (typeof PAGE_DERIVATIONS)[number];

/** A saved page reference (link target). */
export type PageRef = { id: string; title: string; url: string; publisher: string | null; derivation: PageDerivation | null };

/** What a feed knows about a collected page (S-10); null for a page a person added. */
export type PageCollectedInfo = {
  feedId: string;
  feedName: string;
  accountHint: { id: string; name: string } | null;
  wordSort: "relevant" | "maybe" | "noise" | null;
  judgeScore: number | null;
  judgeReason: string | null;
  readable: boolean;
  readableNote: string | null;
};

export type UnreadPageRow = {
  id: string;
  title: string;
  url: string;
  publisher: string | null;
  publishDate: string | null;
  tier: PageTier | null;
  fetchedAt: string;
  language: string | null;
  collected: PageCollectedInfo | null;
};

export type HiddenPageRow = UnreadPageRow & { status: "to_read" | "added" | "watching" | "dismissed"; decidedAt: string | null };

export type UnreadPagesResult = { rows: UnreadPageRow[]; total: number; page: number; pageSize: number };

/** A row on Saved pages: an unread row plus how much has been marked on it. */
export type SavedPageRow = UnreadPageRow & {
  isPrimaryPublisher: boolean;
  derivation: PageDerivation | null;
  mentionCount: number;
  evidenceCount: number;
};

export type SavedPagesResult = { rows: SavedPageRow[]; total: number; page: number; pageSize: number; q: string };

export type SavedPage = {
  id: string;
  url: string;
  title: string;
  publisher: string | null;
  publishDate: string | null;
  language: string | null;
  tier: PageTier;
  isPrimaryPublisher: boolean;
  fetchedAt: string;
  contentHash: string;
  snapshotPath: string | null;
  origin: PageRef | null;
  derivation: PageDerivation | null;
  supersedes: PageRef | null;
  supersededBy: PageRef | null;
  /** Pages that copy, translate or summarise this one (it is their root). */
  copies: PageRef[];
  /** Not a web page (S-local-11): where the text came from and who wrote a team note. */
  capture: { kind: "pasted_text" | "file" | "team_note" | "crm_call" | "crm_note"; from: string | null; writtenBy: string | null } | null;
};

export type SnapshotResult =
  | { status: "ok"; text: string; hashMatches: boolean }
  | { status: "missing"; message: string };

export type MentionView = {
  id: string;
  kind: MentionKind;
  rawText: string;
  prefix: string | null;
  suffix: string | null;
  resolution: MentionResolution;
  matchScore: number | null;
  context: Record<string, string>;
  createdAt: string;
  resolved: { id: string; label: string; href: string | null } | null;
  /** Location in the snapshot text (checkQuote), or null when not found. */
  range: { start: number; end: number } | null;
};

export type SavePageResult =
  | { ok: true; itemId: string; created: boolean; message: string }
  | { ok: false; message: string; fieldErrors?: Partial<Record<"url" | "publisher" | "text" | "capturedFrom", string>> };

export type AddMentionResult =
  | {
      ok: true;
      mentionId: string;
      resolution: MentionResolution;
      score: number;
      /** The record it was matched to automatically, when it was. */
      matchedName: string | null;
      message: string;
    }
  | { ok: false; message: string };

export type SetOriginResult = { ok: true; message: string } | { ok: false; message: string };

export type PageSearchHit = { id: string; title: string; url: string; publisher: string | null; originItemId: string | null; fetchedAt: string };
export type PageSearchResult = { ok: true; hits: PageSearchHit[] } | { ok: false; message: string };
