import "server-only";
import { z } from "zod";
import { selectIn } from "@/shared/paging";
import type { AgencyIdentity } from "../rules/verifier-input";
import type { Db } from "./db";

/**
 * Who each agency is, for the second reader from prompt v2: names, country, region, agency type and the body it is
 * part of. Identity only (owner, 18 Nov 2026): no claims, scores, tier or anything the agency did.
 */
export async function agencyIdentities(db: Db, accountIds: readonly string[]): Promise<Map<string, AgencyIdentity>> {
  const out = new Map<string, AgencyIdentity>();
  const ids = [...new Set(accountIds)];
  if (ids.length === 0) return out;
  const { data: accounts, error } = await db.from("account").select("id, canonical_name, native_name, country_code, region, parent_account_id").in("id", ids);
  if (error) throw new Error(`Could not load the agencies: ${error.message}`);
  const rows = z
    .array(z.object({ id: z.uuid(), canonical_name: z.string(), native_name: z.string().nullable(), country_code: z.string().nullable(), region: z.string().nullable(), parent_account_id: z.uuid().nullable() }))
    .parse(accounts ?? []);
  const parentIds = [...new Set(rows.map((r) => r.parent_account_id).filter((p): p is string => !!p))];
  const [aliases, profiles, parents] = await Promise.all([
    selectIn(ids, (chunk, from, to) => db.from("account_alias").select("account_id, alias").in("account_id", chunk).order("id").range(from, to), { what: "the agencies' other names" }).then(
      (data) => ({ data, error: null }),
      (e: unknown) => ({ data: null, error: { message: e instanceof Error ? e.message : String(e) } }),
    ),
    db.from("account_dfr_profile").select("account_id, agency_type").in("account_id", ids),
    parentIds.length ? db.from("account").select("id, canonical_name").in("id", parentIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (aliases.error) throw new Error(`Could not load the agencies' other names: ${aliases.error.message}`);
  if (profiles.error) throw new Error(`Could not load the agency types: ${profiles.error.message}`);
  if (parents.error) throw new Error(`Could not load the parent bodies: ${parents.error.message}`);
  const aliasOf = new Map<string, string[]>();
  for (const a of aliases.data ?? []) aliasOf.set(a.account_id, [...(aliasOf.get(a.account_id) ?? []), a.alias]);
  const typeOf = new Map((profiles.data ?? []).map((p) => [p.account_id, p.agency_type]));
  const parentName = new Map((parents.data ?? []).map((p) => [p.id, p.canonical_name]));
  for (const r of rows) {
    out.set(r.id, {
      name: r.canonical_name,
      nativeName: r.native_name,
      aliases: aliasOf.get(r.id) ?? [],
      country: r.country_code,
      region: r.region,
      agencyType: typeOf.get(r.id) ?? null,
      partOf: r.parent_account_id ? (parentName.get(r.parent_account_id) ?? null) : null,
    });
  }
  return out;
}
