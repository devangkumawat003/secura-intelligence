import "server-only";
import { lookup as dnsLookup } from "node:dns/promises";
import http, { type IncomingMessage } from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import zlib from "node:zlib";
import { contentHash } from "../../rules/content-hash";
import { normalizeUrl } from "../../rules/url";
import { extractHtmlPage, extractPlainText, type ExtractedPage } from "./extract";
import { blockedAddressReason } from "./ip-ranges";

/**
 * SSRF-safe fetch of a pasted URL (P4, walkthrough 6.6 step 1).
 * - http/https only, default-ish ports, no credentials in the URL;
 * - every DNS answer is checked (loopback, private, link-local/metadata,
 *   CGNAT, ULA, …) inside the socket's own lookup, so a rebinding DNS
 *   server cannot swap in a private address after the check;
 * - redirects followed by hand (max 5), each hop re-checked;
 * - 15 s overall deadline, 5 MB body cap, text/html and text/plain only.
 */

export const FETCH_LIMITS = {
  timeoutMs: 15_000,
  maxBytes: 5 * 1024 * 1024,
  maxRedirects: 5,
  userAgent: "SecuraMarketingIntelligence/0.1 (manual research)",
} as const;

const ALLOWED_PORTS = new Set(["", "80", "443", "8080", "8443"]);

export type FetchErrorCode =
  | "invalid_url"
  | "blocked_address"
  | "dns_failed"
  | "too_many_redirects"
  | "timeout"
  | "too_large"
  | "unsupported_type"
  | "http_error"
  | "empty"
  | "network";

export class FetchPageError extends Error {
  constructor(
    readonly code: FetchErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "FetchPageError";
  }
}

/** Parses and checks a URL's shape (scheme, port, credentials). */
export function checkUrlShape(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new FetchPageError("invalid_url", "That is not a valid URL. Paste the full address, starting with https://.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new FetchPageError("invalid_url", "Only http and https pages can be saved.");
  }
  if (url.username || url.password) {
    throw new FetchPageError("invalid_url", "URLs with a user name or password are not fetched.");
  }
  if (!ALLOWED_PORTS.has(url.port)) {
    throw new FetchPageError("invalid_url", `Port ${url.port} is not allowed; use a normal web address.`);
  }
  return url;
}

const bareHost = (url: URL) => url.hostname.replace(/^\[|\]$/g, "");

/** Resolves every address for the host and refuses if any one is non-public. */
async function assertPublicHost(url: URL): Promise<void> {
  const host = bareHost(url);
  if (isIP(host)) {
    const reason = blockedAddressReason(host);
    if (reason) throw new FetchPageError("blocked_address", `Refused: ${host} is a ${reason} address.`);
    return;
  }
  let answers: { address: string; family: number }[];
  try {
    answers = await dnsLookup(host, { all: true, verbatim: true });
  } catch {
    throw new FetchPageError("dns_failed", `Could not find the site ${host}. Check the address.`);
  }
  if (answers.length === 0) throw new FetchPageError("dns_failed", `Could not find the site ${host}.`);
  for (const a of answers) {
    const reason = blockedAddressReason(a.address);
    if (reason) throw new FetchPageError("blocked_address", `Refused: ${host} points to a ${reason} address.`);
  }
}

/** Socket-level lookup: the address actually connected to is checked too (DNS rebinding). */
const safeLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { all: true, verbatim: true }).then(
    (answers) => {
      const bad = answers.find((a) => blockedAddressReason(a.address) !== null);
      if (answers.length === 0 || bad) {
        const err = new FetchPageError("blocked_address", `Refused: ${hostname} resolves to a non-public address.`);
        callback(err as NodeJS.ErrnoException, "", 0);
        return;
      }
      const wanted = options.family === 4 || options.family === 6 ? answers.filter((a) => a.family === options.family) : answers;
      const list = wanted.length ? wanted : answers;
      if (options.all) {
        callback(null, list);
      } else {
        const first = list[0];
        // list is non-empty: answers.length > 0 was checked above.
        if (first) callback(null, first.address, first.family);
      }
    },
    (err: NodeJS.ErrnoException) => callback(err, "", 0),
  );
};

