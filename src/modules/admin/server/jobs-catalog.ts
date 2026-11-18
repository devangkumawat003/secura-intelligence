import "server-only";
import type { JobCardKey } from "@/shared/ui/words-v8-jobs";

/**
 * Settings › Jobs (V8 board V8_Jobs): the fixed list of cards, one per worker, radar lane and AI step, grouped by
 * stage. Each card says where its runs are recorded (`job_run` by job name, `job_run` of feeds of a kind, or
 * `ai_run` by step) and which existing switch turns it on and off (`job_switch` or `ai_switch`). The Auto-accept
 * card (owner decision 23, S-local-51) reads `job_run` job `auto_accept`; its master switch is on the card, the
 * per-kind switches are in Settings › AI features.
 */
export type JobStage = "collect" | "read" | "accept" | "index" | "request";

/** Feed runs are `job_run` rows with a `feed_id`; a lane is a set of feed kinds (as the radar's `laneOf`). */
export type FeedLane = { kinds: string[]; perAccount: boolean };

export type JobSource = { kind: "job"; job: string } | { kind: "feeds"; lane: FeedLane } | { kind: "ai"; steps: string[] };

export type JobSwitchRef = { table: "job_switch" | "ai_switch"; key: string };

export type JobDef = {
  key: JobCardKey;
  stage: JobStage;
  source: JobSource;
  /** The switches that stop it. Empty when the job has no switch of its own. */
  switches: JobSwitchRef[];
  /** Also stopped by a master switch: `feeds` (all research sources) or the all-AI switch. */
  master: "feeds" | "ai" | null;
};

const job = (k: string): JobSwitchRef => ({ table: "job_switch", key: k });
const ai = (k: string): JobSwitchRef => ({ table: "ai_switch", key: k });

export const JOBS: JobDef[] = [
  // Collect: the radar lanes (owner decision 20) and the CRM sync (owner decision 8).
  { key: "news", stage: "collect", source: { kind: "feeds", lane: { kinds: ["account_watch"], perAccount: true } }, switches: [job("feed_news")], master: "feeds" },
  // Site feeds are lane `agency_site`: feed_run_begin checks `feed_agency_site`; Firecrawl has its own switch.
  { key: "web", stage: "collect", source: { kind: "feeds", lane: { kinds: ["site"], perAccount: true } }, switches: [job("feed_agency_site"), job("firecrawl")], master: "feeds" },
  { key: "country", stage: "collect", source: { kind: "feeds", lane: { kinds: ["topic", "feed_url"], perAccount: false } }, switches: [job("feed_news")], master: "feeds" },
  { key: "registers", stage: "collect", source: { kind: "feeds", lane: { kinds: ["register"], perAccount: false } }, switches: [job("feed_register")], master: "feeds" },
  { key: "upkeep", stage: "collect", source: { kind: "job", job: "radar_upkeep" }, switches: [], master: null },
  { key: "crm", stage: "collect", source: { kind: "job", job: "crm_sync_argus" }, switches: [job("crm_sync_argus")], master: null },
  // Read: the AI steps that read every new page. The radar's reading lane is job `ai_extract` (its own switch).
  { key: "reader", stage: "read", source: { kind: "ai", steps: ["reader"] }, switches: [ai("reader"), job("ai_extract")], master: "ai" },
  { key: "verifier", stage: "read", source: { kind: "ai", steps: ["verifier"] }, switches: [ai("verifier")], master: "ai" },
  { key: "translate", stage: "read", source: { kind: "ai", steps: ["translate"] }, switches: [ai("translate")], master: "ai" },
  // Accept: the Auto-accept job (owner decision 23) and the change detector that follows accepted facts.
  { key: "autoAccept", stage: "accept", source: { kind: "job", job: "auto_accept" }, switches: [job("auto_accept")], master: null },
  { key: "detect", stage: "accept", source: { kind: "job", job: "detect_changes" }, switches: [job("detect_changes")], master: null },
  // The quality loop: the radar's checks lane and the AI quality jobs (P11a, owner decision 23).
  { key: "checks", stage: "accept", source: { kind: "job", job: "data_checks" }, switches: [job("data_checks")], master: null },
  { key: "aiQuality", stage: "accept", source: { kind: "job", job: "ai_quality" }, switches: [job("ai_quality")], master: null },
  { key: "aiDrift", stage: "accept", source: { kind: "job", job: "ai_drift" }, switches: [job("ai_drift")], master: null },
  // Index and write: derived data only.
  { key: "aiText", stage: "index", source: { kind: "job", job: "ai_text" }, switches: [job("ai_text")], master: "ai" },
  { key: "searchIndex", stage: "index", source: { kind: "job", job: "search_index" }, switches: [job("search_index")], master: null },
  // The radar's scoring lane (rule 9.7 v2); job_begin has no switch row for it.
  { key: "scoring", stage: "index", source: { kind: "job", job: "account_scoring" }, switches: [], master: null },
  { key: "readModel", stage: "index", source: { kind: "job", job: "read_model" }, switches: [job("read_model")], master: null },
  // On request: runs only when a person asks.
  { key: "research", stage: "request", source: { kind: "ai", steps: ["research", "kundli"] }, switches: [ai("research"), ai("kundli")], master: "ai" },
  { key: "discovery", stage: "request", source: { kind: "ai", steps: ["discovery"] }, switches: [ai("discovery")], master: "ai" },
  { key: "chat", stage: "request", source: { kind: "ai", steps: ["chat"] }, switches: [ai("chat")], master: "ai" },
];

export const JOB_STAGES: JobStage[] = ["collect", "read", "accept", "index", "request"];

/** Which card a feed run belongs to, from its feed (manual one-off research feeds belong to none). */
export function cardForFeed(feed: { kind: string; account_id: string | null; schedule: string }): JobCardKey | null {
  if (feed.schedule === "manual") return null;
  for (const d of JOBS) {
    if (d.source.kind !== "feeds") continue;
    const { kinds, perAccount } = d.source.lane;
    if (kinds.includes(feed.kind) && (perAccount ? feed.account_id !== null : feed.account_id === null)) return d.key;
  }
  return null;
}
