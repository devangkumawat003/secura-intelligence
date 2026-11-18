/**
 * Seeds the Researcher's skills (owner decision 22, S-local-50) from src/modules/researcher/skills/*.md through
 * `save_agent_skill` (service role → origin seed, audited as a job). A skill whose live text already matches is left
 * alone; a changed file becomes a new live version (the old one is retired). Skills a person or the Researcher saved
 * under another name are never touched.
 *
 *   npm run skills:seed [-- --dry]
 */
import fs from "node:fs";
import path from "node:path";
import { createAdminClient } from "@/shared/supabase/admin";
import { parseSkillFile } from "@/modules/researcher";

const dry = process.argv.includes("--dry");
const dir = path.join(process.cwd(), "src/modules/researcher/skills");
const db = createAdminClient();

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
  const parsed = parseSkillFile(fs.readFileSync(path.join(dir, file), "utf8"));
  if (!parsed.ok) {
    console.log(`skip     ${file}: ${parsed.reason}`);
    continue;
  }
  const { name, description, body } = parsed.skill;
  const { data: live } = await db.from("agent_skill").select("description, body_md, origin").eq("name", name).eq("status", "live").maybeSingle();
  if (live && live.body_md === body && live.description === description) {
    console.log(`same     ${name}`);
    continue;
  }
  if (live && live.origin !== "seed") {
    console.log(`kept     ${name} (a person's version is live; the file is not applied)`);
    continue;
  }
  console.log(`${dry ? "would " : ""}${live ? "update" : "add   "}   ${name}`);
  if (dry) continue;
  const { error } = await db.rpc("save_agent_skill", { p_name: name, p_description: description, p_body_md: body, p_origin: "seed", p_live: true, p_reason: `Seeded from src/modules/researcher/skills/${file}` });
  if (error) throw new Error(`${name}: ${error.message}`);
}
process.exit(0);
