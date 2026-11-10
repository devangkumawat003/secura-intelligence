import { isIP } from "node:net";

/**
 * SSRF guard for pasted URLs (P4): addresses a server-side fetch must never
 * reach. Pure, so it is table-tested; `fetch-page.ts` applies it to every
 * DNS answer and every redirect hop.
 */

type V4Range = { base: number; bits: number; label: string };

const v4 = (a: number, b: number, c: number, d: number) => ((a << 24) | (b << 16) | (c << 8) | d) >>> 0;

const BLOCKED_V4: readonly V4Range[] = [
  { base: v4(0, 0, 0, 0), bits: 8, label: "this network" },
  { base: v4(10, 0, 0, 0), bits: 8, label: "private" },
  { base: v4(100, 64, 0, 0), bits: 10, label: "carrier-grade NAT" },
  { base: v4(127, 0, 0, 0), bits: 8, label: "loopback" },
  { base: v4(169, 254, 0, 0), bits: 16, label: "link-local (incl. cloud metadata)" },
  { base: v4(172, 16, 0, 0), bits: 12, label: "private" },
  { base: v4(192, 0, 0, 0), bits: 24, label: "IETF protocol assignments" },
  { base: v4(192, 0, 2, 0), bits: 24, label: "documentation" },
  { base: v4(192, 168, 0, 0), bits: 16, label: "private" },
  { base: v4(198, 18, 0, 0), bits: 15, label: "benchmarking" },
  { base: v4(198, 51, 100, 0), bits: 24, label: "documentation" },
  { base: v4(203, 0, 113, 0), bits: 24, label: "documentation" },
  { base: v4(224, 0, 0, 0), bits: 4, label: "multicast" },
  { base: v4(240, 0, 0, 0), bits: 4, label: "reserved / broadcast" },
];

/** "10.1.2.3" → 32-bit number, or null when not a dotted IPv4. */
export function parseIPv4(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = n * 256 + v;
  }
  return n >>> 0;
}

/** IPv6 text → 8 sixteen-bit groups (handles "::" and an embedded IPv4 tail). */
export function parseIPv6(ip: string): number[] | null {
  let text = ip.toLowerCase();
  const zone = text.indexOf("%");
  if (zone !== -1) text = text.slice(0, zone);
  if (isIP(text) !== 6) return null;

  let tail: number[] = [];
  const lastColon = text.lastIndexOf(":");
  const maybeV4 = text.slice(lastColon + 1);
  if (maybeV4.includes(".")) {
    const n = parseIPv4(maybeV4);
    if (n === null) return null;
    tail = [n >>> 16, n & 0xffff];
    text = text.slice(0, lastColon + 1) + "0"; // placeholder group, replaced below
  }

  const halves = text.split("::");
  if (halves.length > 2) return null;
  const toGroups = (s: string) => (s === "" ? [] : s.split(":").map((g) => parseInt(g, 16)));
  const head = toGroups(halves[0] ?? "");
  const rest = halves.length === 2 ? toGroups(halves[1] ?? "") : [];
  if (tail.length) {
    // Drop the placeholder group we appended for the IPv4 tail.
    if (halves.length === 2) rest.pop();
    else head.pop();
  }
  const fill = 8 - head.length - rest.length - tail.length;
  if (fill < 0 || (halves.length === 1 && fill !== 0)) return null;
  const groups = [...head, ...Array<number>(fill).fill(0), ...rest, ...tail];
  return groups.length === 8 && groups.every((g) => Number.isInteger(g) && g >= 0 && g <= 0xffff) ? groups : null;
}

function blockedV4Reason(n: number): string | null {
  for (const r of BLOCKED_V4) {
    const mask = r.bits === 0 ? 0 : (~0 << (32 - r.bits)) >>> 0;
    if ((n & mask) >>> 0 === r.base) return r.label;
  }
  return null;
}

function blockedV6Reason(g: number[]): string | null {
  const [g0 = 0, g1 = 0, g2 = 0, g3 = 0, g4 = 0, g5 = 0, g6 = 0, g7 = 0] = g;
  const zeroHead = g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0;
  if (zeroHead && g5 === 0 && g6 === 0 && g7 === 0) return "unspecified";
  if (zeroHead && g5 === 0 && g6 === 0 && g7 === 1) return "loopback";
  // IPv4-mapped (::ffff:a.b.c.d) and IPv4-compatible (::a.b.c.d): judge the IPv4 address.
  if (zeroHead && (g5 === 0xffff || g5 === 0)) return blockedV4Reason(((g6 << 16) | g7) >>> 0);
  // NAT64 well-known prefix 64:ff9b::/96 embeds an IPv4 address.
  if (g0 === 0x64 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return blockedV4Reason(((g6 << 16) | g7) >>> 0);
  }
  if ((g0 & 0xfe00) === 0xfc00) return "unique local (fc00::/7)";
  if ((g0 & 0xffc0) === 0xfe80) return "link-local (fe80::/10)";
  if ((g0 & 0xffc0) === 0xfec0) return "site-local (deprecated)";
  if ((g0 & 0xff00) === 0xff00) return "multicast";
  if (g0 === 0x2001 && g1 === 0x0db8) return "documentation";
  return null;
}

/**
 * Why an address must not be fetched ("loopback", "private", …), or null
 * when it is a public address. Anything that is not an IP is refused.
 */
export function blockedAddressReason(address: string): string | null {
  const bare = address.startsWith("[") && address.endsWith("]") ? address.slice(1, -1) : address;
  const kind = isIP(bare.split("%")[0] ?? "");
  if (kind === 4) {
    const n = parseIPv4(bare);
    return n === null ? "not an IP address" : blockedV4Reason(n);
  }
  if (kind === 6) {
    const g = parseIPv6(bare);
    return g === null ? "not an IP address" : blockedV6Reason(g);
  }
  return "not an IP address";
}

export const isBlockedAddress = (address: string) => blockedAddressReason(address) !== null;
