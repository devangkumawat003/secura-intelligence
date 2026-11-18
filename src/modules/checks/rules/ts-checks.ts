import { dockWordsIn, futureIntentPhrases, KNOWN_DOCK_VENDORS, isUnknownDockVendor } from "@/modules/claims";
import { DOCK_PRODUCTS, isDockServiceCompany } from "@/shared/dock-models";
import type { DataCheckHit, DataCheckParams } from "./catalog";

/**
 * The data checks whose word list or rule lives only in TS (S-local-65). Pure: the job passes the rows it read.
 * Each uses the app's one definition: dock words = claims `dockWordsIn` (shared/dock-words + dock products),
 * future words = claims `futureIntentPhrases` (rule 9.3 / 9.13), dock makers = shared/dock-models + claims
 * `KNOWN_DOCK_VENDORS`, overdue = the radar's own due list (collectors `radarDueLists`, rule 9.16).
 */
export type FactRow = {
  id: string;
  claimType: string;
  stage: string | null;
  vendor: string | null;
  accountId: string | null;
  accountName: string | null;
  /** Quotes of the supporting proof rows. */
  quotes: string[];
};

const hit = (f: FactRow, detail: string | null): DataCheckHit => ({ kind: "fact", id: f.id, account_id: f.accountId, label: f.accountName, detail });

/** Dock facts whose supporting quotes name no dock word or dock product at all (a plain drone given as a dock). */
export function dockFactsWithoutDockWord(facts: readonly FactRow[]): DataCheckHit[] {
  return facts
    .filter((f) => f.claimType === "dock_deployment" && f.quotes.length > 0 && f.quotes.every((q) => dockWordsIn(q).length === 0))
    .map((f) => hit(f, f.vendor));
}

const fold = (s: string) => s.normalize("NFKC").trim().toLowerCase();

/** Dock makers: the makers of every dock product we know, plus the dock vendors we look for on pages. */
export const DOCK_MAKERS: readonly string[] = [
  ...new Set([...DOCK_PRODUCTS.filter((p) => p.kind === "dji_dock" || p.kind === "other_dock").map((p) => p.maker), ...KNOWN_DOCK_VENDORS]),
].filter((m) => !isDockServiceCompany(m));

/**
 * Dock facts whose maker is not a dock maker (a service company, a funder, a name we do not know). "Unknown" is a
 * person's choice (owner, 3 Nov 2026) and is not flagged. A maker matches on its first word ("DJI Dock 2" → DJI).
 */
export function dockFactsWithUnknownMaker(facts: readonly FactRow[], makers: readonly string[] = DOCK_MAKERS): DataCheckHit[] {
  const known = makers.map(fold);
  return facts
    .filter((f) => f.claimType === "dock_deployment")
    .filter((f) => {
      const v = fold(f.vendor ?? "");
      if (!v) return true;
      if (isUnknownDockVendor(v)) return false;
      if (isDockServiceCompany(v)) return true;
      return !known.some((m) => v === m || v.startsWith(`${m} `));
    })
    .map((f) => hit(f, f.vendor));
}

/** Dock facts and Deployed / Expanded facts whose every supporting quote has future words ("will", "plans to" …). */
export function factsProvenOnlyByFutureWords(facts: readonly FactRow[]): DataCheckHit[] {
  return facts
    .filter((f) => f.claimType === "dock_deployment" || f.stage === "deployed" || f.stage === "expanded")
    .filter((f) => f.quotes.length > 0 && f.quotes.every((q) => futureIntentPhrases(q).length > 0))
    .map((f) => hit(f, futureIntentPhrases(f.quotes[0] ?? "").join(", ") || null));
}

export type WatchRow = { id: string; name: string; accountId: string | null; lastRunAt: string | null; createdAt: string | null; cadenceDays: number };

/**
 * Account watches overdue: last run more than `overdueFactor` × the cadence they are held to ago, or never run
 * `neverRunDays` after they were made. `watches` come from the radar's due list (only due feeds can be overdue).
 */
export function overdueWatches(watches: readonly WatchRow[], now: Date, p: Pick<DataCheckParams, "overdueFactor" | "neverRunDays">): DataCheckHit[] {
  const day = 86_400_000;
  const t = now.getTime();
  return watches
    .filter((w) => w.accountId)
    .filter((w) => {
      if (w.lastRunAt) return t - new Date(w.lastRunAt).getTime() > p.overdueFactor * w.cadenceDays * day;
      return w.createdAt ? t - new Date(w.createdAt).getTime() > p.neverRunDays * day : true;
    })
    .map((w) => ({ kind: "feed", id: w.id, account_id: w.accountId, label: w.name, detail: w.lastRunAt ? w.lastRunAt.slice(0, 10) : null }));
}
