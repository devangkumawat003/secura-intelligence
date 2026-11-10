import type { AiStep } from "./provider";

export type AiActionResult = { ok: true; message: string } | { ok: false; message: string };

export type AiSwitchView = { scope: "all" | "step" | "source"; key: string; label: string; hint: string | null; enabled: boolean; changedBy: string | null; changedOn: string | null };

export type PromptVersionView = {
  id: string;
  step: AiStep;
  version: number;
  label: string;
  status: "draft" | "live" | "retired";
  model: string | null;
  body: string;
  evalScore: { precision: number; recall: number; quotesFound: number; overstated: number; cases: number } | null;
  /** Kundli versions: the automatic checks (P11a) and a person's review of a trial. */
  checks: { passed: boolean; why: string[]; trials: number } | null;
  reviewedBy: string | null;
  reviewedOn: string | null;
  evalOn: string | null;
  approvedBy: string | null;
  approvedOn: string | null;
  note: string | null;
  createdOn: string;
};

export type AiRunView = {
  id: string;
  step: AiStep;
  status: "running" | "succeeded" | "failed" | "skipped";
  model: string;
  promptLabel: string | null;
  page: { id: string; title: string; url: string } | null;
  accountName: string | null;
  trigger: "job" | "ui" | "eval";
  proposals: number;
  dropped: number;
  tokensIn: number | null;
  tokensOut: number | null;
  costUsd: number | null;
  error: string | null;
  startedAt: string;
};

export type AiSettingsView = {
  provider: { on: boolean; reason: string | null; baseUrl: string | null; models: Partial<Record<AiStep, string>> };
  switches: AiSwitchView[];
  budget: { perRunUsd: number; monthlyUsd: number; maxOpenProposals: number; pagesPerJob: number };
  usage: { monthUsd: number; openProposals: number; runsToday: number; acceptance30d: number | null };
  queue: number;
  prompts: PromptVersionView[];
  canSwitch: boolean;
  canGoLive: boolean;
};

export type AiRunsPage = {
  rows: AiRunView[];
  total: number;
  page: number;
  pageSize: number;
  step: AiStep | null;
  status: AiRunView["status"] | null;
};
