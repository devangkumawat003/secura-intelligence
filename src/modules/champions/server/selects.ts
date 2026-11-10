/**
 * PostgREST select strings for the champions queries. Kept apart (no imports)
 * so the DB tests can run the exact same embeds against the dev project.
 */

export const CLAIM_COLUMNS =
  "id, claim_type, value, event_date, date_precision, confidence, confidence_override, status, subject_account_id, account:account!claim_subject_account_id_fkey(id, canonical_name)";

export const PERSON_CHAMPION_COLUMNS =
  "id, status, champion_role, buying_role, owner_user_id, created_at, lost_reason, evidence_claim_id, agency_account_id, account:account!champion_agency_account_id_fkey(id, canonical_name)";

export const PROOF_CLAIM_COLUMNS = `${CLAIM_COLUMNS}, claim_evidence(stance, source_item:source_item!claim_evidence_source_item_id_fkey(id, title, url, publish_date))`;

export const PROFILE_COLUMNS = "item_kind, item_type, claim_id, item_id, value, event_date, date_precision, created_at";

export function championListColumns(innerAccount: boolean): string {
  const account = innerAccount
    ? "account:account!champion_agency_account_id_fkey!inner(id, canonical_name, country_code)"
    : "account:account!champion_agency_account_id_fkey(id, canonical_name, country_code)";
  return `id, status, champion_role, buying_role, owner_user_id, created_at, person:person!champion_person_id_fkey(id, full_name), ${account}, employment:employment!champion_employment_id_fkey(title, seniority_level, last_verified_at, end_date)`;
}
