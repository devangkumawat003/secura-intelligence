"use server";

import { z } from "zod";
import type { ActionResult } from "@/shared/kit";
import { plainRpcError } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import { SKILL_MAX_CHARS, SKILL_NAME } from "../rules/skill-file";

/**
 * Settings › AI › Skills (owner decision 22, S-local-50): a person edits a skill (a new version), makes a version
 * live, keeps it as a draft or retires it. Same audited RPCs as the Researcher's approved save_skill.
 */
const saveSchema = z.object({
  name: z.string().trim().max(64).regex(SKILL_NAME, "Use lower-case words joined by hyphens."),
  description: z.string().trim().min(10, "Write one or two sentences.").max(1024),
  body: z.string().trim().min(20, "Write the instructions.").max(SKILL_MAX_CHARS),
  live: z.enum(["on", "off"]).optional(),
});

export async function saveSkillAction(fd: FormData): Promise<ActionResult> {
  const parsed = saveSchema.safeParse({ name: fd.get("name"), description: fd.get("description"), body: fd.get("body"), live: fd.get("live") ?? undefined });
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_agent_skill", { p_name: parsed.data.name, p_description: parsed.data.description, p_body_md: parsed.data.body, p_origin: "manual", p_live: parsed.data.live === "on", p_reason: "Edited in Settings › AI › Skills" });
  if (error) return { ok: false, error: plainRpcError(error, "Could not save the skill") };
  return { ok: true, message: parsed.data.live === "on" ? `${parsed.data.name} saved and live.` : `${parsed.data.name} saved as a draft.` };
}

const statusSchema = z.object({ id: z.uuid(), status: z.enum(["draft", "live", "retired"]) });

export async function setSkillStatusAction(fd: FormData): Promise<ActionResult> {
  const parsed = statusSchema.safeParse({ id: fd.get("id"), status: fd.get("status") });
  if (!parsed.success) return { ok: false, error: "Unknown skill or status." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_agent_skill_status", { p_id: parsed.data.id, p_status: parsed.data.status, p_reason: "Changed in Settings › AI › Skills" });
  if (error) return { ok: false, error: plainRpcError(error, "Could not save the skill") };
  return { ok: true, message: parsed.data.status === "live" ? "Live." : parsed.data.status === "retired" ? "Retired." : "Kept as a draft." };
}
