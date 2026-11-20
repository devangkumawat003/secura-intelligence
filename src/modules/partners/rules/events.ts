/**
 * Pure helpers over v_event_partners rows (S-local-58): one row per partner × edition × role (× person).
 */
export type PartnerEventRow = {
  editionId: string;
  seriesName: string;
  /** The saved series name when `seriesName` shows its English (S-local-70); null when English. */
  seriesNameOriginal?: string | null;
  editionLabel: string;
  year: number | null;
  startDate: string | null;
  endDate: string | null;
  editionStatus: string;
  accountId: string;
  via: "presence" | "person";
  role: string;
  personId: string | null;
  personName: string | null;
  /** S-local-63: pending review (written by research, not yet kept or undone), with the row id and its proof. */
  pending?: boolean;
  rowId?: string;
  sourceItemId?: string | null;
  words?: string | null;
};

/** A row pending review on the partner page (S-local-63). */
export type PartnerPendingRow = { kind: "appearance" | "presence"; id: string; role: string; personName: string | null; sourceItemId: string | null; words: string | null };

export type PartnerEdition = {
  editionId: string;
  seriesName: string;
  /** The saved series name when `seriesName` shows its English (S-local-70); null when English. */
  seriesNameOriginal?: string | null;
  editionLabel: string;
  year: number | null;
  startDate: string | null;
  endDate: string | null;
  editionStatus: string;
  /** Presence roles (exhibitor, sponsor, organiser…), in first-seen order. */
  roles: string[];
  people: Array<{ personId: string; name: string; role: string }>;
  /** S-local-63: rows of this edition pending review. */
  pending: PartnerPendingRow[];
};

/** The date an edition is sorted on: its start date, else 1 January of its year, else none. */
const sortDate = (e: { startDate: string | null; year: number | null }) => e.startDate ?? (e.year ? `${e.year}-01-01` : null);

/** One entry per edition, newest first, undated last. */
export function groupByEdition(rows: PartnerEventRow[]): PartnerEdition[] {
  const map = new Map<string, PartnerEdition>();
  for (const r of rows) {
    let e = map.get(r.editionId);
    if (!e) {
      e = { editionId: r.editionId, seriesName: r.seriesName, seriesNameOriginal: r.seriesNameOriginal ?? null, editionLabel: r.editionLabel, year: r.year, startDate: r.startDate, endDate: r.endDate, editionStatus: r.editionStatus, roles: [], people: [], pending: [] };
      map.set(r.editionId, e);
    }
    if (r.via === "presence" && !e.roles.includes(r.role)) e.roles.push(r.role);
    if (r.via === "person" && r.personId && !e.people.some((p) => p.personId === r.personId)) e.people.push({ personId: r.personId, name: r.personName ?? "", role: r.role });
    if (r.pending && r.rowId && !e.pending.some((x) => x.id === r.rowId))
      e.pending.push({ kind: r.via === "person" ? "appearance" : "presence", id: r.rowId, role: r.role, personName: r.personName, sourceItemId: r.sourceItemId ?? null, words: r.words ?? null });
  }
  return [...map.values()].sort((a, b) => {
    const da = sortDate(a), db = sortDate(b);
    if (da === db) return a.seriesName.localeCompare(b.seriesName);
    if (!da) return 1;
    if (!db) return -1;
    return db.localeCompare(da);
  });
}

/** Upcoming = not cancelled or past, and ending on or after today (an undated Expected/Confirmed edition counts). */
export function isUpcoming(e: Pick<PartnerEdition, "startDate" | "endDate" | "year" | "editionStatus">, today: string): boolean {
  if (e.editionStatus === "past" || e.editionStatus === "cancelled") return false;
  const last = e.endDate ?? e.startDate ?? (e.year ? `${e.year}-12-31` : null);
  return last === null || last >= today;
}

/** The soonest upcoming edition, dated ones first. */
export function nextEdition(editions: PartnerEdition[], today: string): PartnerEdition | null {
  const up = editions.filter((e) => isUpcoming(e, today));
  up.sort((a, b) => {
    const da = sortDate(a), db = sortDate(b);
    if (da === db) return 0;
    if (!da) return 1;
    if (!db) return -1;
    return da.localeCompare(db);
  });
  return up[0] ?? null;
}

/**
 * Partner-event research roles → what the loader writes (S-local-58, owner 18 Nov 2026). The research file states the
 * partner's role in the page's own terms, comma-separated ("exhibitor, speaker", "speaker (opening presentation)").
 *   - exhibitor, organiser, sponsor, delegation → a presence of the partner company.
 *   - speaker → the speaking is an appearance on the person; a "presenter" presence only when the page says the
 *     partner itself presents (`partnerPresents`).
 *   - anything else (participant with no booth, award winner) is not loaded and only listed.
 */
const KEPT_PRESENCE = ["exhibitor", "organiser", "sponsor", "delegation"] as const;
export type ResearchRoles = { presence: string[]; onPerson: boolean; notLoaded: string[] };

export function researchEventRoles(role: string | undefined, partnerPresents = false): ResearchRoles {
  const out: ResearchRoles = { presence: [], onPerson: false, notLoaded: [] };
  for (const raw of (role ?? "").split(/,(?![^()]*\))/)) { // commas inside "(…)" belong to the token
    const token = raw.trim();
    if (!token) continue;
    const base = token.replace(/\s*\(.*\)\s*$/, "").trim().toLowerCase();
    if ((KEPT_PRESENCE as readonly string[]).includes(base)) { if (!out.presence.includes(base)) out.presence.push(base); }
    else if (base === "speaker") {
      out.onPerson = true;
      if (partnerPresents && !out.presence.includes("presenter")) out.presence.push("presenter");
    } else out.notLoaded.push(token);
  }
  return out;
}

/** A partner person's research role → an appearance role, or null (named on the page, loaded as a contact only). */
export function researchAppearanceRole(role: string): "speaker" | "panellist" | null {
  const r = role.trim().toLowerCase();
  return r === "speaker" || r === "panellist" ? r : null;
}
