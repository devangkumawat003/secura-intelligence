import { z } from "zod";

/**
 * Rule 9.1 v2 (S-local-72): the tier a saved page gets, decided once, at save time (a `source_item` never changes).
 * Owner's page criteria (acceptance criteria 18 Nov 2026, group "page"):
 * - "Agency websites and press releases" → Primary: the agency says it itself. A page whose host is an agency's own
 *   domain (`account.domain` of an agency account, or a sub-domain of it) is Primary, whoever asked for the save.
 *   Shared ministry domains (police.hu, minv.sk, mvr.bg) serve several agencies: still the government speaking about
 *   its own units, so still Primary. Portal domains that host every body of a state (gov.ie, gov.pl, gov.uk) never
 *   count as one agency's own site (`notOwnDomains`).
 * - "Vendor and service-provider pages" (a DJI partner case study naming the agency) → `vendorTier` (Strong since v3,
 *   owner 19 Nov 2026): they count like news, never Primary, whatever was asked.
 * - Every other public page keeps the tier its save path asked for (a register feed Primary, a news search Strong,
 *   a person's "Who published this?" choice), but never below Strong.
 * v4 (S-local-81, owner decision 19 Nov 2026, replaces owner decision 9): nothing is Weak by default. A requested
 * Weak becomes Strong (`floor`); a page is Weak only on a host the owner lists in `weakHosts` (empty today), checked
 * first. A team note is Primary (signed by its author: one note alone verifies a fact). Pasted text and files are
 * floored like web pages. CRM carrier items stay Weak (they never prove a fact). An image takes its page's tier
 * (add_source_item; here it keeps the requested tier, which is its page's).
 * A Wayback Machine copy is judged by the address it archived.
 * Params live in `rule_version 'source_tiers'` (v4); the defaults below mirror the seed (parity test).
 * Mirrored in SQL by `source_tier_decision()` (tests/db/s-local-72-source-tiers.test.ts).
 */

export const SOURCE_TIERS = ["primary", "strong", "weak"] as const;
export type SourceTierName = (typeof SOURCE_TIERS)[number];

export const sourceTierParamsSchema = z.object({
  rank: z.object({ primary: z.number(), strong: z.number(), weak: z.number() }),
  /** Hosts (and their sub-domains) the owner has listed as Weak (S-local-81). The only way a page is Weak. */
  weakHosts: z.array(z.string()),
  /** Tier for a vendor, reseller or service-provider page. */
  vendorTier: z.enum(SOURCE_TIERS),
  /** Hosts (and their sub-domains) of drone makers, resellers and service providers. */
  vendorHosts: z.array(z.string()),
  /** Domains that are never one agency's own site, even when an account row carries them. */
  notOwnDomains: z.array(z.string()),
  /** Account kinds whose domain makes a page Primary. */
  ownDomainKinds: z.array(z.string()),
  /** A page is linked as a copy of an earlier one with the same text only when its text has at least this many bytes. */
  copyMinBytes: z.number().int().nonnegative(),
  /** …and only when no more than this many addresses share that text (more = a site shell, a cookie or login wall). */
  copyMaxUrls: z.number().int().positive(),
});
export type SourceTierParams = z.infer<typeof sourceTierParamsSchema>;

export const DEFAULT_SOURCE_TIER_PARAMS: SourceTierParams = {
  rank: { primary: 3, strong: 2, weak: 1 },
  weakHosts: [],
  vendorTier: "strong",
  vendorHosts: [
    "dji.com", "dji.de", "dji.nl", "skydio.com", "flocksafety.com", "brincdrones.com", "axon.com", "parrot.com",
    "autelrobotics.com", "percepto.co", "percepto.com", "azurdrones.com", "flytbase.com", "coptrz.com", "heliguy.com",
    "drone-parts-center.com", "dronshop.ro", "dronenerds.com", "advexure.com", "citymesh.com", "droniq.de",
    "greyarro.ws", "drone-malin.com", "drone-consult.com", "smartpatrol.nl", "skydata.fi", "overfly.me", "helivr.com",
    "milestonesys.com", "securiton.de", "hygglo.se", "sokfotograf.se", "carigon.se", "grupoacre.es",
  ],
  notOwnDomains: [
    "gov.ie", "gov.pl", "gov.uk", "gov.si", "gov.cy", "gov.gr", "gouv.fr", "service-public.fr", "overheid.nl",
    "facebook.com", "instagram.com", "linkedin.com", "youtube.com", "x.com", "twitter.com", "wikipedia.org",
    "google.com", "mynewsdesk.com", "presseportal.de", "web.archive.org",
  ],
  // S-local-102: a private security company's own site speaks for it, like an agency's.
  ownDomainKinds: ["agency", "enterprise"],
  copyMinBytes: 600,
  copyMaxUrls: 10,
};

