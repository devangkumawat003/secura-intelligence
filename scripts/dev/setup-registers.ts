/**
 * Dev only (P9c): add the TED Norway and UK Find a Tender registers as the
 * DB-test approver, check their terms and switch them on, so the Tenders page
 * has real data. Usage: npx tsx --env-file=.env.local scripts/dev/setup-registers.ts
 */
import { FIND_A_TENDER_CONFIG } from "../../src/modules/collectors/rules/ocds";
import { signInAs } from "../../tests/db/helpers";

async function main() {
  const db = await signInAs("approver");
  const add = async (name: string, adapter: "ted" | "ocds", country: string, authority: string, url: string, config: Record<string, unknown>, terms: string) => {
    const { data: existing } = await db.from("feed").select("id").eq("kind", "register").eq("name", name).maybeSingle();
    let id = existing?.id ?? null;
    if (!id) {
      const r = await db.rpc("set_register_feed", { p_feed_id: null as unknown as string, p_name: name, p_register_kind: "tender", p_adapter: adapter, p_authority: authority, p_country: country, p_source_url: url, p_config: config as never, p_cadence_days: 1 });
      if (r.error) throw new Error(`${name}: ${r.error.message}`);
      id = r.data;
    }
    const t = await db.rpc("confirm_register_terms", { p_feed_id: id, p_note: terms });
    if (t.error) throw new Error(`${name} terms: ${t.error.message}`);
    const e = await db.rpc("set_feed_enabled", { p_feed_id: id, p_enabled: true, p_reason: "dev setup (P9c)" });
    if (e.error) throw new Error(`${name} enable: ${e.error.message}`);
    console.log(`${name}: ${id}`);
  };
  await add("EU tenders (TED): NO", "ted", "NO", "TED (Tenders Electronic Daily)", "ted", {}, "TED API v3 is EU open data; no key, no login.");
  await add("UK tenders (Find a Tender)", "ocds", "GB", "Find a Tender", FIND_A_TENDER_CONFIG.apiUrl, { ...FIND_A_TENDER_CONFIG }, "Find a Tender OCDS API is open data under the Open Government Licence; no key.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
