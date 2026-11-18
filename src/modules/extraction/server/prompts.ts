import "server-only";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { Db } from "./db";
import type { AnyAiStep } from "./provider";

/**
 * Prompts are versioned rows (prompt_version); one is live per step. The
 * repo file `prompts/<step>/v1.md` seeds a step's first version the first
 * time it is needed (live at once: nothing to beat). Later versions are
 * drafted in Settings and go live only through the eval gate (FR-AIC-8).
 */
const PROMPTS_DIR = path.join(process.cwd(), "src", "modules", "extraction", "prompts");

export function promptFile(step: AnyAiStep, version = 1): string | null {
  const file = path.join(PROMPTS_DIR, step, `v${version}.md`);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
}

const row = z.object({ id: z.uuid(), step: z.string(), version: z.number().int(), label: z.string(), body: z.string(), model: z.string().nullable() });
export type LivePrompt = z.infer<typeof row>;

export async function livePrompt(db: Db, step: AnyAiStep): Promise<LivePrompt> {
  const { data, error } = await db.from("prompt_version").select("id, step, version, label, body, model").eq("step", step).eq("status", "live").maybeSingle();
  if (error) throw new Error(`Could not load the ${step} prompt: ${error.message}`);
  if (data) return row.parse(data);
  const body = promptFile(step);
  if (!body) throw new Error(`No ${step} prompt: neither a live version nor prompts/${step}/v1.md.`);
  const seeded = await db.rpc("seed_prompt_version", { p_step: step, p_body: body });
  if (seeded.error) throw new Error(`Could not seed the ${step} prompt: ${seeded.error.message}`);
  const again = await db.from("prompt_version").select("id, step, version, label, body, model").eq("step", step).eq("status", "live").single();
  if (again.error) throw new Error(`Could not load the ${step} prompt: ${again.error.message}`);
  return row.parse(again.data);
}
