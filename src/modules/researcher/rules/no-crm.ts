/**
 * CRM data never reaches the Researcher (owner decisions 8 and 12; the 19 Nov 2026 exception covers only the page
 * reader reading FlytForce call, meeting and deal-note text, never the Researcher). Every tool output passes
 * `withoutCrm` before the model sees it. Dropped:
 *  - keys that carry CRM-derived data: CRM systems and status (`crm…`), the way in and warm paths (`wayIn`,
 *    `pathIn`, `warm…`), suppression and opt-outs (`suppressed`, `accountSuppressed`, `…optedOut`), customers and
 *    deals (`isCustomer`, `customers`, `openDeal`, `dealName` …);
 *  - records that come from the CRM: an object whose origin, kind, table, field or capture kind names a CRM thing, or
 *    whose address is a CRM record (a `warm_intro` buying signal with origin `crm`, a history row for `path_in` or
 *    `suppression`, a saved CRM item): left out of a list, null elsewhere;
 *  - suppression reason codes in lists (`account_suppressed`, `email_opted_out`).
 * Pure; tested in no-crm.test.ts.
 */

/** A key whose value is CRM-derived. Matched on the key's lower-case form. */
export function isCrmKey(key: string): boolean {
  const k = key.toLowerCase();
  if (k.includes("crm")) return true;
  if (k === "wayin" || k === "way_in" || k === "pathin" || k === "path_in") return true;
  if (/warm|suppress|customer|optedout|opted_out/.test(k)) return true;
  // deals: deal, deals, dealName, deal_name, dealStage, openDeal, open_deal, hasOpenDeal…
  return /(^|_)deals?($|_)|deal(s|name|stage|status|id)$|opendeal/.test(k);
}

/** A value that names a CRM record type, table, field or source. */
export function isCrmName(value: string): boolean {
  const v = value.toLowerCase();
  return /^(crm|crm_.*|warm_.*|way_in|path_in|suppression.*|account_suppression|open_deal|customer)$/.test(v);
}

/** Keys whose string value says where a record came from or what it is. */
const RECORD_KEYS = new Set(["origin", "kind", "table", "record", "field", "source", "capturekind", "capture_kind", "entitykind", "entity_kind"]);

/** Keys that hold an address: a proof quoted from a CRM call or note (S-local-82) is CRM text, never shown. */
const ADDRESS_KEYS = new Set(["url", "href", "sourceurl", "source_url"]);

function isCrmRecord(obj: Record<string, unknown>): boolean {
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string" && RECORD_KEYS.has(k.toLowerCase()) && isCrmName(v)) return true;
    if (ADDRESS_KEYS.has(k.toLowerCase()) && typeof v === "string" && isCrmAddress(v)) return true;
    // An AI suggestion or review group read from a CRM call or note: its words are CRM text.
    if (k === "page" && v && typeof v === "object" && !Array.isArray(v) && isCrmRecord(v as Record<string, unknown>)) return true;
  }
  return false;
}

/** Suppression reason codes (leads rule 9.12) that would tell the model an agency or email is suppressed. */
const CRM_CODES = /suppress|opted_out|^crm[_:]|^warm_/i;

/** CRM records (carriers, FlytForce calls and notes, S-local-82) have these internal addresses. */
export const isCrmAddress = (url: string): boolean => /^secura:\/\/crm(?:-call|-note)?\//.test(url);

/** A deep copy of `value` with every CRM-derived key, record and code removed. */
export function withoutCrm<T>(value: T): T {
  const walk = (v: unknown, root: boolean): unknown => {
    if (Array.isArray(v)) {
      return v
        .filter((x) => !(typeof x === "string" && CRM_CODES.test(x)))
        .filter((x) => !(x && typeof x === "object" && !Array.isArray(x) && isCrmRecord(x as Record<string, unknown>)))
        .map((x) => walk(x, false));
    }
    if (!v || typeof v !== "object") return v;
    // A CRM record outside a list (a saved CRM item, a warm path) is replaced by null; the output itself never is.
    if (!root && isCrmRecord(v as Record<string, unknown>)) return null;
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>)
        .filter(([k]) => !isCrmKey(k))
        .map(([k, x]) => [k, walk(x, false)]),
    );
  };
  return walk(value, true) as T;
}

/** Every CRM-derived key still present in `value` (empty = clean). For tests and a last check. */
export function crmKeysIn(value: unknown, path = "$"): string[] {
  if (Array.isArray(value)) return value.flatMap((x, i) => crmKeysIn(x, `${path}[${i}]`));
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const here = path !== "$" && isCrmRecord(obj) ? [`${path} (a CRM record)`] : [];
  return [...here, ...Object.entries(obj).flatMap(([k, v]) => (isCrmKey(k) ? [`${path}.${k}`] : crmKeysIn(v, `${path}.${k}`)))];
}
