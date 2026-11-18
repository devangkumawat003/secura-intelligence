import { isUnknownDockVendor } from "./dock-vendor";
import type { Confidence, ClaimType, DatePrecision, DfrStage } from "./vocab";

/**
 * Plain-English sentences for facts (P5b To do inbox, owner decision 30 Oct
 * 2026). Pure: callers pass names already resolved. Kept next to the claim
 * types so a new type gets its sentence in the same place.
 */

const STAGE_PHRASE: Record<DfrStage, string> = {
  intent: "is thinking about drones as first responders",
  pilot: "is testing drones (pilot)",
  procurement: "is buying drones (tender or budget)",
  deployed: "is using drones as first responders",
  expanded: "is expanding its drone program",
  ended: "has stopped its drone program",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "May 2026", "14 May 2026" or "2026", by precision; empty when unknown. */
export function plainDate(isoDay: string | null, precision: DatePrecision | null): string {
  if (!isoDay) return "";
  const [y, m, d] = isoDay.split("-");
  const month = MONTHS[Number(m) - 1];
  if (precision === "year" || !month) return y ?? "";
  if (precision === "month") return `${month} ${y}`;
  return `${Number(d)} ${month} ${y}`;
}

const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export type FactSentenceInput = {
  claimType: ClaimType;
  accountName: string | null;
  personName: string | null;
  stage: DfrStage | null;
  eventDate: string | null;
  datePrecision: DatePrecision | null;
  value: Record<string, unknown>;
};

/** One sentence that says what the fact is, e.g. "Tagus Regional Guard has 3 DJI Dock 2 docks at Santarém." */
export function factSentence(f: FactSentenceInput): string {
  const who = f.accountName ?? f.personName ?? "This organisation";
  const when = plainDate(f.eventDate, f.datePrecision);
  const since = when ? ` (${when})` : "";
  const v = f.value;

  switch (f.claimType) {
    case "stage":
      return f.stage ? `${who} ${STAGE_PHRASE[f.stage]}${since}.` : `${who}: drone program stage${since}.`;
    case "dock_deployment": {
      const count = num(v.count);
      if (isUnknownDockVendor(v.vendor)) {
        const noun = text(v.model) ? `${text(v.model)} dock` : "dock";
        const qty = count ? `${count} ${noun}${count === 1 ? "" : "s"}` : `a ${noun}`;
        const at = text(v.site) ? ` at ${text(v.site)}` : "";
        return `${who} has ${qty}${at}${since} (vendor unknown).`;
      }
      const vendor = text(v.vendor);
      const model = text(v.model);
      // "DJI" + "DJI Dock 3" reads "DJI Dock 3", not "DJI DJI Dock 3".
      const what = (vendor && model && model.toLowerCase().startsWith(vendor.toLowerCase()) ? model : [vendor, model].filter(Boolean).join(" ")) || "drone";
      const site = text(v.site);
      const qty = count ? `${count} ${what} dock${count === 1 ? "" : "s"}` : `${what} docks`;
      return `${who} has ${qty}${site ? ` at ${site}` : ""}${since}.`;
    }
    case "person_role": {
      const role = text(v.roleTitle);
      const person = f.personName ?? "This person";
      const at = f.accountName ? ` at ${f.accountName}` : "";
      return role ? `${person} is ${role}${at}.` : `${person} has a role in the drone program${at}.`;
    }
    case "tender":
      return `${who} published a tender${text(v.title) ? `: ${text(v.title)}` : ""}${since}.`;
    case "grant":
      return `${who} has drone funding${text(v.programme) ? ` from ${text(v.programme)}` : ""}${since}.`;
    case "initiative":
      return `${who} is part of an initiative${text(v.title) ? `: ${text(v.title)}` : ""}${since}.`;
    case "waiver": {
      const ref = text(v.reference);
      const until = text(v.expires);
      return `${who} holds a ${text(v.authority) ?? "regulator"} waiver${ref ? ` ${ref}` : ""}${until ? ` (expires ${until})` : ""}.`;
    }
    case "appearance":
      return `${f.personName ?? who} appeared at an event${since}.`;
    case "membership":
      return `${f.personName ?? who} belongs to a community.`;
    default:
      return `${f.personName ?? who}: ${text(v.summary) ?? "profile note"}.`;
  }
}

export type ProofCounts = {
  label: Confidence;
  disputed: boolean;
  /** Distinct supporting origins by tier (copies already counted once). */
  supportingOrigins: { primary: number; strong: number; weak: number };
  /** Distinct Strong origins needed to confirm (rule 9.1 param). */
  strongOriginsToConfirm: number;
};

/** "What would make this proven", in one or two plain sentences. */
export function proofExplanation(p: ProofCounts): string {
  const { primary, strong, weak } = p.supportingOrigins;
  const need = Math.max(p.strongOriginsToConfirm - strong, 0);
  const tail = p.disputed ? " A weaker source disagrees; both quotes are shown below." : "";

  switch (p.label) {
    case "verified":
      return primary > 0
        ? `Proven by the agency's own source.${tail}`
        : `Proven by ${strong} independent trusted sources.${tail}`;
    case "likely":
      return `${strong} trusted source so far. The agency's own page, or ${need === 1 ? "one more independent trusted source" : `${need} more independent trusted sources`}, makes it proven.${tail}`;
    case "single_weak_source":
      return weak > 0
        ? `Only weak sources so far (${weak}). Find the agency's own page or trusted press.`
        : "No proof yet. Add a quote from a page.";
    case "sources_disagree":
      return "A source as strong as the best support says the opposite. Decide which is right on this page.";
  }
}
