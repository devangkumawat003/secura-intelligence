import "server-only";
import { findDockWords, type RegisterRecordInput } from "@/modules/tenders";
import { isPublicSafetyOperator, splitSections, type OperatorClasses } from "@/modules/waivers";
import { certificateFacts, FAA_WAIVERS_URL, parseFaaWaiverList, type FaaWaiverRow } from "../rules/faa";
import { checkIndexUrl, fetchText, sleep } from "./db";
import { IndexError } from "./google-news";

/**
 * The FAA connector (P9d): reads the public "Part 107 Waivers Issued" list,
 * newest first, until it reaches waivers issued before `since` or `maxPages`.
 * Only public-safety operators are kept (`operator_classes`, FR-SRC-7). For
 * each, the Certificate of Waiver PDF is fetched and its text pulled out
 * (unpdf, as for an uploaded file): that text is the saved page, the list's
 * columns are the register record. The FAA lists Part 107 waivers only; police
 * COAs are not public.
 */
const PAGE_GAP_MS = 1_000;
const PDF_MAX_BYTES = 15 * 1024 * 1024;

export type FaaPage = { url: string; title: string; publisher: string; publishDate: string | null; language: string; text: string; record: RegisterRecordInput };
export type FaaSearchResult = { pages: FaaPage[]; scanned: number; publicSafety: number; unreadable: number; failures: string[]; reachedSince: boolean };

async function pdfText(url: string): Promise<string> {
  checkIndexUrl(url);
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; SecuraMarketingIntelligence/0.1; research feeds)" }, signal: AbortSignal.timeout(30_000) });
  if (res.status === 403 || res.status === 429) throw new IndexError(res.status, `The FAA answered HTTP ${res.status} for a certificate`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.byteLength > PDF_MAX_BYTES) throw new Error("the certificate PDF is larger than 15 MB");
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(bytes.slice());
  const { text } = await extractText(pdf, { mergePages: true });
  return text.replace(/\r/g, "").trim();
}

function toPage(row: FaaWaiverRow, text: string): FaaPage {
  const facts = certificateFacts(text);
  const number = facts.waiverNumber ?? row.waiverNumber;
  const title = `Certificate of Waiver${number ? ` ${number}` : ""}: ${row.operator}`;
  return {
    url: row.pdfUrl,
    title,
    publisher: "Federal Aviation Administration",
    publishDate: row.issuedOn,
    language: "en",
    text,
    record: {
      kind: "waiver",
      register: "faa_part107",
      titleLanguage: "eng",
      fields: {
        reference: number,
        noticeType: "Certificate of Waiver",
        title,
        partyName: row.operator,
        country: "US",
        lifecycle: null,
        publishedOn: row.issuedOn,
        deadlineAt: null,
        awardedOn: null,
        contractEnd: null,
        amount: null,
        currency: null,
        cpvCodes: [],
        supplierNames: [],
        dockWords: findDockWords(text),
        issuedOn: row.issuedOn,
        expiresOn: row.expiresOn,
        waiverSections: splitSections(row.regulations),
      },
    },
  };
}

export async function waiverSearchFaa(opts: { since: string; maxPages: number; maxCertificates: number; classes: OperatorClasses; listUrl?: string }): Promise<FaaSearchResult> {
  const out: FaaSearchResult = { pages: [], scanned: 0, publicSafety: 0, unreadable: 0, failures: [], reachedSince: false };
  const base = opts.listUrl ?? FAA_WAIVERS_URL;
  for (let page = 0; page < opts.maxPages && !out.reachedSince; page++) {
    if (page > 0) await sleep(PAGE_GAP_MS);
    const res = await fetchText(page === 0 ? base : `${base}?page=${page}`);
    if (res.status === 403 || res.status === 429) throw new IndexError(res.status, `The FAA list answered HTTP ${res.status}`);
    if (res.status >= 400) throw new IndexError(res.status, `The FAA list answered HTTP ${res.status}`);
    const list = parseFaaWaiverList(res.text);
    out.unreadable += list.unreadable;
    if (list.rows.length === 0) break;
    for (const row of list.rows) {
      if (row.issuedOn < opts.since) {
        out.reachedSince = true;
        break;
      }
      out.scanned += 1;
      if (!isPublicSafetyOperator(row.operator, opts.classes)) continue;
      out.publicSafety += 1;
      if (out.pages.length >= opts.maxCertificates) continue;
      try {
        const text = await pdfText(row.pdfUrl);
        if (text.length < 200) {
          out.failures.push(`${row.pdfUrl}: the certificate has no readable text`);
          continue;
        }
        out.pages.push(toPage(row, text));
      } catch (err) {
        if (err instanceof IndexError) throw err;
        out.failures.push(`${row.pdfUrl}: ${err instanceof Error ? err.message : String(err)}`);
      }
      await sleep(PAGE_GAP_MS);
    }
    if (list.lastPage !== null && page >= list.lastPage) break;
  }
  return out;
}
