/** Closed lists for feeds (S-10). Must match the DB CHECK lists exactly. */
export const FEED_KINDS = ["account_watch", "topic", "register", "site", "feed_url"] as const;
export type FeedKind = (typeof FEED_KINDS)[number];

export const FEED_LANES = ["register", "news", "agency_site"] as const;
export type FeedLane = (typeof FEED_LANES)[number];

export const WORD_SORTS = ["relevant", "maybe", "noise"] as const;
export type WordSort = (typeof WORD_SORTS)[number];

export const TRIAGE_STATUSES = ["to_read", "added", "watching", "dismissed"] as const;
export type TriageStatus = (typeof TRIAGE_STATUSES)[number];

export const STOP_REASONS = ["budget", "searches_cap", "pages_cap", "tokens_cap", "cooldown", "switch_off", "lock_taken", "error", "done"] as const;
export type StopReason = (typeof STOP_REASONS)[number];

/** The job switches a feed run checks, in order: all feeds, then its lane. */
export const FEED_SWITCHES = ["feeds", "feed_register", "feed_news", "feed_agency_site"] as const;
export type FeedSwitch = (typeof FEED_SWITCHES)[number];
export const laneSwitch = (lane: FeedLane): FeedSwitch => `feed_${lane}` as FeedSwitch;

/** Registers a `register` feed can ask (source_url). */
export const REGISTERS = ["ted"] as const;
export type Register = (typeof REGISTERS)[number];

/** Cadence by tier (days): Tier 1/2 and "could become a lead" every 3 days, Tier 3 every 14, unknown 7. */
export const WATCH_CADENCE_DAYS = { tier12: 3, tier3: 14, unknown: 7 } as const;
export const WATCH_BUDGET = { run: 10, month: 150 } as const;
export const REGISTER_BUDGET = { run: 50, month: 1000 } as const;
