import type { FeedKind, FeedLane, FeedSwitch, StopReason, TriageStatus, WordSort } from "../rules/vocab";

export type FeedListRow = {
  id: string;
  kind: FeedKind;
  lane: FeedLane;
  name: string;
  accountId: string | null;
  accountName: string | null;
  language: string | null;
  country: string | null;
  cadenceDays: number;
  budgetRun: number;
  budgetMonth: number;
  enabled: boolean;
  lastRunOn: string | null;
  pagesWeek: number;
  pagesMonth: number;
  pagesTotal: number;
  pagesWithFacts: number;
  pagesUnreadable: number;
  pagesNoise: number;
  costMonthUsd: number;
  lastRunStatus: "running" | "succeeded" | "failed" | "skipped" | null;
  lastRunError: string | null;
  lastStopReason: StopReason | null;
  coolingUntil: string | null;
  strikes: number;
  yieldFlag: boolean;
};

export type SwitchView = { job: FeedSwitch; label: string; enabled: boolean; note: string | null; changedBy: string | null; changedOn: string | null };

export type FeedsPageView = {
  switches: SwitchView[];
  feeds: FeedListRow[];
  watches: { total: number; enabled: number };
  coverage: { agencies: number; watched: number; noPage6Months: number; neverSeen: number; sample: { id: string; name: string; lastPageOn: string | null; tier: number | null }[] };
  hidden: { total: number };
  canManage: boolean;
  newsOff: boolean;
};

export type FeedRunRow = { id: string; startedOn: string; status: "running" | "succeeded" | "failed" | "skipped"; found: number | null; saved: number | null; error: string | null; stopReason: StopReason | null; costUsd: number | null };

export type FeedHitRow = { itemId: string; title: string; url: string; foundOn: string; wordSort: WordSort | null; judgeScore: number | null; judgeReason: string | null; readable: boolean; status: TriageStatus; hasFacts: boolean };

export type FeedDetailView = {
  feed: FeedListRow;
  queries: { id: string; query: string; language: string | null; country: string | null; origin: "template" | "manual"; locked: boolean }[];
  runs: FeedRunRow[];
  hits: FeedHitRow[];
  missed: { url: string; title: string }[];
  canManage: boolean;
};

export type AccountWatchView = {
  accountId: string;
  feed: { id: string; enabled: boolean; cadenceDays: number; lastRunOn: string | null; lastRunStatus: string | null; pagesTotal: number; /** Pages the alerts' own runs found (not pages Research filed here). */ pagesFromAlerts: number; lastRunError: string | null } | null;
  queries: { id: string; query: string; origin: "template" | "manual"; locked: boolean }[];
  suggested: string[];
  canManage: boolean;
  newsOff: boolean;
};

export type CollectorActionResult = { ok: true; message: string } | { ok: false; message: string };
