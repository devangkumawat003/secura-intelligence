/**
 * Dock products, the aircraft that fly from them, and the drones and systems that are NOT docks (owner, 18 Nov 2026:
 * "we care more about docks, especially DJI Docks"; "add DJI Dock 4"; "increase this list so things are better
 * identified when the model name is there"). One list for the answer check (extraction), the stage scope (claims),
 * auto-accept and the image reader. Pure. Extended only by a person.
 *
 * Product facts checked on the web, 18 Nov 2026:
 * - DJI Dock (1st generation) flies the Matrice 30 / 30T Dock Version.
 * - DJI Dock 2 flies only the Matrice 3D / 3TD.
 * - DJI Dock 3 flies the Matrice 4D / 4TD. The 4D / 4TD are ALSO sold without a dock ("Standalone Combo" with the
 *   RC Plus 2 controller, "fly today, upgrade to Dock 3 later"), so the aircraft name alone does not prove a dock.
 * - DJI Dock 4 (launched 14 Oct 2026) flies only the Matrice 5TD, "engineered exclusively for DJI Dock 4". There is no
 *   Matrice 5D. The Matrice 5T is a separate hand-flown thermal drone.
 */

export type DockProductKind =
  /** A DJI dock. */
  | "dji_dock"
  /** An aircraft that flies from a DJI dock (`dock` names which). */
  | "dji_dock_aircraft"
  /** A dock from another maker (competitors included). */
  | "other_dock"
  /** A hand-flown DJI drone: never a dock. */
  | "dji_drone"
  /** Another aircraft (fixed-wing, helicopter drone, another maker's drone): never a dock. */
  | "other_aircraft"
  /** A system that detects or stops other people's drones: never a dock. */
  | "counter_drone";

export type DockProduct = {
  name: string;
  maker: string;
  kind: DockProductKind;
  /** Lower-case spellings, matched as whole words; spaces and hyphens between parts are optional. */
  aliases: readonly string[];
  /** dji_dock_aircraft: the DJI dock it flies from. */
  dock?: string;
  /** dji_dock_aircraft: also sold to fly without a dock, so its name alone does not prove one. */
  soldWithoutDock?: boolean;
};

const P = (name: string, maker: string, kind: DockProductKind, aliases: string[], extra: Partial<DockProduct> = {}): DockProduct => ({ name, maker, kind, aliases, ...extra });

