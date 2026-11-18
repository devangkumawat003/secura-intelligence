import {
  STRENGTH_RANK,
  type CrmStatus,
  type LinkType,
  type PathStrength,
  type WarmPathParams,
} from "./vocab";

/**
 * Warm paths (P6c, owner decision 8): who already trusts Secura and is
 * provably linked to a target agency or one of its people. Pure: the server
 * loads the rows, this decides. One step only (no friend-of-a-friend).
 *
 * Gates (docs/build-phases.md › P6c):
 *  - a connector agency is a **live customer** (status in liveStatuses) and
 *    has said it is **happy to give references** (marked in Secura), or a
 *    live **partner** (partnerStatuses) for "partner already there";
 *  - a person counts only when their current job was **checked within
 *    verifiedMonths** (FR-CHAMP-6);
 *  - a **nearby customer** needs only a live customer in the same country
 *    and region: a peer to mention, nobody to introduce us.
 *
 * Never: LinkedIn connections, CRM data in AI prompts, automatic path_in,
 * score points for the way in.
 */

export type WarmPathAccount = {
  id: string;
  name: string;
  countryCode: string | null;
  region: string | null;
  parentAccountId: string | null;
};

export type WarmPathJob = {
  employmentId: string;
  personId: string;
  personName: string;
  accountId: string;
  /** Null while the job is current. */
  endDate: string | null;
  /** When someone last checked the person still holds this job. */
  lastVerifiedAt: string | null;
};

export type WarmPathCrmAccount = {
  linkId: string;
  accountId: string;
  accountName: string;
  kind: "customer" | "partner" | "prospect";
  status: CrmStatus;
  /** "Happy to give references", marked in Secura. */
  referenceOk: boolean;
  countryCode: string | null;
  region: string | null;
};

export type WarmPathCrmContact = {
  linkId: string;
  personId: string;
  /** The company's name in the CRM, if known. */
  companyName: string | null;
};

export type WarmPathRelationship = {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  relType: string;
  until: string | null;
};

export type WarmPathMembership = {
  id: string;
  personId: string;
  communityId: string;
  communityName: string;
  until: string | null;
};

export type WarmPathAppearance = {
  id: string;
  personId: string;
  editionId: string;
  editionTitle: string;
  role: string;
};

export type WarmPathInput = {
  target: WarmPathAccount;
  /** Every job (current and past) of the people in a current job at the target. */
  jobs: WarmPathJob[];
  /** Current jobs of people at CRM-linked agencies (customers / partners). */
  connectorJobs: WarmPathJob[];
  crmAccounts: WarmPathCrmAccount[];
  crmContacts: WarmPathCrmContact[];
  relationships: WarmPathRelationship[];
  memberships: WarmPathMembership[];
  appearances: WarmPathAppearance[];
  /** Parent of each account, for formal ties through hierarchy. */
  parents: Record<string, string | null>;
};

export type WarmPathEvidence = {
  kind: "employment" | "crm_link" | "relationship" | "membership" | "appearance" | "account";
  id: string;
};

export type WarmPathSuggestion = {
  targetPersonId: string | null;
  connectorAccountId: string | null;
  connectorPersonId: string | null;
  linkType: LinkType;
  strength: PathStrength;
  /** One plain sentence a reader can act on. */
  words: string;
  evidence: WarmPathEvidence[];
};

const SPEAKING_ROLES = new Set(["speaker", "panellist"]);