type RawResponse = { status: number; headers: IncomingMessage["headers"]; body: Buffer | null };

type RequestOptions = { accept: string; maxBytes: number };
const PAGE_REQUEST: RequestOptions = { accept: "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.1", maxBytes: FETCH_LIMITS.maxBytes };

function request(url: URL, signal: AbortSignal, readBody: boolean, opts: RequestOptions = PAGE_REQUEST): Promise<RawResponse> {
  const mod = url.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const req = mod.request(
      url,
      {
        method: "GET",
        lookup: safeLookup,
        signal,
        headers: {
          "user-agent": FETCH_LIMITS.userAgent,
          accept: opts.accept,
          "accept-encoding": "gzip, deflate, br",
          "accept-language": "*",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (!readBody || (status >= 300 && status < 400)) {
          res.resume();
          resolve({ status, headers: res.headers, body: null });
          return;
        }
        const tooLarge = `The ${opts === PAGE_REQUEST ? "page" : "file"} is larger than ${Math.round(opts.maxBytes / 1_048_576)} MB.`;
        const declared = Number(res.headers["content-length"] ?? "0");
        if (declared > opts.maxBytes) {
          res.destroy();
          reject(new FetchPageError("too_large", tooLarge));
          return;
        }
        const enc = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const stream =
          enc === "gzip" || enc === "x-gzip"
            ? res.pipe(zlib.createGunzip())
            : enc === "deflate"
              ? res.pipe(zlib.createInflate())
              : enc === "br"
                ? res.pipe(zlib.createBrotliDecompress())
                : res;
        const chunks: Buffer[] = [];
        let size = 0;
        stream.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > opts.maxBytes) {
            res.destroy();
            stream.destroy();
            reject(new FetchPageError("too_large", tooLarge));
            return;
          }
          chunks.push(chunk);
        });
        stream.on("end", () => resolve({ status, headers: res.headers, body: Buffer.concat(chunks) }));
        stream.on("error", (err) => reject(err));
      },
    );
    req.on("error", reject);
    req.end();
  });
}

type ContentKind = "html" | "text";

/** "text/html; charset=iso-8859-1" → kind + charset; PDFs and others get a clear error. */
export function classifyContentType(header: string | undefined): { kind: ContentKind; charset: string | null } {
  const value = (header ?? "").toLowerCase();
  const mime = value.split(";")[0]?.trim() ?? "";
  const charset = /charset\s*=\s*"?([\w.:-]+)/.exec(value)?.[1] ?? null;
  if (mime === "text/html" || mime === "application/xhtml+xml" || mime === "") return { kind: "html", charset };
  if (mime === "text/plain") return { kind: "text", charset };
  if (mime === "application/pdf") {
    throw new FetchPageError("unsupported_type", "PDFs can't be saved yet (coming later). Save an HTML version of the page instead.");
  }
  throw new FetchPageError("unsupported_type", `This address returns ${mime}; only web pages (HTML) and plain text can be saved.`);
}

