/**
 * Image reader on pages that were saved without their media list (Firecrawl saves strip images, so `page_media` is empty;
 * owner, 20 Nov 2026: "check the sources with image reader"). For each saved page id: fetch the page's HTML again, find its
 * images and videos the same way a fresh save does (`fetchAndCleanPage` › media), record them (`recordPageMedia`, the
 * save-time RPC), then run the app's own media step (`readPageMedia`: vision call, keep rule, `saveImageSource`). Each kept
 * image becomes its own saved item under the page. Nothing is proposed or accepted here: read the page again with
 * read-ids / "Read with AI" so the reader sees IMAGES ON THIS PAGE. Signed in as the delegated test approver.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/read-page-images.mts <itemId> [itemId…]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const ids = process.argv.slice(2).filter((x) => /^[0-9a-f-]{36}$/.test(x));
if (!ids.length) throw new Error("usage: read-page-images.mts <itemId> [itemId…]");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { fetchAndCleanPage } = await import("@/modules/evidence/server/pages/fetch-page");
const { recordPageMedia, listPageMedia, listImageItems } = await import("@/modules/evidence/server/media/page-media");
const { readPageMedia } = await import("@/modules/extraction/server/media-step");
const { aiProviderConfig } = await import("@/modules/extraction/server/provider");

const provider = aiProviderConfig();
if (!provider.config) throw new Error(provider.reason);
for (const id of ids) {
  const { data: item, error } = await db.from("source_item").select("id, url, title").eq("id", id).single();
  if (error || !item) { console.log(`${id} · not found`); continue; }
  console.log(`\n=== ${item.title} · ${item.url}`);
  let found = 0;
  try {
    const page = await fetchAndCleanPage(item.url);
    found = await recordPageMedia(db as never, id, page.media);
    console.log(`media on the page: ${page.media?.length ?? 0} · newly listed: ${found}`);
  } catch (err) {
    console.log(`could not fetch the page again: ${err instanceof Error ? err.message : String(err)}`);
  }
  const pending = await listPageMedia(db as never, id, "pending");
  console.log(`waiting for the image reader: ${pending.length}`);
  const r = await readPageMedia(db as never, id, { config: provider.config, trigger: "ui" });
  console.log(`vision calls ${r.visionCalls} · images kept ${r.imagesKept} · videos ${r.videosRead} · $${r.costUsd.toFixed(4)}${r.note ? ` · ${r.note}` : ""}`);
  for (const m of await listPageMedia(db as never, id, "all")) console.log(`  ${m.status.padEnd(7)} ${m.kind} ${m.url.slice(0, 110)}`);
  for (const img of await listImageItems(db as never, id)) {
    const { data: s } = await db.from("source_item").select("title").eq("id", img.id).single();
    console.log(`  KEPT ${img.id} · ${s?.title ?? img.title ?? ""} · ${img.url.slice(0, 100)}`);
  }
}
