import { z } from "zod";

/**
 * The radar's schedule (owner decision 20, 12 Nov 2026): every account is searched on a set cadence that follows its
 * priority, so Europe is covered every two weeks and the accounts that matter every day. Params live in
 * `rule_version 'radar'`; these defaults are the owner's answers of 12 Nov 2026. Pure; table-tested.
 */
export const RADAR_BANDS = ["priority", "tier3", "other"] as const;
export type RadarBand = (typeof RADAR_BANDS)[number];

export const radarParamsSchema = z.object({
  /** Days between searches: Tier 1–2, leads and Verified DJI docks · Tier 3 · not scored. */
  cadenceDays: z.object({ priority: z.number().int().min(1), tier3: z.number().int().min(1), other: z.number().int().min(1) }),
  /** How many of an account's template searches run (in template order); null = all. */
  queryLimit: z.object({ priority: z.number().int().min(1).nullable(), tier3: z.number().int().min(1).nullable(), other: z.number().int().min(1).nullable() }),
  /** Country sources (news searches, official sites, newsroom feeds) and registers: days between runs. */
  countryCadenceDays: z.number().int().min(1),
  /** Polite pace: at least this many ms between Google News calls. */
  googleGapMs: z.number().int().min(200),
  /** Firecrawl calls per minute (stay under the plan's limit). */
  firecrawlPerMinute: z.number().int().min(1),
  /** Results read per Firecrawl web search on an account. */
  webResults: z.number().int().min(1).max(20),
  /** News items opened per search: only those published since the last run, newest first, at most this many. */
  newsItemsPerQuery: z.number().int().min(1).max(100).default(10),
  /** A feed's first run looks back this many days. */
  firstRunDays: z.number().int().min(1).max(3650).default(365),
  /**
   * Bands whose account watches search Google News. Owner decision 25 (17 Nov 2026): every band, so every account
   * is searched by name (priority daily, tier3 weekly, the rest every 14 days). Was priority only (12 Nov 2026).
   */
  newsWatchBands: z.array(z.enum(RADAR_BANDS)).default(["priority", "tier3", "other"]),
  /**
   * Trial follow-up (Dock Radar 2.0 port, 18 Nov 2026): an account whose Dock stage is Pilot is searched every
   * `cadenceDays` for `windowDays` from `afterMonths` after its newest Pilot fact's date (stated, else seen), when a
   * pilot has likely ended and news of the next step (tender, purchase, permanent use) appears. Rows without it use
   * these defaults.
   */
  trialFollowUp: z
    .object({ afterMonths: z.number().int().min(0).max(36), windowDays: z.number().int().min(1).max(365), cadenceDays: z.number().int().min(1) })
    .default({ afterMonths: 3, windowDays: 30, cadenceDays: 1 }),
  /**
   * Hours between runs of the worker's scheduled jobs (remediation plan Phase 2, S-local-66): `detect_changes` (stage-move
   * signals, History, notifications, stored priority; also runs as soon as the nightly `account_scoring` finishes),
   * `ai_text` (AI summary lines; each run makes at most `ai_budget.pagesPerJob` calls, so it runs several times a day),
   * `ai_quality` (the 70% acceptance and undo-rate auto-pause, FR-AIC-10, daily) and `ai_drift` (the live reader
   * prompt re-runs the test set, PRD 15.2, monthly: it costs a model call per gold page).
   */
  jobCadenceHours: z
    .object({
      detectChanges: z.number().min(1),
      aiText: z.number().min(1),
      aiQuality: z.number().min(1),
      aiDrift: z.number().min(1),
      /** S-local-98 (owner, 19 Nov 2026): the events radar, weekly. Its own default so older rows still parse. */
      eventsRadar: z.number().min(1).default(168),
    })
    .default({ detectChanges: 24, aiText: 6, aiQuality: 24, aiDrift: 720, eventsRadar: 168 }),
});
export type RadarParams = z.infer<typeof radarParamsSchema>;

export const DEFAULT_RADAR_PARAMS: RadarParams = {
  cadenceDays: { priority: 1, tier3: 7, other: 14 },
  queryLimit: { priority: null, tier3: 6, other: 3 },
  countryCadenceDays: 1,
  googleGapMs: 1500,
  firecrawlPerMinute: 12,
  webResults: 5,
  newsItemsPerQuery: 25,
  firstRunDays: 365,
  newsWatchBands: ["priority", "tier3", "other"],
  trialFollowUp: { afterMonths: 3, windowDays: 30, cadenceDays: 1 },
  jobCadenceHours: { detectChanges: 24, aiText: 6, aiQuality: 24, aiDrift: 720, eventsRadar: 168 },
};

/**
 * Is a scheduled job due (remediation plan Phase 2)? Due when its last success is at least `cadenceHours` old, or when
 * the job it follows (`afterMs`: the last success of e.g. `account_scoring`) finished after it. 0 = never ran.
 */
export function scheduledJobDue(lastMs: number, cadenceHours: number, nowMs: number, afterMs = 0): boolean {
  if (afterMs > lastMs) return true;
  return nowMs - lastMs >= cadenceHours * 3_600_000;
}

