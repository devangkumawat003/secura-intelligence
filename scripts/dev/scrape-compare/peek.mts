import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
const t = async (name: string, f: () => PromiseLike<any>) => { const s = Date.now(); const r = await f(); console.log(name, Date.now() - s, "ms", r.error?.message ?? (r.count ?? r.data?.length)); };
await t("feed_query count", () => db.from("feed_query").select("id", { count: "estimated", head: true }));
await t("claim_evidence count", () => db.from("claim_evidence").select("id", { count: "estimated", head: true }));
await t("feed_query 1000 join", () => db.from("feed_query").select("query,language,country,feed:feed_id(lane,kind,enabled)").is("retired_at", null).order("id").range(0, 999));
await t("claim_evidence 1000 join", () => db.from("claim_evidence").select("quote,source_item:source_item_id(id,url,file_type,capture_kind)").order("id").range(0, 999));
