import "server-only";
import { serverEnv } from "@/shared/server-env";
import { CRM_SYSTEMS, CRM_SYSTEM_WORDS, type CrmSystem } from "../rules/vocab";
import { argusSource, fixtureSource, type CrmSource } from "./argus-client";
import { flytforceSource } from "./flytforce-client";

/** Where a CRM's data comes from. A fixture file wins when set (dev only; production never sets one). */
export type CrmSyncMode = "api" | "fixture" | "off";

export type CrmSystemConfig = {
  system: CrmSystem;
  label: string;
  mode: CrmSyncMode;
  source: CrmSource | null;
};

function envFor(system: CrmSystem): { url?: string; key?: string; fixture?: string } {
  switch (system) {
    case "argus":
      return { url: serverEnv.ARGUS_API_URL, key: serverEnv.ARGUS_API_KEY, fixture: serverEnv.ARGUS_FIXTURE_FILE };
    case "flytforce":
      return { url: serverEnv.FLYTFORCE_MCP_URL, key: serverEnv.FLYTFORCE_API_KEY, fixture: serverEnv.FLYTFORCE_FIXTURE_FILE };
  }
}

export function crmSystemConfig(system: CrmSystem): CrmSystemConfig {
  const env = envFor(system);
  const label = CRM_SYSTEM_WORDS[system];
  if (env.fixture) return { system, label, mode: "fixture", source: fixtureSource(env.fixture) };
  if (env.url && env.key) {
    return { system, label, mode: "api", source: system === "argus" ? argusSource(env.url, env.key) : flytforceSource(env.url, env.key) };
  }
  return { system, label, mode: "off", source: null };
}

export function listCrmSystems(): CrmSystemConfig[] {
  return CRM_SYSTEMS.map(crmSystemConfig);
}

export const isCrmSystem = (v: unknown): v is CrmSystem => typeof v === "string" && (CRM_SYSTEMS as readonly string[]).includes(v);