export function parseRadarParams(raw: unknown): RadarParams {
  const r = radarParamsSchema.safeParse(raw);
  return r.success ? r.data : DEFAULT_RADAR_PARAMS;
}

export type AccountStanding = { tier: number | null; djiDockVerified: boolean; lead: boolean };

/** Tier 1–2, a lead, or a Verified DJI dock → priority; Tier 3 → tier3; anything else (not scored) → other. */
export function radarBand(a: AccountStanding): RadarBand {
  if (a.lead || a.djiDockVerified || a.tier === 1 || a.tier === 2) return "priority";
  if (a.tier === 3) return "tier3";
  return "other";
}

/** Does an account watch in this band search Google News on the radar? */
export const newsWatchRuns = (band: RadarBand, p: RadarParams = DEFAULT_RADAR_PARAMS): boolean => p.newsWatchBands.includes(band);

export const watchCadenceDays = (band: RadarBand, p: RadarParams = DEFAULT_RADAR_PARAMS): number => p.cadenceDays[band];
export const watchQueryLimit = (band: RadarBand, p: RadarParams = DEFAULT_RADAR_PARAMS): number | null => p.queryLimit[band];

/** Due when never run, or when the cadence has passed since the last run, and not cooling down. */
export function isDue(input: { lastRunAt: string | null; cadenceDays: number; cooldownUntil: string | null }, now: Date): boolean {
  const t = now.getTime();
  if (input.cooldownUntil && new Date(input.cooldownUntil).getTime() > t) return false;
  if (!input.lastRunAt) return true;
  return new Date(input.lastRunAt).getTime() + input.cadenceDays * 86_400_000 <= t;
}

/** An account's Dock stage and the date of the fact it stands on (the newest fact at that stage: stated, else seen). */
export type DockStageInput = { dockStage: string | null; stageDate: string | null };

/** `date` + `months` calendar months (UTC), the day kept or clamped to the month's last day ("31 Jan" + 1 → "28 Feb"). */
function addMonths(date: Date, months: number): Date {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + months;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(date.getUTCDate(), last)));
}

/**
 * The trial follow-up window: [stage date + afterMonths, + windowDays) as ISO days, or null when the Dock stage is
 * not Pilot or the date is unknown. A Dock stage of Pilot already means no Verified higher stage is newer (the stage
 * only goes up, rule 9.3 v2), so no other check is needed.
 */
export function trialFollowUpWindow(a: DockStageInput, p: RadarParams = DEFAULT_RADAR_PARAMS): { from: string; until: string } | null {
  if (a.dockStage !== "pilot" || !a.stageDate) return null;
  const d = new Date(`${a.stageDate.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const from = addMonths(d, p.trialFollowUp.afterMonths);
  const until = new Date(from.getTime() + p.trialFollowUp.windowDays * 86_400_000);
  return { from: from.toISOString().slice(0, 10), until: until.toISOString().slice(0, 10) };
}

/** Is the account inside its trial follow-up window today? */
export function inTrialFollowUp(a: DockStageInput, now: Date, p: RadarParams = DEFAULT_RADAR_PARAMS): boolean {
  const w = trialFollowUpWindow(a, p);
  if (!w) return false;
  const today = now.toISOString().slice(0, 10);
  return w.from <= today && today < w.until;
}

const BAND_RANK: Record<RadarBand, number> = { priority: 0, tier3: 1, other: 2 };

/** Work order: priority accounts first, then the longest-waiting (never run first). */
export function dueOrder<T extends { band: RadarBand; lastRunAt: string | null }>(items: T[]): T[] {
  return [...items].sort((a, b) => BAND_RANK[a.band] - BAND_RANK[b.band] || (a.lastRunAt ?? "").localeCompare(b.lastRunAt ?? ""));
}

/**
 * Does upkeep switch this account watch on (remediation plan Phase 4 item 2, S-local-73)? Owner decision 20: every
 * account watch runs on the radar schedule. The research agent created its watches switched off, and upkeep never
 * switched a watch on. A person's switch-off is final (precedence ladder): upkeep enables a switched-off account watch
 * (news or web, with an account, not By hand) only when no person ever chose off for it, i.e. a person's latest
 * `enabled` change is not `false` and no person created it switched off. SQL twin: `enable_account_watches()`.
 */
export type WatchSwitchInput = {
  kind: string;
  accountId: string | null;
  enabled: boolean;
  schedule: string;
  /** A person created it switched off (Settings › Add source starts sources off). */
  createdOffByPerson: boolean;
  /** A person's `enabled` changes, any order. */
  personChanges: readonly { enabled: boolean; at: string }[];
};

export function upkeepMayEnable(w: WatchSwitchInput): boolean {
  if (w.enabled || !w.accountId || (w.kind !== "account_watch" && w.kind !== "site") || w.schedule === "manual") return false;
  const latest = [...w.personChanges].sort((a, b) => b.at.localeCompare(a.at))[0];
  if (latest) return latest.enabled;
  return !w.createdOffByPerson;
}
