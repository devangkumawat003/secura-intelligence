/**
 * Which companies on Secura's own website count as partners (owner, 18 Nov 2026): "websites partner page and the software
 * integrations page those are our partners also from the hardware page on website only the drones, docks, ground robots
 * count as partners".
 *
 * 1. Software integrations: the hover labels of https://secura.flytbase.com/integrations ("Name · Category", parsed by
 *    parseIntegrationLabels) whose category is one of SOFTWARE_CATEGORIES. Hardware categories (CCTV cameras, sensors,
 *    Drones, Docks, Robots) and "Secura add-ons" (FlytBase itself) are not software partners.
 * 2. Hardware makers: from https://secura.flytbase.com/supported-hardware only the Drones, Docks and Robots lists
 *    ("Ground Robots" on screen). The lists live in the page's embedded Next.js data
 *    (`self.__next_f.push([1,"…"])`, `{"id":"docks","name":"Docks",…,"items":[{"brand":…,"name":…}]}`), which our
 *    cleaner drops, so they are saved as pasted text with the page address, one "<brand> · <model>" line per item under
 *    the list name. Each maker's mention is its brand word in that text.
 */

/** The integrations page's software categories (owner, 18 Nov 2026), exactly as the hover labels write them. */
export const SOFTWARE_CATEGORIES = ["Live streaming", "Dispatch (CAD)", "Alarms", "UTMs", "Detect and avoid", "Flight safety", "Flight logs", "Data processing"] as const;

export function isSoftwareCategory(category: string): boolean {
  return (SOFTWARE_CATEGORIES as readonly string[]).includes(category.trim());
}

/** The hardware page's lists whose makers are partners: its data ids, and the words the notes use. */
export const PARTNER_HARDWARE_LISTS = [
  { id: "drones", notes: "Drones" },
  { id: "docks", notes: "Docks" },
  { id: "robots", notes: "Ground robots" },
] as const;

export type HardwareItem = { brand: string; name: string };
export type HardwareList = { id: string; name: string; items: HardwareItem[] };

const PUSH = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;

/** The page's embedded Next.js data as one string (each pushed chunk is a JSON string literal). */
export function flightTextFromHtml(html: string): string {
  let out = "";
  for (const m of html.matchAll(PUSH)) {
    try {
      out += JSON.parse(m[1] ?? '""') as string;
    } catch {
      // A chunk that is not a plain JSON string is skipped; the lists we read are plain strings.
    }
  }
  return out;
}

/** The JSON array that opens at `start` (a "["), strings respected; null if it never closes. */
function arrayAt(s: string, start: number): string | null {
  let depth = 0;
  let inStr = false;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (inStr) {
      if (c === "\\") i++;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "[") depth++;
    else if (c === "]" && --depth === 0) return s.slice(start, i + 1);
  }
  return null;
}

/** The named lists of the hardware page's data, in the order asked; a list not found is left out. */
export function hardwareListsFromFlight(flight: string, ids: readonly string[]): HardwareList[] {
  const out: HardwareList[] = [];
  for (const id of ids) {
    const head = new RegExp(`\\{"id":"${id.replace(/[^a-z0-9-]/gi, "")}","name":"((?:[^"\\\\]|\\\\.)*)"`).exec(flight);
    if (!head) continue;
    const itemsAt = flight.indexOf('"items":[', head.index);
    if (itemsAt < 0) continue;
    const arr = arrayAt(flight, itemsAt + '"items":'.length);
    if (!arr) continue;
    let raw: unknown;
    try {
      raw = JSON.parse(arr);
    } catch {
      continue;
    }
    const items = (Array.isArray(raw) ? raw : [])
      .map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {}))
      .filter((x) => typeof x.brand === "string" && typeof x.name === "string")
      .map((x) => ({ brand: String(x.brand).trim(), name: String(x.name).trim() }));
    out.push({ id, name: JSON.parse(`"${head[1] ?? ""}"`) as string, items });
  }
  return out;
}

/** The pasted text saved for the hardware page: title, address, then per list its name and "<brand> · <model>" lines. */
export function hardwareText(title: string, url: string, lists: HardwareList[]): string {
  const blocks = lists.map((l) => [l.name, ...l.items.map((i) => `${i.brand} · ${i.name}`)].join("\n"));
  return `${title}\n${url}\n\n${blocks.join("\n\n")}`;
}

export type HardwareMaker = {
  brand: string;
  /** The list names the maker appears in, in page order ("Drones", "Docks"). */
  lists: string[];
  /** Its models, page words. */
  models: string[];
  /** The first "<brand> · <model>" line, the quote its mention comes from. */
  line: string;
};

/**
 * One maker per brand from the saved hardware text, lists merged (DJI is in Drones and Docks). A brand of "—" (no maker
 * given) is not a maker. `listNames` are the list headings as saved.
 */
export function parseHardwareText(text: string, listNames: readonly string[]): { makers: HardwareMaker[]; unparsed: string[] } {
  const makers = new Map<string, HardwareMaker>();
  const unparsed: string[] = [];
  let list: string | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (listNames.includes(line)) { list = line; continue; }
    const at = line.indexOf(" · ");
    if (!list || at <= 0) { unparsed.push(line); continue; }
    const brand = line.slice(0, at).trim();
    const model = line.slice(at + 3).trim();
    if (!brand || !model || brand === "—") { unparsed.push(line); continue; }
    const seen = makers.get(brand.toLowerCase());
    if (seen) {
      if (!seen.lists.includes(list)) seen.lists.push(list);
      if (!seen.models.includes(model)) seen.models.push(model);
      continue;
    }
    makers.set(brand.toLowerCase(), { brand, lists: [list], models: [model], line });
  }
  return { makers: [...makers.values()], unparsed };
}