function monthsBetween(from: Date, to: Date): number {
  return (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
}

/** True when the job was checked within `months` of `today` (FR-CHAMP-6). */
export function checkedRecently(lastVerifiedAt: string | null, months: number, today: Date): boolean {
  if (!lastVerifiedAt) return false;
  const at = new Date(lastVerifiedAt);
  if (Number.isNaN(at.getTime())) return false;
  // A check stamped slightly ahead of "today" (clock skew) still counts.
  if (at > today) return true;
  return monthsBetween(at, today) <= months;
}

const year = (iso: string | null) => (iso ? iso.slice(0, 4) : null);
const sameText = (a: string | null, b: string | null) =>
  !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

const REL_WORDS: Record<string, string> = {
  integrator_for: "is the integrator for",
  dsp_for: "is the drone service provider for",
  uses_vendor: "is a vendor to",
  partner_case_study: "shares a case study with",
};

export function suggestWarmPaths(input: WarmPathInput, params: WarmPathParams, today: Date): WarmPathSuggestion[] {
  const { target } = input;
  const strengthOf = (t: LinkType): PathStrength => params.strength[t] ?? "weak";
  const live = new Set<CrmStatus>(params.liveStatuses);
  const partnerLive = new Set<CrmStatus>(params.partnerStatuses);

  // Connectors: one row per linked agency (the best link wins when several).
  const customers = new Map<string, WarmPathCrmAccount>();
  const partners = new Map<string, WarmPathCrmAccount>();
  for (const c of input.crmAccounts) {
    if (c.accountId === target.id) continue;
    if (c.kind === "customer" && live.has(c.status)) customers.set(c.accountId, c);
    if (c.kind === "partner" && partnerLive.has(c.status)) partners.set(c.accountId, c);
  }
  const referenceCustomers = new Map([...customers].filter(([, c]) => c.referenceOk));

  // People in a current, recently checked job at the target.
  const targetPeople = new Map<string, WarmPathJob>();
  for (const j of input.jobs) {
    if (j.accountId !== target.id || j.endDate !== null) continue;
    if (!checkedRecently(j.lastVerifiedAt, params.verifiedMonths, today)) continue;
    targetPeople.set(j.personId, j);
  }
  // People in a current, recently checked job at a reference customer.
  const connectorPeople = new Map<string, { job: WarmPathJob; customer: WarmPathCrmAccount }>();
  for (const j of input.connectorJobs) {
    if (j.endDate !== null) continue;
    const customer = referenceCustomers.get(j.accountId);
    if (!customer) continue;
    if (!checkedRecently(j.lastVerifiedAt, params.verifiedMonths, today)) continue;
    if (targetPeople.has(j.personId)) continue;
    connectorPeople.set(j.personId, { job: j, customer });
  }

  const out: WarmPathSuggestion[] = [];
  const seen = new Set<string>();
  const push = (s: WarmPathSuggestion) => {
    const key = [s.targetPersonId ?? "", s.connectorAccountId ?? "", s.connectorPersonId ?? "", s.linkType].join("|");
    if (seen.has(key)) return;
    seen.add(key);
    out.push(s);
  };

  // 1. Former colleague: a target person once worked at a reference customer.
  for (const j of input.jobs) {
    const person = targetPeople.get(j.personId);
    if (!person) continue;
    const customer = referenceCustomers.get(j.accountId);
    if (!customer || j.accountId === target.id) continue;
    const until = year(j.endDate);
    push({
      targetPersonId: j.personId,
      connectorAccountId: customer.accountId,
      connectorPersonId: null,
      linkType: "former_colleague",
      strength: strengthOf("former_colleague"),
      words: `${j.personName} worked at ${customer.accountName} (a Secura customer)${until ? ` until ${until}` : ""}.`,
      evidence: [
        { kind: "employment", id: j.employmentId },
        { kind: "crm_link", id: customer.linkId },
      ],
    });
  }

  // 2. Already a CRM contact.
  for (const c of input.crmContacts) {
    const person = targetPeople.get(c.personId);
    if (!person) continue;
    push({
      targetPersonId: c.personId,
      connectorAccountId: null,
      connectorPersonId: c.personId,
      linkType: "crm_contact",
      strength: strengthOf("crm_contact"),
      words: `${person.personName} is already a contact in our CRM${c.companyName ? ` (${c.companyName})` : ""}.`,
      evidence: [{ kind: "crm_link", id: c.linkId }],
    });
  }

  // 3. Partner already there / formal tie: an open relationship or a parent link.
  for (const r of input.relationships) {
    if (r.until !== null) continue;
    const other = r.fromAccountId === target.id ? r.toAccountId : r.toAccountId === target.id ? r.fromAccountId : null;
    if (!other) continue;
    const otherIsFrom = r.fromAccountId === other;
    const verb = REL_WORDS[r.relType] ?? "is linked to";
    const partner = partners.get(other);
    if (partner) {
      push({
        targetPersonId: null,
        connectorAccountId: partner.accountId,
        connectorPersonId: null,
        linkType: "partner_selling",
        strength: strengthOf("partner_selling"),
        words: otherIsFrom
          ? `${partner.accountName} (a Secura partner) ${verb} ${target.name}.`
          : `${target.name} ${verb} ${partner.accountName} (a Secura partner).`,
        evidence: [
          { kind: "relationship", id: r.id },
          { kind: "crm_link", id: partner.linkId },
        ],
      });
    }
    const customer = referenceCustomers.get(other);
    if (customer) {
      push({
        targetPersonId: null,
        connectorAccountId: customer.accountId,
        connectorPersonId: null,
        linkType: "formal_tie",
        strength: strengthOf("formal_tie"),
        words: otherIsFrom
          ? `${customer.accountName} (a Secura customer) ${verb} ${target.name}.`
          : `${target.name} ${verb} ${customer.accountName} (a Secura customer).`,
        evidence: [
          { kind: "relationship", id: r.id },
          { kind: "crm_link", id: customer.linkId },
        ],
      });
    }
  }
  const hierarchyTies: { other: string; words: (c: WarmPathCrmAccount) => string }[] = [];
  if (target.parentAccountId) {
    const parentId = target.parentAccountId;
    hierarchyTies.push({ other: parentId, words: (c) => `${target.name} is part of ${c.accountName} (a Secura customer).` });
  }
  for (const [childId, parentId] of Object.entries(input.parents)) {
    if (parentId === target.id && childId !== target.id) {
      hierarchyTies.push({ other: childId, words: (c) => `${c.accountName} (a Secura customer) is part of ${target.name}.` });
    }
  }
  for (const tie of hierarchyTies) {
    const customer = referenceCustomers.get(tie.other);
    if (!customer) continue;
    push({
      targetPersonId: null,
      connectorAccountId: customer.accountId,
      connectorPersonId: null,
      linkType: "formal_tie",
      strength: strengthOf("formal_tie"),
      words: tie.words(customer),
      evidence: [
        { kind: "account", id: tie.other },
        { kind: "crm_link", id: customer.linkId },
      ],
    });
  }

  // 4. Same group: open memberships shared by a target person and a connector person.
  const byCommunity = new Map<string, WarmPathMembership[]>();
  for (const m of input.memberships) {
    if (m.until !== null) continue;
    const list = byCommunity.get(m.communityId) ?? [];
    list.push(m);
    byCommunity.set(m.communityId, list);
  }
  for (const members of byCommunity.values()) {
    for (const a of members) {
      const p = targetPeople.get(a.personId);
      if (!p) continue;
      for (const b of members) {
        const q = connectorPeople.get(b.personId);
        if (!q) continue;
        push({
          targetPersonId: a.personId,
          connectorAccountId: q.customer.accountId,
          connectorPersonId: b.personId,
          linkType: "same_community",
          strength: strengthOf("same_community"),
          words: `${p.personName} and ${q.job.personName} (${q.customer.accountName}, a Secura customer) are both in ${a.communityName}.`,
          evidence: [
            { kind: "membership", id: a.id },
            { kind: "membership", id: b.id },
            { kind: "crm_link", id: q.customer.linkId },
          ],
        });
      }
    }
  }

  // 5. Same panel / same event.
  const byEdition = new Map<string, WarmPathAppearance[]>();
  for (const ap of input.appearances) {
    const list = byEdition.get(ap.editionId) ?? [];
    list.push(ap);
    byEdition.set(ap.editionId, list);
  }
  for (const people of byEdition.values()) {
    for (const a of people) {
      const p = targetPeople.get(a.personId);
      if (!p) continue;
      for (const b of people) {
        const q = connectorPeople.get(b.personId);
        if (!q) continue;
        const bothSpoke = SPEAKING_ROLES.has(a.role) && SPEAKING_ROLES.has(b.role);
        const type: LinkType = bothSpoke ? "same_panel" : "same_event";
        push({
          targetPersonId: a.personId,
          connectorAccountId: q.customer.accountId,
          connectorPersonId: b.personId,
          linkType: type,
          strength: strengthOf(type),
          words: bothSpoke
            ? `${p.personName} and ${q.job.personName} (${q.customer.accountName}, a Secura customer) both spoke at ${a.editionTitle}.`
            : `${p.personName} and ${q.job.personName} (${q.customer.accountName}, a Secura customer) were both at ${a.editionTitle}.`,
          evidence: [
            { kind: "appearance", id: a.id },
            { kind: "appearance", id: b.id },
            { kind: "crm_link", id: q.customer.linkId },
          ],
        });
      }
    }
  }

  // 6. Nearby customer: same country and region (both known). No references gate.
  if (target.countryCode && target.region) {
    for (const c of customers.values()) {
      if (!sameText(c.countryCode, target.countryCode) || !sameText(c.region, target.region)) continue;
      push({
        targetPersonId: null,
        connectorAccountId: c.accountId,
        connectorPersonId: null,
        linkType: "nearby_customer",
        strength: strengthOf("nearby_customer"),
        words: `${c.accountName} is a Secura customer in the same region (${target.region}).`,
        evidence: [
          { kind: "crm_link", id: c.linkId },
          { kind: "account", id: c.accountId },
        ],
      });
    }
  }

  return out.sort((a, b) => STRENGTH_RANK[a.strength] - STRENGTH_RANK[b.strength] || a.words.localeCompare(b.words));
}

/** The strongest of a set of suggestions (for a chip), or null. */
export function bestStrength(paths: readonly { strength: PathStrength }[]): PathStrength | null {
  let best: PathStrength | null = null;
  for (const p of paths) {
    if (best === null || STRENGTH_RANK[p.strength] < STRENGTH_RANK[best]) best = p.strength;
  }
  return best;
}
