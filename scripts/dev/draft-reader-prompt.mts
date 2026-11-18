// Dev: add prompts/reader/<file>.md as a draft reader prompt_version (same dev path as the chat eval), print its id.
// npx tsx --env-file=.env.local scripts/dev/draft-reader-prompt.mts v6
import fs from "node:fs";
import path from "node:path";
import { createAdminClient } from "@/shared/supabase/admin";

const file = process.argv[2] ?? "v6";
const db = createAdminClient();
const body = fs.readFileSync(path.join("src/modules/extraction/prompts/reader", `${file}.md`), "utf8");
const { data: existing } = await db.from("prompt_version").select("id, version").eq("step", "reader").eq("body", body).maybeSingle();
if (existing) {
  console.log(existing.id, `version ${existing.version} (exists)`);
} else {
  const { data: v, error } = await db.from("prompt_version").select("version").eq("step", "reader").order("version", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  // create_prompt_version needs a signed-in person (ai.switch); this dev path writes the draft row directly.
  const ins = await db.from("prompt_version").insert({ step: "reader", version: (v?.version ?? 0) + 1, body, status: "draft", note: `dev: draft from prompts/reader/${file}.md` }).select("id, version").single();
  if (ins.error) throw new Error(ins.error.message);
  console.log(ins.data.id, `version ${ins.data.version} (new draft)`);
}