export const DOCK_PRODUCTS: readonly DockProduct[] = [
  // ---- DJI docks
  P("DJI Dock 4", "DJI", "dji_dock", ["dji dock 4", "dock 4"]),
  P("DJI Dock 3", "DJI", "dji_dock", ["dji dock 3", "dock 3"]),
  P("DJI Dock 2", "DJI", "dji_dock", ["dji dock 2", "dock 2"]),
  P("DJI Dock", "DJI", "dji_dock", ["dji dock 1", "dji dock", "dji docks", "dji's dock", "djis dock"]),
  // ---- aircraft that fly from a DJI dock
  P("Matrice 5TD", "DJI", "dji_dock_aircraft", ["dji matrice 5td", "matrice 5td", "m5td"], { dock: "DJI Dock 4" }),
  P("Matrice 4TD", "DJI", "dji_dock_aircraft", ["dji matrice 4td", "matrice 4td", "m4td"], { dock: "DJI Dock 3", soldWithoutDock: true }),
  P("Matrice 4D", "DJI", "dji_dock_aircraft", ["dji matrice 4d", "matrice 4d", "m4d"], { dock: "DJI Dock 3", soldWithoutDock: true }),
  P("Matrice 3TD", "DJI", "dji_dock_aircraft", ["dji matrice 3td", "matrice 3td", "mavic 3td", "m3td"], { dock: "DJI Dock 2" }),
  P("Matrice 3D", "DJI", "dji_dock_aircraft", ["dji matrice 3d", "matrice 3d", "mavic 3d", "m3d"], { dock: "DJI Dock 2" }),
  P("Matrice 30 Dock Version", "DJI", "dji_dock_aircraft", ["matrice 30 dock version", "matrice 30t dock version", "m30 dock version", "m30t dock version", "m30 dock", "m30t dock"], { dock: "DJI Dock" }),
  // ---- other makers' docks (kept as evidence; never a lead: decision 2)
  P("Skydio Dock", "Skydio", "other_dock", ["skydio dock for x10", "skydio x10 dock", "skydio x2 dock", "skydio dock", "x10 dock", "dock for x10"]),
  P("Flock Aerodome", "Flock Safety", "other_dock", ["flock aerodome", "aerodome"]),
  P("BRINC Responder", "BRINC", "other_dock", ["brinc responder", "brinc station", "responder station"]),
  P("Percepto Air Max", "Percepto", "other_dock", ["percepto air max", "percepto base", "percepto"]),
  P("Airobotics", "Airobotics", "other_dock", ["airobotics optimus", "airobotics"]),
  P("Skeyetech", "Azur Drones", "other_dock", ["skeyetech", "azur drones"]),
  P("Heisha dock", "Heisha", "other_dock", ["heisha d80", "heisha d135", "heisha dock", "heisha"]),
  P("Hextronics dock", "Hextronics", "other_dock", ["hextronics atlas", "hextronics"]),
  P("Sunflower Hive", "Sunflower Labs", "other_dock", ["sunflower hive", "sunflower labs"]),
  P("Nokia Drone Networks", "Nokia", "other_dock", ["nokia drone networks", "nokia drone-in-a-box"]),
  P("DroneSentry", "Asylon", "other_dock", ["asylon dronesentry", "dronesentry"]),
  P("Easy Aerial SAMS", "Easy Aerial", "other_dock", ["easy aerial"]),
  P("American Robotics Scout", "American Robotics", "other_dock", ["american robotics"]),
  P("Autel EVO Nest", "Autel", "other_dock", ["autel evo nest", "evo nest", "autel nest", "autel dock"]),
  P("Infinit Drones Dock M400", "Infinit Drones", "other_dock", ["infinit drones dock", "dock m400"]),
  // ---- hand-flown DJI drones: NOT docks
  P("DJI Matrice 5T", "DJI", "dji_drone", ["matrice 5t", "m5t"]),
  P("DJI Matrice 4T / 4E", "DJI", "dji_drone", ["matrice 4t", "matrice 4e", "matrice 4", "m4t", "m4e"]),
  P("DJI Matrice 400", "DJI", "dji_drone", ["matrice 400", "m400"]),
  P("DJI Matrice 350 / 300", "DJI", "dji_drone", ["matrice 350 rtk", "matrice 350", "matrice 300 rtk", "matrice 300", "m350 rtk", "m350", "m300 rtk", "m300"]),
  P("DJI Matrice 30", "DJI", "dji_drone", ["matrice 30t", "matrice 30", "m30t", "m30"]),
  P("DJI Matrice 200 / 210", "DJI", "dji_drone", ["matrice 210", "matrice 200", "m210", "m200"]),
  P("DJI Mavic", "DJI", "dji_drone", ["mavic 3 enterprise", "mavic 3 thermal", "mavic 3t", "mavic 3e", "mavic 3m", "mavic 2 enterprise", "mavic 2 zoom", "mavic 4", "mavic 3", "mavic 2", "mavic pro", "mavic"]),
  P("DJI Mini / Air / Avata", "DJI", "dji_drone", ["mini 5 pro", "mini 4 pro", "mini 3 pro", "mini 2", "air 3s", "air 3", "air 2s", "avata 2", "avata"]),
  P("DJI Phantom / Inspire", "DJI", "dji_drone", ["phantom 4", "phantom", "inspire 3", "inspire 2", "inspire"]),
  P("DJI Agras / FlyCart", "DJI", "dji_drone", ["agras", "flycart 30", "flycart"]),
  // ---- other aircraft: NOT docks
  P("Schiebel Camcopter", "Schiebel", "other_aircraft", ["camcopter s-100", "camcopter", "s-100"]),
  P("Tekever AR", "Tekever", "other_aircraft", ["tekever ar5", "tekever ar3", "ar5 evo", "ar3 evo"]),
  P("Skydio X10 / X2", "Skydio", "other_aircraft", ["skydio x10", "skydio x2", "skydio 2"]),
  P("Autel EVO", "Autel", "other_aircraft", ["autel evo max", "autel evo", "evo max 4t", "evo ii"]),
  P("Parrot Anafi", "Parrot", "other_aircraft", ["parrot anafi", "anafi"]),
  P("Fixed-wing mapping drone", "various", "other_aircraft", ["wingtra", "ebee", "trinity f90", "quantum trinity", "quantum vector"]),
  // ---- systems that detect or stop other people's drones: NOT docks
  P("Counter-drone system", "various", "counter_drone", ["skywall", "dedrone", "aeroscope", "droneshield", "dronegun", "enforceair", "d-fend", "drone detection", "anti-drone", "counter-drone", "counter-uas", "c-uas"]),
];

