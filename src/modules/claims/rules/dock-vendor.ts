import { namesDockMaker, productOf, productsIn, type DockProduct } from "@/shared/dock-models";
import { foldName } from "@/shared/name-fold";

/**
 * Dock vendor (owner, 3 Nov 2026): a page can prove a drone-in-a-box exists
 * without naming who makes it. The dock is then recorded with the vendor
 * **Unknown** (chosen by a person, like a stage), never guessed. When the
 * saved page names a vendor outside the suggestion's quote, a person can pick
 * it from the vendors found on that page; the sentence naming it becomes a
 * second proof on the same page.
 *
 * Unknown is never DJI: it can't make a lead (rule 9.12) and scores like any
 * proven non-DJI dock (Fit + Intent: a non-DJI dock signal).
 */
export const DOCK_VENDOR_UNKNOWN = "Unknown";

export const isUnknownDockVendor = (vendor: unknown): boolean =>
  typeof vendor === "string" && vendor.trim().toLowerCase() === DOCK_VENDOR_UNKNOWN.toLowerCase();

/**
 * Dock and drone-in-a-box vendors we look for on a saved page. Spelling as the
 * vendor writes it; matched as whole words, ignoring case.
 */
export const KNOWN_DOCK_VENDORS = [
  "DJI",
  "Skydio",
  "Flock Safety",
  "BRINC",
  "Axon",
  "Citymesh",
  "Nokia",
  "Parrot",
  "Percepto",
  "Azur Drones",
  "Sunflower Labs",
  "DroneMatrix",
  "Hextronics",
  "Heisha",
  "Airobotics",
] as const;

export type VendorMention = { vendor: string; words: string };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The vendors a page names, each with the sentence that names it (first
 * occurrence; at most 400 characters, cut at sentence ends or line breaks).
 * Pure: the caller passes the saved page text.
 */
export function vendorMentions(text: string, vendors: readonly string[] = KNOWN_DOCK_VENDORS): VendorMention[] {
  const out: VendorMention[] = [];
  for (const vendor of vendors) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(vendor)}(?![\\p{L}\\p{N}])`, "iu");
    const m = re.exec(text);
    if (!m) continue;
    const before = text.slice(0, m.index);
    const startCut = Math.max(before.lastIndexOf(". "), before.lastIndexOf("\n"), before.lastIndexOf("! "), before.lastIndexOf("? "));
    let start = startCut >= 0 ? startCut + 1 : 0;
    const rest = text.slice(m.index);
    const endRel = rest.search(/[.!?](\s|$)|\n/);
    let end = endRel >= 0 ? m.index + endRel + 1 : text.length;
    if (end - start > 400) {
      start = Math.max(start, m.index - 150);
      end = Math.min(end, m.index + vendor.length + 150);
    }
    const words = text.slice(start, end).trim();
    if (words) out.push({ vendor, words });
  }
  return out;
}

// ---------------------------------------------------------------------------
// The maker of THIS dock (remediation plan Phase 3 item 2, 19 Nov 2026)
// ---------------------------------------------------------------------------

/** Rule params (`rule_version 'proof_quote'`, S-local-68): how far from the dock's words a maker sentence may be. */
export type DockMakerParams = { dockMakerWindowChars: number };
export const DEFAULT_DOCK_MAKER_PARAMS: DockMakerParams = { dockMakerWindowChars: 300 };

/** Where the dock's own words sit on the page (offsets in the page text, from the quote check). */
export type TextSpan = { start: number; end: number };

export type DockMakerContext = {
  /** The dock fact's own words on the page (its maker, model, count and site rows). */
  anchors: readonly TextSpan[];
  /** The dock model the fact names, when it names one ("Dock 3", "Matrice 3TD"). */
  model?: string | null;
  /** This agency's names and the dock's site: a sentence naming one of them is about this dock. */
  names?: readonly (string | null | undefined)[];
};

const foldPlain = (s: string) => foldName(s);

/** The page's sentences with their offsets (cut like `vendorMentions`: sentence ends and line breaks). */
function sentencesOf(text: string): TextSpan[] {
  const out: TextSpan[] = [];
  const re = /[.!?](?=\s|$)|\n/g;
  let start = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const end = m.index + (m[0] === "\n" ? 0 : 1);
    if (text.slice(start, end).trim()) out.push({ start, end });
    start = m.index + 1;
  }
  if (text.slice(start).trim()) out.push({ start, end: text.length });
  return out.map((s) => {
    // Trim the span to its words.
    const raw = text.slice(s.start, s.end);
    const lead = raw.length - raw.trimStart().length;
    return { start: s.start + lead, end: s.start + raw.trimEnd().length };
  });
}

/**
 * Dock products (docks and dock-only aircraft) made by `vendor` that `words` name. For the MAKER only: an aircraft
 * says whose dock it is, never that there is a dock (owner, 19 Nov 2026; the dock itself is checked in extraction).
 */
function makersDockProducts(words: string, vendor: string): DockProduct[] {
  const v = foldPlain(vendor);
  return productsIn(words).filter((p) => namesDockMaker(p) && foldPlain(p.maker) === v);
}

/** True when a named product and the fact's model are the same dock (a dock and the aircraft that flies from it count). */
function sameDockProduct(p: DockProduct, model: DockProduct | null): boolean {
  if (!model || !namesDockMaker(model)) return true;
  return p.name === model.name || p.dock === model.name || model.dock === p.name || (!!p.dock && p.dock === model.dock);
}

/**
 * True when the words themselves name a dock product of this maker ("the Matrice 3TD on the roof" → DJI), so the
 * maker is stated without its name being written.
 */
export function wordsNameMakersDock(words: string, vendor: string, model?: string | null): boolean {
  const m = model ? productOf(model) : null;
  return makersDockProducts(words, vendor).some((p) => sameDockProduct(p, m));
}

const vendorRe = (vendor: string) => new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(vendor)}(?![\\p{L}\\p{N}])`, "iu");

