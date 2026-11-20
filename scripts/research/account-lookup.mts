/**
 * Read-only: is this organisation an account in the app? Prints the best matches (top_account_matches, plus exact
 * name and alias hits) for each name, so a speaker's organisation is matched to an account we hold, never guessed.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/account-lookup.mts <cc|-> "<org>" ["<org>"…]
 */
import { jobDb } from "@/modules/collectors/server/db";
const [cc = "-", ...names] = process.argv.slice(2);
const db = jobDb();
for (const n of names) {
  const [{ data: exact }, { data: alias }, { data: fuzzy }] = await Promise.all([
    db.from("account").select("id, canonical_name, kind, country_code").ilike("canonical_name", n).is("merged_into_id", null).limit(5),
    db.from("account_alias").select("account_id, alias, account:account_id(canonical_name, kind, country_code)").ilike("alias", n).limit(5),
    db.rpc("top_account_matches", { p_name: n, p_country_code: cc === "-" ? undefined : cc.toUpperCase(), p_limit: 5 }),
  ]);
  console.log(`### ${n}`);
  for (const a of exact ?? []) console.log(`  EXACT  ${a.canonical_name} (${a.kind}, ${a.country_code}) [${a.id}]`);
  for (const a of (alias ?? []) as any[]) console.log(`  ALIAS  "${a.alias}" → ${a.account?.canonical_name} (${a.account?.kind}, ${a.account?.country_code}) [${a.account_id}]`);
  for (const m of (fuzzy ?? []) as any[]) if (Number(m.score) >= 0.4) console.log(`  ${Number(m.score).toFixed(2)}   ${m.canonical_name} [${m.account_id}]`);
  if (!(exact ?? []).length && !(alias ?? []).length && !((fuzzy ?? []) as any[]).some((m) => Number(m.score) >= 0.4)) console.log("  no account");
}
process.exit(0);
