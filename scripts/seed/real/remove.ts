/**
 * Removes what `npm run seed:real` created (ids in .real-manifest.json),
 * children first. Snapshots in storage are kept (content-addressed, harmless).
 * Usage: npm run seed:real:remove
 */
import fs from "node:fs";
import path from "node:path";
import { loadEnv, serviceClient, type Db } from "../lib";

const MANIFEST = path.join(import.meta.dirname, ".real-manifest.json");

type Manifest = { items: string[]; accounts: Record<string, string>; persons: Record<string, string>; answers?: string[]; claims: string[]; champions: string[]; blocks: string[] };

async function ids(db: Db, table: string, column: string, values: string[], pick = "id"): Promise<string[]> {
  if (!values.length) return [];
  const { data, error } = await (db as unknown as { from: (t: string) => { select: (c: string) => { in: (c: string, v: string[]) => Promise<{ data: Record<string, string>[] | null; error: { message: string } | null }> } } })
    .from(table)
    .select(pick)
    .in(column, values);
  if (error) throw new Error(`${table}: ${error.message}`);
  return [...new Set((data ?? []).map((r) => r[pick]).filter((x): x is string => !!x))];
}

async function del(db: Db, table: string, column: string, values: string[]) {
  if (!values.length) return;
  for (let i = 0; i < values.length; i += 200) {
    const { error } = await (db as unknown as { from: (t: string) => { delete: () => { in: (c: string, v: string[]) => Promise<{ error: { message: string } | null }> } } })
      .from(table)
      .delete()
      .in(column, values.slice(i, i + 200));
    if (error) throw new Error(`delete ${table}: ${error.message}`);
  }
}

async function main() {
  if (!fs.existsSync(MANIFEST)) {
    console.log("Nothing to remove (no .real-manifest.json).");
    return;
  }
  const m = JSON.parse(fs.readFileSync(MANIFEST, "utf8")) as Manifest;
  const db = serviceClient(loadEnv());
  const items = m.items;
  const accounts = Object.values(m.accounts);
  const persons = Object.values(m.persons);

  const mentions = await ids(db, "mention", "source_item_id", items);
  const claims = [...new Set([...m.claims, ...(await ids(db, "claim", "subject_account_id", accounts)), ...(await ids(db, "claim", "subject_person_id", persons))])];
  const evidence = [...new Set([...(await ids(db, "claim_evidence", "claim_id", claims)), ...(await ids(db, "claim_evidence", "source_item_id", items))])];
  const champions = [...new Set([...m.champions, ...(await ids(db, "champion", "person_id", persons))])];
  const appearances = await ids(db, "event_appearance", "person_id", persons);
  const memberships = await ids(db, "community_membership", "person_id", persons);
  const editions = await ids(db, "mention", "id", mentions, "resolved_edition_id");
  const series = await ids(db, "event_edition", "id", editions, "series_id");
  const employments = [...new Set([...(await ids(db, "employment", "person_id", persons)), ...(await ids(db, "employment", "account_id", accounts))])];
  const blockHits = [...new Set([...(await ids(db, "block_hit", "block_id", m.blocks)), ...(await ids(db, "block_hit", "source_item_id", items))])];
  // P6d / P6c rows that point at the seed's agencies and people.
  const answers = [...new Set([...(m.answers ?? []), ...(await ids(db, "research_answer", "account_id", accounts)), ...(await ids(db, "research_answer", "source_item_id", items))])];
  const warmPaths = [...new Set([...(await ids(db, "warm_path", "target_account_id", accounts)), ...(await ids(db, "warm_path", "connector_account_id", accounts)), ...(await ids(db, "warm_path", "target_person_id", persons)), ...(await ids(db, "warm_path", "connector_person_id", persons))])];
  const suppressions = await ids(db, "suppression", "account_id", accounts);

  await del(db, "audit_log", "entity_id", [...items, ...mentions, ...accounts, ...persons, ...claims, ...evidence, ...champions, ...appearances, ...memberships, ...editions, ...series, ...employments, ...m.blocks, ...blockHits, ...answers, ...warmPaths, ...suppressions]);
  await del(db, "research_answer", "id", answers);
  await del(db, "warm_path", "id", warmPaths);
  await del(db, "suppression", "id", suppressions);
  // CRM rows are never deleted: they belong to the CRM sync. They just forget the seed's agencies and people.
  for (const column of ["account_id", "candidate_account_id"]) {
    for (let i = 0; i < accounts.length; i += 200) {
      const { error } = await (db as unknown as { from: (t: string) => { update: (v: Record<string, null>) => { in: (c: string, v: string[]) => Promise<{ error: { message: string } | null }> } } })
        .from("crm_link")
        .update({ [column]: null })
        .in(column, accounts.slice(i, i + 200));
      if (error) throw new Error(`unlink crm_link.${column}: ${error.message}`);
    }
  }
  for (let i = 0; i < persons.length; i += 200) {
    const { error } = await (db as unknown as { from: (t: string) => { update: (v: Record<string, null>) => { in: (c: string, v: string[]) => Promise<{ error: { message: string } | null }> } } })
      .from("crm_link")
      .update({ person_id: null })
      .in("person_id", persons.slice(i, i + 200));
    if (error) throw new Error(`unlink crm_link.person_id: ${error.message}`);
  }
  await del(db, "audit_log", "source_item_id", items);
  await del(db, "block_hit", "id", blockHits);
  await del(db, "mention", "id", mentions.length ? mentions : []);
  await del(db, "block_list", "id", m.blocks);
  await del(db, "champion", "id", champions);
  await del(db, "event_appearance", "id", appearances);
  await del(db, "community_membership", "id", memberships);
  await del(db, "claim_evidence", "id", evidence);
  await del(db, "claim", "id", claims);
  await del(db, "employment", "id", employments);
  await del(db, "event_edition", "id", editions);
  await del(db, "event_series", "id", series);
  await del(db, "person_email", "person_id", persons);
  await del(db, "person", "id", persons);
  await del(db, "account_alias", "account_id", accounts);
  await del(db, "account_dfr_profile", "account_id", accounts);
  await del(db, "account", "id", accounts);
  await del(db, "source_item", "id", items);
  fs.unlinkSync(MANIFEST);
  console.log(`Removed the real seed: ${accounts.length} agencies, ${persons.length} people, ${claims.length} facts, ${answers.length} proposals, ${items.length} pages.`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
