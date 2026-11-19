/**
 * `eval-verifier.mts --set`: the second reader on its frozen test set (evals/verifier/cases.json), in memory.
 * Each page gets its test-set rows at once, with the agencies' identity as stored in the set, exactly as
 * `server/verifier.ts` builds the message (`verifierUserMessage`). Scores: evals/verifier-score.ts.
 * Writes the per-version verdicts and a report to evals/verifier/; with --record the score on the prompt_version row.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { jobDb } from "@/modules/collectors/server/db";
import { VERIFIER_JSON_SCHEMA, VERIFIER_JSON_SCHEMA_V2, verifierOutputSchema, verifierUserMessage, verifierVerdictsV2Schema, type AgencyIdentity, type VerifierProposal } from "@/modules/extraction";
import { aiProviderConfig, chatJson, modelFor } from "@/modules/extraction/server";
import { parseStoredVerifierScore, scoreVerifier, verifierGate, VERIFIER_GATE_TOLERANCE, type VerifierEvalScore, type VerifierVerdict } from "@/modules/extraction/evals/verifier-score";

const ROOT = process.cwd();
const SET = path.join(ROOT, "src/modules/extraction/evals/verifier");
const PROMPTS = path.join(ROOT, "src/modules/extraction/prompts/verifier");

const rowSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  question: z.string(),
  field: z.string(),
  value: z.string(),
  words: z.string(),
  person: z.string().nullable(),
  label: z.enum(["rejected", "accepted"]),
  why: z.string(),
  kind: z.string().nullable(),
  liveVerdict: z.string().nullable(),
});
const agencySchema = z.object({ accountId: z.string(), name: z.string(), nativeName: z.string().nullable(), aliases: z.array(z.string()), country: z.string().nullable(), region: z.string().nullable(), agencyType: z.string().nullable(), partOf: z.string().nullable() });
const setSchema = z.object({ version: z.number(), note: z.string().optional(), pages: z.array(z.object({ id: z.string(), url: z.string(), file: z.string(), agencies: z.array(agencySchema), rows: z.array(rowSchema) })) });
type SetPage = z.infer<typeof setSchema>["pages"][number];
type Verdict = { verdict: VerifierVerdict; reason: string | null; note: string };
type Version = { key: string; version: number; body: string; promptId: string | null };

export async function runVerifierSet(args: string[]) {
  const flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const set = setSchema.parse(JSON.parse(fs.readFileSync(flag("--set-file") ?? path.join(SET, "cases.json"), "utf8")));
  const concurrency = Math.max(1, Number(flag("--concurrency") ?? 3) || 1);
  const tag = flag("--tag");
  const db = jobDb();

  const versions: Version[] = [];
  for (const v of (flag("--versions") ?? "").split(",").filter(Boolean)) {
    const n = Number(v.replace(/^v/, ""));
    versions.push({ key: `v${n}`, version: n, body: fs.readFileSync(path.join(PROMPTS, `v${n}.md`), "utf8"), promptId: null });
  }
  const promptId = flag("--prompt");
  if (promptId) {
    const { data, error } = await db.from("prompt_version").select("id, version, body").eq("id", promptId).eq("step", "verifier").maybeSingle();
    if (error || !data) throw new Error(`verifier prompt ${promptId} not found${error ? `: ${error.message}` : ""}`);
    versions.push({ key: `v${data.version}`, version: data.version, body: data.body, promptId: data.id });
  }
  const reused = new Map<string, Map<string, Verdict>>();
  const reuseFile = flag("--reuse");
  if (reuseFile) {
    const old = JSON.parse(fs.readFileSync(reuseFile, "utf8")) as { setVersion: number; verdicts: Record<string, Record<string, Verdict>> };
    if (old.setVersion !== set.version) throw new Error(`--reuse is from test set ${old.setVersion}, this is ${set.version}`);
    for (const [k, m] of Object.entries(old.verdicts)) if (!versions.some((v) => v.key === k)) reused.set(k, new Map(Object.entries(m)));
  }
  if (!versions.length && !reused.size) throw new Error("Give --versions 1,2 and/or --prompt <id> (or --reuse).");

  const provider = aiProviderConfig();
  if (!provider.config) throw new Error(`AI is not configured: ${provider.reason}`);
  const model = modelFor(provider.config, "verifier", null);
  if (!model) throw new Error("No verifier model is set (AI_MODEL_VERIFIER).");

  const rowsTotal = set.pages.reduce((n, p) => n + p.rows.length, 0);
  console.log(`Test set ${set.version}: ${set.pages.length} pages, ${rowsTotal} rows; calling ${versions.map((v) => v.key).join(", ") || "nothing"}${reused.size ? `; reusing ${[...reused.keys()].join(", ")}` : ""}; model ${model}`);

  const verdicts = new Map<string, Map<string, Verdict>>(versions.map((v) => [v.key, new Map()]));
  const failures: string[] = [];
  const missedCount: Record<string, number> = {};
  const call = async (v: Version, page: SetPage, text: string) => {
    const list: VerifierProposal[] = page.rows.map((r) => ({ id: r.id, agency: page.agencies.find((a) => a.accountId === r.accountId)?.name ?? "", question: r.question, field: r.field, value: r.value, words: r.words, person: r.person }));
    const agencies: AgencyIdentity[] = page.agencies.map((a) => ({ name: a.name, nativeName: a.nativeName, aliases: a.aliases, country: a.country, region: a.region, agencyType: a.agencyType, partOf: a.partOf }));
    const v2 = v.version >= 2;
    const user = verifierUserMessage({ url: page.url, text }, list, { version: v.version, agencies });
    for (let attempt = 1; ; attempt++) {
      try {
        const out = await chatJson(provider.config!, { model: model!, system: v.body, user, schemaName: "verifier_output", schema: v2 ? VERIFIER_JSON_SCHEMA_V2 : VERIFIER_JSON_SCHEMA, maxTokens: 6000 }, (raw) => {
          const m = verifierOutputSchema.shape.missed.parse((raw as { missed?: unknown } | null)?.missed);
          if (!v2) return { verdicts: verifierOutputSchema.parse(raw).verdicts.map((x) => ({ ...x, reason: null as string | null })), missed: m };
          return { verdicts: verifierVerdictsV2Schema.parse((raw as { verdicts?: unknown } | null)?.verdicts), missed: m };
        });
        missedCount[v.key] = (missedCount[v.key] ?? 0) + out.json.missed.length;
        const m = verdicts.get(v.key)!; // safe: one map per called version
        for (const r of page.rows) {
          const x = out.json.verdicts.find((y) => y.id === r.id);
          m.set(r.id, x ? { verdict: x.verdict, reason: x.reason, note: x.note } : { verdict: "none", reason: null, note: "" });
        }
        return;
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (attempt >= 3) {
          failures.push(`${v.key} ${page.id}: ${msg}`);
          return;
        }
        await new Promise((r) => setTimeout(r, 10_000 * attempt));
      }
    }
  };

  const started = Date.now();
  let next = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let i = next++; i < set.pages.length; i = next++) {
        const page = set.pages[i]!; // safe: i < length
        const text = fs.readFileSync(path.join(SET, page.file), "utf8");
        await Promise.all(versions.map((v) => call(v, page, text)));
        done++;
        if (done % 10 === 0 || done === set.pages.length) console.log(`${done}/${set.pages.length} pages · ${Math.round((Date.now() - started) / 1000)} s`);
      }
    }),
  );
  if (failures.length) console.log(`Failures:\n${failures.join("\n")}`);

  // ---- scores
  const all = new Map([...reused, ...verdicts]);
  const rows = set.pages.flatMap((p) => p.rows.map((r) => ({ ...r, url: p.url, country: p.agencies.find((a) => a.accountId === r.accountId)?.country ?? "XX" })));
  const scores = new Map<string, VerifierEvalScore>();
  for (const [k, m] of all) scores.set(k, scoreVerifier(rows.map((r) => ({ question: r.question, label: r.label, verdict: m.get(r.id)?.verdict ?? "none" })), { setVersion: set.version }));
  const keys = [...all.keys()].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  const pct = (a: number, b: number) => (b ? `${((100 * a) / b).toFixed(1)}%` : "–");
  const questions = [...new Set(rows.map((r) => r.question))].sort();
  const header = `| Question | Rejected | ${keys.map((k) => `Flagged by ${k}`).join(" | ")} | Accepted | ${keys.map((k) => `Flagged by ${k}`).join(" | ")} |`;
  const sep = `| --- | ---: | ${keys.map(() => "---:").join(" | ")} | ---: | ${keys.map(() => "---:").join(" | ")} |`;
  const line = (label: string, get: (s: VerifierEvalScore) => { rejected: number; flaggedRejected: number; accepted: number; flaggedAccepted: number }) => {
    const first = get(scores.get(keys[0]!)!); // safe: at least one version
    return `| ${label} | ${first.rejected} | ${keys.map((k) => { const c = get(scores.get(k)!); return pct(c.flaggedRejected, c.rejected); }).join(" | ")} | ${first.accepted} | ${keys.map((k) => { const c = get(scores.get(k)!); return pct(c.flaggedAccepted, c.accepted); }).join(" | ")} |`; // safe: every key scored
  };
  const day = new Date().toISOString().slice(0, 10) + (tag ? `-${tag}` : "");
  const why = new Map<string, Record<string, number>>();
  for (const k of keys) {
    const t: Record<string, number> = {};
    for (const r of rows) {
      const x = all.get(k)!.get(r.id); // safe: key from all
      if (r.label === "rejected" && x && x.verdict !== "ok" && x.verdict !== "none") t[x.reason ?? x.verdict] = (t[x.reason ?? x.verdict] ?? 0) + 1;
    }
    why.set(k, t);
  }
  const last = keys[keys.length - 1]!; // safe: at least one version
  const listOf = (filter: (r: (typeof rows)[number]) => boolean) =>
    rows.filter(filter).map((r) => `- ${r.country} · ${r.question}.${r.field} = ${r.value.slice(0, 60)} · ${keys.map((k) => `${k} ${all.get(k)!.get(r.id)?.verdict ?? "none"}`).join(" · ")} · ${last}: ${all.get(last)!.get(r.id)?.note ?? ""} · words: “${r.words.slice(0, 140)}” · ${r.url}`); // safe: keys from all
  const report = [
    `# Second reader on its test set (${day})`,
    "",
    `Built by \`scripts/dev/eval-verifier.mts --set\` on test set ${set.version} (\`evals/verifier/cases.json\`: ${set.pages.length} pages, ${rowsTotal} rows). Model \`${model}\`. Nothing written to the database${args.includes("--record") ? " except the scores (record_prompt_eval)" : ""}.`,
    "",
    "*Flagged* = Wrong or Not supported. **Rejected**: must not be accepted (higher flagged is better). **Accepted**: a person accepted it (lower flagged is better).",
    "",
    header,
    sep,
    ...questions.map((q) => line(q, (s) => s.byQuestion[q] ?? { rejected: 0, flaggedRejected: 0, accepted: 0, flaggedAccepted: 0 })),
    line("ALL", (s) => ({ rejected: s.rejected, flaggedRejected: Math.round(s.flaggedRejected * s.rejected), accepted: s.accepted, flaggedAccepted: Math.round(s.flaggedAccepted * s.accepted) })),
    "",
    ...keys.map((k) => `${k}: reasons on rejected rows ${Object.entries(why.get(k) ?? {}).map(([a, b]) => `${a} ${b}`).join(", ") || "none"}; no verdict ${scores.get(k)!.noVerdict}; found by itself ${missedCount[k] ?? "(reused)"}.`), // safe: key scored
    failures.length ? `\nFailures: ${failures.length}` : "",
    "",
    `## Rejected, ok by ${last} (wrong suggestions it lets through)`,
    "",
    ...listOf((r) => r.label === "rejected" && all.get(last)!.get(r.id)?.verdict === "ok"), // safe: last in all
    "",
    `## Accepted, flagged by ${last} (correct suggestions it holds back)`,
    "",
    ...listOf((r) => r.label === "accepted" && ["wrong", "not_supported"].includes(all.get(last)!.get(r.id)?.verdict ?? "")), // safe: last in all
  ].join("\n");
  fs.writeFileSync(path.join(SET, `report-${day}-set.md`), report);
  fs.writeFileSync(path.join(SET, `run-${day}-set.json`), JSON.stringify({ setVersion: set.version, model, scores: Object.fromEntries(scores), verdicts: Object.fromEntries([...all].map(([k, m]) => [k, Object.fromEntries(m)])), failures }, null, 1));
  console.log(report.split("\n## ")[0]);

  if (failures.length && (args.includes("--record") || args.includes("--gate"))) {
    console.log("Not recorded and no gate: some pages failed. Run it again.");
    process.exit(1);
  }
  if (args.includes("--record")) {
    for (const v of versions) {
      let id = v.promptId;
      if (!id) {
        const { data, error } = await db.from("prompt_version").select("id").eq("step", "verifier").eq("body", v.body).maybeSingle();
        if (error) throw new Error(error.message);
        id = data?.id ?? null;
      }
      if (!id) {
        console.log(`${v.key}: no prompt_version row with this body; not recorded (seed it as a draft first).`);
        continue;
      }
      const s = scores.get(v.key)!; // safe: called versions are scored
      const { byQuestion, ...summary } = s;
      const rec = await db.rpc("record_prompt_eval", { p_id: id, p_score: { ...summary, byQuestion, model, tolerance: VERIFIER_GATE_TOLERANCE } });
      console.log(rec.error ? `${v.key}: could not record: ${rec.error.message}` : `${v.key}: score recorded on ${id}.`);
    }
  }
  if (args.includes("--gate")) {
    const { data: live, error } = await db.from("prompt_version").select("id, label, eval_score").eq("step", "verifier").eq("status", "live").maybeSingle();
    if (error) throw new Error(error.message);
    const g = verifierGate(scores.get(last)!, parseStoredVerifierScore(live?.eval_score)); // safe: last scored
    console.log(g.ok ? `GATE: pass (${last} beats ${live?.label})` : `GATE: fail — ${g.why.join("; ")}`);
    if (!g.ok) process.exit(1);
  }
}
