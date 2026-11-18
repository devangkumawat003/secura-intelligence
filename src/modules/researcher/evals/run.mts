/**
 * The chat eval (owner decision 22): which tool the Researcher calls first for each case in chat-cases.json, with a
 * prompt version's text. Tools are given to the model without their execute, so nothing runs and nothing is saved.
 * Records the score on the version (`record_prompt_eval`); `set_prompt_live` then lets it go live.
 *
 *   npm run eval:chat                       the live chat prompt
 *   npm run eval:chat -- --prompt <id>      a draft version
 *   npm run eval:chat -- --file v2          create a draft from prompts/chat/v2.md, then score it
 *   add --gate to exit 1 on a fail
 */
import fs from "node:fs";
import path from "node:path";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { generateText, isStepCount, tool, type ToolSet } from "ai";
import { aiProviderConfig, livePrompt, modelFor } from "@/modules/extraction/server";
import { createAdminClient } from "@/shared/supabase/admin";
import { researcherTools } from "../server/tools";
import { scoreChat, type ChatCase, type ChatCaseResult } from "../rules/chat-eval";
import { skillsIndex } from "../rules/skill-file";

const args = process.argv.slice(2);
const arg = (n: string) => (args.includes(n) ? (args[args.indexOf(n) + 1] ?? null) : null);
const gate = args.includes("--gate");

const provider = aiProviderConfig();
if (!provider.config) throw new Error(provider.reason);
const db = createAdminClient();

let promptId = arg("--prompt");
const file = arg("--file");
if (file) {
  // Dev only, like scripts/dev/reseed-prompts.ts: in production a draft is made in Settings › AI › Prompts.
  if (process.env.NODE_ENV === "production") throw new Error("--file is dev only; draft the version in Settings › AI › Prompts.");
  const body = fs.readFileSync(path.join("src/modules/extraction/prompts/chat", `${file}.md`), "utf8");
  const { data: existing } = await db.from("prompt_version").select("id").eq("step", "chat").eq("body", body).maybeSingle();
  if (existing) promptId = existing.id;
  else {
    const { data: v, error } = await db.from("prompt_version").select("version").eq("step", "chat").order("version", { ascending: false }).limit(1).maybeSingle();
    if (error) throw new Error(error.message);
    // create_prompt_version needs a signed-in person (ai.switch); this dev path writes the draft row directly.
    const ins = await db.from("prompt_version").insert({ step: "chat", version: (v?.version ?? 0) + 1, body, status: "draft", note: `dev: draft from prompts/chat/${file}.md` }).select("id").single();
    if (ins.error) throw new Error(ins.error.message);
    promptId = ins.data.id;
  }
}
const candidate = promptId
  ? (await db.from("prompt_version").select("id, label, body, model").eq("id", promptId).single()).data
  : await livePrompt(db, "chat");
if (!candidate) throw new Error("Prompt version not found.");
const modelId = modelFor(provider.config, "chat", candidate.model);
if (!modelId) throw new Error("No model (AI_MODEL_AGENT).");

// The real tool definitions, without execute: the model chooses, nothing runs.
const real = researcherTools({ db, onTrace: () => undefined, spent: () => 0, perTurnUsd: 0 });
// Reading skills runs for real (read-only), so the eval sees the call the model makes after loading one.
const SKILL_READS = new Set(["list_skills", "load_skill"]);
const tools: ToolSet = Object.fromEntries(Object.entries(real).map(([name, t]) => [name, SKILL_READS.has(name) ? t : tool({ description: t.description, inputSchema: t.inputSchema })]));
const { data: skills } = await db.from("agent_skill").select("name, description").eq("status", "live");
const instructions = `${candidate.body}\n\n## Skills\n\n${skillsIndex(skills ?? [])}\n\n## Now\n\nToday is ${new Date().toISOString().slice(0, 10)}. The person is on the Dashboard.`;
const model = createOpenAICompatible({ name: "secura", baseURL: provider.config.baseUrl, apiKey: provider.config.apiKey ?? "local" }).chatModel(modelId);

const cases = (JSON.parse(fs.readFileSync(path.join("src/modules/researcher/evals/chat-cases.json"), "utf8")) as { cases: ChatCase[] }).cases;
console.log(`Chat eval: ${candidate.label ?? candidate.id} with ${modelId}, ${cases.length} cases`);
const results: ChatCaseResult[] = [];
for (const c of cases) {
  try {
    // Stops at the first call without execute (anything but reading a skill), or after three steps.
    const r = await generateText({ model, instructions, prompt: c.ask, tools, stopWhen: isStepCount(3) });
    const calls = r.steps.flatMap((st) => st.toolCalls.map((tc) => tc.toolName));
    const first = calls.find((n) => !SKILL_READS.has(n)) ?? "text";
    const ok = c.expect.includes(first);
    results.push({ id: c.id, first, ok });
    console.log(`${ok ? "ok  " : "MISS"} ${c.id}: ${first}`);
  } catch (err) {
    results.push({ id: c.id, first: "error", ok: false });
    console.log(`ERR  ${c.id}: ${err instanceof Error ? err.message.slice(0, 160) : String(err)}`);
  }
}
const score = scoreChat(cases, results);
console.log("\nScore:", score);
const rec = await db.rpc("record_prompt_eval", { p_id: candidate.id, p_score: score });
console.log(rec.error ? `could not record the score: ${rec.error.message}` : `Recorded on ${candidate.label ?? candidate.id}.`);
console.log(score.gatePassed ? "GATE: pass" : `GATE: fail — ${score.why.join("; ")}`);
if (gate && !score.gatePassed) process.exit(1);
process.exit(0);