/** Characters between two spans (0 when they overlap). */
const gap = (a: TextSpan, b: TextSpan) => Math.max(0, Math.max(a.start, b.start) - Math.min(a.end, b.end));

/**
 * The sentence that names `vendor` as the maker of THIS dock, or null (then the maker is "Unknown": owner, 11 Nov
 * 2026). Owner decision 25 kept a maker named elsewhere on the page; this rule keeps it only when its sentence is
 * about the same dock, never the first "DJI" anywhere (an advert, another agency, a ban story):
 * 1. the sentence names a dock product of that maker (DJI Dock 1–4, M30 Dock Version, Matrice 3D/3TD, 4D/4TD, 5TD)
 *    that is the fact's model when it gives one; or
 * 2. it is within `dockMakerWindowChars` of the dock's own words, with no blank line between (same paragraph); or
 * 3. it names this agency or the dock's site.
 * The nearest such sentence to the dock's words wins. Pure; the caller locates the anchors on the page.
 */
export function dockMakerSentence(
  text: string,
  vendor: string,
  ctx: DockMakerContext,
  params: DockMakerParams = DEFAULT_DOCK_MAKER_PARAMS,
): VendorMention | null {
  const v = vendor.trim();
  if (!v || isUnknownDockVendor(v)) return null;
  const known = KNOWN_DOCK_VENDORS.find((k) => k.toLowerCase() === v.toLowerCase()) ?? v;
  const re = vendorRe(known);
  const model = ctx.model ? productOf(ctx.model) : null;
  const names = (ctx.names ?? []).map((n) => (n ? foldPlain(n) : "")).filter((n) => n.length >= 3);
  const distance = (s: TextSpan) => (ctx.anchors.length ? Math.min(...ctx.anchors.map((a) => gap(a, s))) : Number.POSITIVE_INFINITY);
  let best: { s: TextSpan; d: number } | null = null;
  for (const s of sentencesOf(text)) {
    const words = text.slice(s.start, s.end);
    const products = makersDockProducts(words, known);
    if (!re.test(words) && products.length === 0) continue;
    const d = distance(s);
    const nearAnchor =
      ctx.anchors.some((a) => {
        if (gap(a, s) > params.dockMakerWindowChars) return false;
        const between = text.slice(Math.min(a.end, s.end), Math.max(a.start, s.start));
        return !/\n[ \t]*\n/.test(between);
      });
    const namesDock = products.some((p) => sameDockProduct(p, model));
    const folded = foldPlain(words);
    const namesUs = names.some((n) => ` ${folded} `.includes(` ${n} `));
    if (!(namesDock || nearAnchor || namesUs)) continue;
    if (!best || d < best.d) best = { s, d };
  }
  if (!best) return null;
  let { start, end } = best.s;
  if (end - start > 400) {
    const at = text.slice(start, end).search(re);
    const centre = start + Math.max(0, at);
    start = Math.max(start, centre - 150);
    end = Math.min(end, centre + known.length + 150);
  }
  const words = text.slice(start, end).trim();
  return words ? { vendor: known, words } : null;
}

/**
 * The makers whose sentence on the page is about this dock (`dockMakerSentence`), for the review screen's vendor
 * proof. Same shape as `vendorMentions`.
 */
export function dockMakerMentions(text: string, ctx: DockMakerContext, params: DockMakerParams = DEFAULT_DOCK_MAKER_PARAMS, vendors: readonly string[] = KNOWN_DOCK_VENDORS): VendorMention[] {
  return vendors.flatMap((v) => {
    const m = dockMakerSentence(text, v, ctx, params);
    return m ? [m] : [];
  });
}
