import type { DockVendor, DockWords } from "./vocab";

/**
 * Docks a notice names, each with the notice's own words around it (true to
 * sources: a dock maker is shown only with the words that name it). A drone
 * maker without a dock word is not a dock: "DJI Matrice 30" is not "DJI Dock".
 * The first match per maker is kept.
 */
const PATTERNS: readonly { vendor: DockVendor; re: RegExp }[] = [
  { vendor: "DJI", re: /\bDJI\s+Dock(?:\s*[23])?\b|\bDJI\b[^.\n]{0,40}?\bDock\s*[23]?\b|\bMatrice\s*[34]D\b/i },
  { vendor: "Skydio", re: /\bSkydio\b[^.\n]{0,30}?\b(?:Dock|X10|R10|X2)\b/i },
  { vendor: "Flock Safety", re: /\bFlock\s+(?:Safety|Aerodome)\b|\bAerodome\b/i },
  { vendor: "BRINC", re: /\bBRINC\b/ },
  { vendor: "Axon", re: /\bAxon\s+(?:Air|Skybox|Dedrone)\b/i },
  { vendor: "Percepto", re: /\bPercepto\b/i },
  {
    vendor: "Dock (maker not named)",
    re: /\bdrone[- ]in[- ]a[- ]box\b|\bdocking[- ]station\b|\bdrone[- ]?(?:dock|hangar|port|station)s?\b|\bdroneport\b|\bdronestasjon\w*|\bdokkingstasjon\w*|\bdronehangar\w*|\bDrohnen(?:hangar|station|dock|box)\w*|\bstation d'accueil\b|\bestación de acoplamiento\b|\bdockningsstation\w*/i,
  },
];

const WINDOW = 70;

function around(text: string, index: number, length: number): string {
  const lineStart = text.lastIndexOf("\n", index) + 1;
  const lineEndRaw = text.indexOf("\n", index + length);
  const lineEnd = lineEndRaw === -1 ? text.length : lineEndRaw;
  const start = Math.max(lineStart, index - WINDOW);
  const end = Math.min(lineEnd, index + length + WINDOW);
  return text.slice(start, end).replace(/\s+/g, " ").trim();
}

export function findDockWords(text: string): DockWords[] {
  const out: DockWords[] = [];
  for (const p of PATTERNS) {
    const m = p.re.exec(text);
    if (m) out.push({ vendor: p.vendor, words: around(text, m.index, m[0].length) });
  }
  // A named maker makes the generic "dock" line redundant.
  return out.some((d) => d.vendor !== "Dock (maker not named)") ? out.filter((d) => d.vendor !== "Dock (maker not named)") : out;
}

export const isDjiDock = (d: readonly DockWords[]): boolean => d.some((x) => x.vendor === "DJI");