/**
 * Companies that run drone flights, networks or services, or resell drones: never the dock maker, even when a page
 * names them next to a dock (their docks are usually DJI's or another maker's).
 */
export const DOCK_SERVICE_COMPANIES: readonly string[] = [
  "citymesh", "skyflow", "aeromedia", "skeydrone", "nordic unmanned", "everdrone", "droniq", "unifly", "droneland", "drone-parts-center",
  "dpc", "heliguy", "coptrz", "drone nerds", "dronenerds", "dslrpros", "advexure", "manna", "zipline", "wing", "sky-watch", "drone4d",
  "promaksa", "aerocam", "dronpro", "idroneproject", "dronai", "copter.bg", "koningdrone", "drone-consult",
];

const foldText = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[’']/g, "'");
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** "dock 3" matches "dock 3", "dock3", "dock-3"; "m4td" matches "m4td", "m4 td", "m4-td"; whole words only. */
function aliasPattern(alias: string): RegExp {
  const parts = alias.split(/\s+/).flatMap((w) => w.split(/(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/));
  return new RegExp(`(^|[^\\p{L}\\p{N}])${parts.map(escape).join("[\\s-]?")}(?=[^\\p{L}\\p{N}]|$)`, "u");
}
const MATCHERS = DOCK_PRODUCTS.flatMap((p) => p.aliases.map((a) => ({ product: p, alias: a, re: aliasPattern(a) }))).sort((x, y) => y.alias.length - x.alias.length);

/**
 * Every product named in `text`, in the order the text names them, without repeats. Longer spellings are matched
 * first, so "DJI Dock 3" wins over "DJI Dock" and "Matrice 4TD" over "Matrice 4T"; each stretch of text is used once.
 */
export function productsIn(text: string): DockProduct[] {
  let t = foldText(text);
  const hits: { product: DockProduct; at: number }[] = [];
  for (const m of MATCHERS) {
    const re = new RegExp(m.re.source, "gu");
    for (let hit = re.exec(t); hit; hit = re.exec(t)) {
      const start = hit.index + hit[1]!.length; // safe: group 1 always matches (possibly empty)
      const end = hit.index + hit[0].length;
      hits.push({ product: m.product, at: start });
      // Blank the matched stretch so a shorter spelling inside it cannot match again.
      t = t.slice(0, start) + " ".repeat(end - start) + t.slice(end);
    }
  }
  const out: DockProduct[] = [];
  for (const h of hits.sort((x, y) => x.at - y.at)) if (!out.includes(h.product)) out.push(h.product);
  return out;
}

/** The product a model value names (its longest match), or null. */
export const productOf = (value: string): DockProduct | null => productsIn(value)[0] ?? null;

/** True when `name` is a service company or reseller, not a dock maker. */
export function isDockServiceCompany(name: string): boolean {
  const t = foldText(name).trim();
  return DOCK_SERVICE_COMPANIES.some((c) => aliasPattern(c).test(t));
}

/**
 * Owner decision, 19 Nov 2026 (replaces the 11 Nov rule "a DJI dock-only aircraft counts as a dock"): "don't treat dock
 * aircraft as docks; [a dock] should have the name dock or dock-related words". An aircraft name (Matrice 3TD, M4TD,
 * M5TD…) never proves a dock by itself; it still tells WHICH maker's dock it is when the words also name a dock
 * (`namesDockMaker`).
 */
export const DOCK_AIRCRAFT_PROVES_DOCK = false;

/** True when the product, by itself, says there is a dock: a dock product (DJI's or another maker's), never an aircraft. */
export function provesDock(p: DockProduct): boolean {
  if (p.kind === "dji_dock" || p.kind === "other_dock") return true;
  if (p.kind === "dji_dock_aircraft") return DOCK_AIRCRAFT_PROVES_DOCK;
  return false;
}

/**
 * True when the product tells whose dock it is: a dock, or an aircraft that flies only from that maker's dock ("a DJI
 * Dock 2 with the Matrice 3TD" → DJI). Used for the maker only, once other words name the dock (owner, 19 Nov 2026).
 */
export const namesDockMaker = (p: DockProduct): boolean => provesDock(p) || p.kind === "dji_dock_aircraft";

/** The dock product spellings (docks only, owner 19 Nov 2026), for the stage scope's word list. */
export const DOCK_PRODUCT_WORDS: readonly string[] = DOCK_PRODUCTS.filter(provesDock).flatMap((p) => p.aliases);

/**
 * A drone INSTALLED at a fixed place is a docked drone: nobody installs a hand-flown drone. Seen on accepted dock
 * facts, 18 Nov 2026, that name no dock word: Belgian fire zones ("Citymesh installeerde vier drones … in Affligem",
 * "de drones zijn strategisch geplaatst in …", "de installatie van drones op vier strategische locaties"), Polish
 * mountain rescue ("Drony zainstalowane przy schronisku …"). Confirmed by the owner, 18 Nov 2026 ("we can keep these things"). Kept apart
 * from the dock-word list so each phrase can be judged on its own. Only "installed / placed / installation" next to a drone word.
 */
export const INSTALLED_DRONE_PATTERNS: readonly RegExp[] = [
  // "installed on our drones" is software or a camera on a drone, not a drone installed at a place.
  /\b(?:install(?:ed|s|ing)?|placed|mounted|permanently stationed)\s+(?!(?:on|onto|in|into|aboard)\b)(?:\w+\s+){0,3}drones?\b/i,
  /\bdrones?\s+(?:\w+\s+){0,2}(?:installed|mounted|permanently stationed)\b/i,
  /\binstallation\s+of\s+(?:\w+\s+){0,2}drones?\b/i,
  /\b(?:ge[iï]nstalleerd|installeerde|installeert|geplaatst|geïnstalleerde)\b.{0,60}\bdrones?\b|\bdrones?\b.{0,60}\b(?:ge[iï]nstalleerd|geplaatst)\b/i,
  /\binstallatie\s+van\s+(?:\w+\s+){0,2}drones?\b/i,
  /\bdrones?\s+(?:\w+\s+){0,2}install[ée]s?\b|\binstall(?:é|e)s?\s+(?:\w+\s+){0,2}drones?\b/i,
  /\b(?:installierte|fest installierte|montierte)\s+(?:\w+\s+){0,2}drohnen?\b|\bdrohnen?\s+(?:\w+\s+){0,3}installiert\b/i,
  /\bdrony?\s+zainstalowan[eya]\b|\bzainstalowan[eya]\s+(?:\w+\s+){0,2}dron[yów]*\b/i,
];

/** True when the words describe a drone installed at a fixed place. */
export const describesInstalledDrone = (words: string) => INSTALLED_DRONE_PATTERNS.some((p) => p.test(words));
