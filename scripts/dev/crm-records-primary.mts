/**
 * S-local-85: re-tier FlytForce calls / notes saved Strong under S-local-82 to Primary (audited), and recompute the
 * facts that cite them. Dry by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/crm-records-primary.mts [--write]
 */
import { jobDb } from "@/modules/collectors/server/db";
const write = process.argv.includes("--write");
const { data, error } = await jobDb().rpc("correct_crm_record_tiers", {
  p_dry: !write,
  p_reason: "S-local-85: owner decision 19 Nov 2026, one FlytForce record is enough (Primary)",
});
if (error) throw new Error(error.message);
console.log(JSON.stringify(data, null, 2));
