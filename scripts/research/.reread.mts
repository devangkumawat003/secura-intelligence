// Re-read pages whose reader run failed while the local AI proxy was down (3 Nov 2026): the reader, then the second reader.
import { jobDb } from "@/modules/collectors/server/db";
import { aiProviderConfig, readAndVerify } from "@/modules/extraction/server";
const db = jobDb();
const since = process.argv[2] ?? "2026-11-03T03:59:40Z";
const { data } = await db.from("ai_run").select("source_item_id, status").eq("step", "reader").gte("started_at", since);
const failed = new Set((data ?? []).filter((r) => r.status === "failed").map((r) => r.source_item_id));
for (const r of data ?? []) if (r.status === "succeeded") failed.delete(r.source_item_id);
const cfg = aiProviderConfig().config;
if (!cfg) throw new Error("no AI provider");
let n = 0, props = 0;
for (const id of failed) {
  if (!id) continue;
  const r = await readAndVerify(db, id, { config: cfg, trigger: "job" }).catch((e) => ({ status: "failed", proposals: 0, message: String(e) }));
  n++; props += r.proposals ?? 0;
  console.log(`${r.status} · ${r.proposals ?? 0} suggestions · ${id}${r.status === "failed" ? " · " + (r as { message?: string }).message : ""}`);
}
console.log(`re-read ${n} pages, ${props} suggestions`);