function decode(body: Buffer, kind: ContentKind, charset: string | null): string {
  let label = charset;
  if (!label && kind === "html") {
    const head = body.subarray(0, 2048).toString("latin1");
    label = /<meta[^>]+charset\s*=\s*["']?([\w.:-]+)/i.exec(head)?.[1] ?? null;
  }
  try {
    return new TextDecoder(label ?? "utf-8").decode(body);
  } catch {
    return new TextDecoder("utf-8").decode(body);
  }
}

export type FetchedBody = { finalUrl: string; kind: ContentKind; body: string };

/** Fetches the URL with every SSRF check; follows up to 5 redirects by hand. */
export async function fetchPublicPage(rawUrl: string): Promise<FetchedBody> {
  const signal = AbortSignal.timeout(FETCH_LIMITS.timeoutMs);
  let url = checkUrlShape(rawUrl);
  for (let hop = 0; hop <= FETCH_LIMITS.maxRedirects; hop++) {
    await assertPublicHost(url);
    let res: RawResponse;
    try {
      res = await request(url, signal, true);
    } catch (err) {
      if (err instanceof FetchPageError) throw err;
      if (signal.aborted || (err instanceof Error && err.name === "AbortError")) {
        throw new FetchPageError("timeout", "The site took longer than 15 seconds to answer.");
      }
      const msg = err instanceof Error ? err.message : String(err);
      throw new FetchPageError("network", `Could not fetch the page: ${msg}`);
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.location;
      if (!location) throw new FetchPageError("http_error", `The site answered ${res.status} without a redirect target.`);
      url = checkUrlShape(new URL(location, url).toString());
      continue;
    }
    if (res.status < 200 || res.status >= 300) {
      throw new FetchPageError("http_error", `The site answered HTTP ${res.status}.`);
    }
    const { kind, charset } = classifyContentType(res.headers["content-type"]);
    const body = decode(res.body ?? Buffer.alloc(0), kind, charset);
    return { finalUrl: url.toString(), kind, body };
  }
  throw new FetchPageError("too_many_redirects", "The page redirected more than 5 times.");
}

export type CleanedPage = ExtractedPage & {
  /** The address the content came from (after redirects). */
  url: string;
  normalizedUrl: string;
  contentHash: string;
};

/** Fetch → main text → cleaned snapshot text + natural key (FR-SRC-5/13). */
export async function fetchAndCleanPage(rawUrl: string): Promise<CleanedPage> {
  const fetched = await fetchPublicPage(rawUrl);
  const page = fetched.kind === "html" ? extractHtmlPage(fetched.body, fetched.finalUrl) : extractPlainText(fetched.body, fetched.finalUrl);
  if (page.text.trim().length === 0) {
    throw new FetchPageError("empty", "No readable text was found on that page (it may need JavaScript to show its content).");
  }
  return {
    ...page,
    url: fetched.finalUrl,
    normalizedUrl: normalizeUrl(fetched.finalUrl),
    contentHash: contentHash(page.text),
  };
}

/** The URL's shape and every address its host resolves to are public (the same checks as a page fetch). */
export async function assertPublicUrl(rawUrl: string): Promise<URL> {
  const url = checkUrlShape(rawUrl);
  await assertPublicHost(url);
  return url;
}

export type FetchedBinary = { finalUrl: string; contentType: string; bytes: Buffer };

/**
 * SSRF-safe download of a media file (an image found on a saved page, S-local-53): the same address checks,
 * redirect handling and deadline as a page, its own size cap, and only the content types asked for.
 */
export async function fetchPublicBinary(rawUrl: string, opts: { maxBytes: number; types: readonly string[]; timeoutMs?: number }): Promise<FetchedBinary> {
  const signal = AbortSignal.timeout(opts.timeoutMs ?? FETCH_LIMITS.timeoutMs);
  const req: RequestOptions = { accept: `${opts.types.join(",")};q=1.0,*/*;q=0.1`, maxBytes: opts.maxBytes };
  let url = checkUrlShape(rawUrl);
  for (let hop = 0; hop <= FETCH_LIMITS.maxRedirects; hop++) {
    await assertPublicHost(url);
    let res: RawResponse;
    try {
      res = await request(url, signal, true, req);
    } catch (err) {
      if (err instanceof FetchPageError) throw err;
      if (signal.aborted || (err instanceof Error && err.name === "AbortError")) throw new FetchPageError("timeout", "The file took too long to download.");
      throw new FetchPageError("network", `Could not download the file: ${err instanceof Error ? err.message : String(err)}`);
    }
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.location;
      if (!location) throw new FetchPageError("http_error", `The site answered ${res.status} without a redirect target.`);
      url = checkUrlShape(new URL(location, url).toString());
      continue;
    }
    if (res.status < 200 || res.status >= 300) throw new FetchPageError("http_error", `The site answered HTTP ${res.status}.`);
    const contentType = String(res.headers["content-type"] ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
    if (!opts.types.includes(contentType)) throw new FetchPageError("unsupported_type", `This address returns ${contentType || "an unknown type"}.`);
    return { finalUrl: url.toString(), contentType, bytes: res.body ?? Buffer.alloc(0) };
  }
  throw new FetchPageError("too_many_redirects", "The file redirected more than 5 times.");
}
