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