const WAYBACK = /^https?:\/\/(?:www\.)?web\.archive\.org\/web\/\d+[a-z_]*\/(.+)$/i;

/** The host a page speaks for: lower case, no `www.`, no port; a Wayback copy → the archived address's host. */
export function sourceHost(url: string): string | null {
  let target = url.trim();
  const wb = WAYBACK.exec(target);
  if (wb?.[1]) {
    target = wb[1].replace(/^(https?):\/(?!\/)/i, "$1://");
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(target)) target = `http://${target}`;
  }
  const m = /^https?:\/\/(?:[^/@]*@)?([^/:?#]+)/i.exec(target);
  if (!m?.[1]) return null;
  const host = m[1].toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
  return host || null;
}

/** a.b.police.hu → [a.b.police.hu, b.police.hu, police.hu] (never the bare top-level domain). */
export function hostSuffixes(host: string): string[] {
  const parts = host.split(".");
  const out: string[] = [];
  for (let i = 0; i < parts.length - 1; i++) out.push(parts.slice(i).join("."));
  return out;
}

const matchesAny = (host: string, domains: Iterable<string>) => {
  const set = new Set([...domains].map((d) => d.toLowerCase()));
  return hostSuffixes(host).some((s) => set.has(s));
};

export type SourceTierReason = "weak_host" | "vendor" | "own_site" | "team_note" | "crm_record" | "crm" | "floor" | "requested";

export type SourceTierInput = {
  url: string;
  /** `web` and `video` are judged by their address; team notes, CRM and images by their kind; the rest by the floor. */
  captureKind: string;
  requested: SourceTierName;
  /** Domains of the accounts whose kind is in `ownDomainKinds` (lower case). */
  agencyDomains: Iterable<string>;
  params?: SourceTierParams;
};

export function decideSourceTier(input: SourceTierInput): { tier: SourceTierName; reason: SourceTierReason } {
  const params = input.params ?? DEFAULT_SOURCE_TIER_PARAMS;
  const kind = input.captureKind;
  if (kind === "team_note") return { tier: "primary", reason: "team_note" };
  // S-local-85 (owner, 19 Nov 2026): one FlytForce call or note is enough to make a fact Verified.
  if (kind === "crm_call" || kind === "crm_note") return { tier: "primary", reason: "crm_record" };
  if (kind === "crm") return { tier: "weak", reason: "crm" };
  if (kind === "image") return { tier: input.requested, reason: "requested" };
  const host = kind === "web" || kind === "video" ? sourceHost(input.url) : null;
  if (host) {
    if (matchesAny(host, params.weakHosts)) return { tier: "weak", reason: "weak_host" };
    if (matchesAny(host, params.vendorHosts)) return { tier: params.vendorTier, reason: "vendor" };
    const notOwn = new Set(params.notOwnDomains.map((d) => d.toLowerCase()));
    const own = [...input.agencyDomains].filter((d) => !notOwn.has(d.toLowerCase()));
    if (matchesAny(host, own)) return { tier: "primary", reason: "own_site" };
  }
  return input.requested === "weak" ? { tier: "strong", reason: "floor" } : { tier: input.requested, reason: "requested" };
}

/**
 * Rule 9.1 v2: a page whose cleaned text is byte-for-byte the same as an earlier saved page at another address is a
 * copy of it (one origin), unless the text is too short or shared by too many addresses to be one publication.
 */
export function isCopyCandidate(input: { textBytes: number | null; addressesWithText: number; params?: SourceTierParams }): boolean {
  const params = input.params ?? DEFAULT_SOURCE_TIER_PARAMS;
  if (input.textBytes === null || input.textBytes < params.copyMinBytes) return false;
  return input.addressesWithText >= 1 && input.addressesWithText < params.copyMaxUrls;
}

const DOCUMENT_PATH = /^https?:\/\/[^/]+\/.*\.(pdf|docx?|odt|rtf|xlsx?|pptx?)$/;

/**
 * Rule 9.1 v2 (S-local-72 part 2): a document address without its query and fragment, so the same PDF saved at
 * `…/x.pdf` and `…/x.pdf?v=260903` is one publication; null for any other address (a query often IS the page there:
 * `watch?v=`, `avis?q=`). SQL twin: `source_document_key()`.
 */
export function documentKey(normalizedUrl: string): string | null {
  const bare = (normalizedUrl.split("#")[0] ?? "").split("?")[0]?.toLowerCase() ?? "";
  return DOCUMENT_PATH.test(bare) ? bare : null;
}

export type PublicationLink = "same_text" | "earlier_version" | "same_document";
