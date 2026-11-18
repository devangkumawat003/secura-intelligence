// Dev: recheck every CRM row against the agencies once (S-local-61), in batches of 300.
// npx tsx --env-file=.env.local scripts/dev/rematch-crm.mts [argus|flytforce]
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed");
const db = createClient(url, key, { auth: { persistSession: false } });
const systems = process.argv[2] ? [process.argv[2]] : ["argus", "flytforce"];
const before = new Date().toISOString();
for (const system of systems) {
  const t = { linked: 0, keyed: 0, candidates: 0, checked: 0 };
  for (let i = 0; i < 100; i++) {
    const { data, error } = await db.rpc("match_crm_links", { p_crm_system: system, p_all: true, p_before: before });
    if (error) throw new Error(`${system}: ${error.message}`);
    const m = data as { linked: number; keyed: number; candidates: number; checked: number; more: boolean };
    t.linked += m.linked; t.keyed += m.keyed; t.candidates += m.candidates; t.checked += m.checked;
    if (!m.more) break;
  }
  console.log(system, t);
}
