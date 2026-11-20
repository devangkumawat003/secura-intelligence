import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AI_RUN_STEPS } from "./provider";

// Parity: the app's step list must equal the latest CHECK on ai_run.step and prompt_version.step.
// A step missing here made Settings › AI crash on the first "chat" row (Researcher chat, S-local-17).
const dir = join(process.cwd(), "supabase/migrations");
function latestCheck(constraint: string): string[] {
  let found: string[] | null = null;
  for (const f of readdirSync(dir).sort()) {
    const sql = readFileSync(join(dir, f), "utf8");
    const re = new RegExp(`add constraint ${constraint} check \\(step in \\(([^)]*)\\)\\)`, "g");
    for (const m of sql.matchAll(re)) found = [...(m[1] ?? "").matchAll(/'([^']+)'/g)].map((x) => x[1] ?? "");
    // S-local-91 adds steps with a helper that keeps the old list: extend_check(..., '<constraint>', 'step', array['x', ...]).
    const ext = new RegExp(`extend_check\\([^;]*'${constraint}',\\s*'step',\\s*array\\[([^\\]]*)\\]`, "g");
    for (const m of sql.matchAll(ext)) {
      const add = [...(m[1] ?? "").matchAll(/'([^']+)'/g)].map((x) => x[1] ?? "");
      found = [...new Set([...(found ?? []), ...add])];
    }
  }
  if (!found) throw new Error(`no CHECK ${constraint} in migrations`);
  return found;
}

describe("AI_RUN_STEPS matches the database", () => {
  it.each(["ai_run_step_check", "prompt_version_step_check"])("%s", (c) => {
    expect([...AI_RUN_STEPS].sort()).toEqual(latestCheck(c).sort());
  });
});

// STEP_WORDS (server/queries.ts) reads AI_FEATURE_WORDS[step].label at module load: a step without words takes the
// whole app down (18 Nov 2026, `vision`). Every step needs its label and hint.
import { AI_FEATURE_WORDS } from "@/shared/ui/words";

describe("every AI step has its screen words", () => {
  it.each(AI_RUN_STEPS.map((s) => [s]))("%s has a label and a hint", (step) => {
    const words = (AI_FEATURE_WORDS as Record<string, { label?: string; hint?: string } | undefined>)[step];
    expect(words?.label, `add ${step} to AI_FEATURE_WORDS in src/shared/ui/words.ts`).toBeTruthy();
    expect(words?.hint).toBeTruthy();
  });
});
