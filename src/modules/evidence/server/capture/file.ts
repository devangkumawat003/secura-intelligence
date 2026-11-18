import "server-only";
import { createHash } from "node:crypto";
import { plainErrorText } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import {
  MAX_FILE_BYTES,
  TEXT_FILE_TYPES,
  detectFileType,
  fileExtension,
  fileTitle,
  hasReadableText,
  tidyExtractedText,
  type FileType,
} from "../../rules/file-text";
import { SNAPSHOT_BUCKET } from "../pages/queries";
import { isAlreadyExists, saveTextSource, type SaveSourceResult } from "./sources";

/**
 * "A file" as a source (S-local-11, owner decision 9): a PDF, Word (.docx)
 * or plain-text file. The type is checked by its first bytes; the original
 * is kept in `snapshots/files/<sha256>.<ext>`; the text is pulled out (unpdf
 * for PDF, mammoth for DOCX) and saved through saveTextSource with
 * capture_kind 'file'. No AI: a scan or a photo has no text to read yet, so
 * it is refused with a clear message and nothing is saved.
 */
export type SaveFileSourceInput = {
  file: File;
  /** "Event brochure", "Emailed by the organiser"… */
  capturedFrom: string;
  tier: "primary" | "strong" | "weak";
  isPrimaryPublisher: boolean;
  /** Defaults to the file name. */
  title?: string;
};

export const NO_READABLE_TEXT =
  "This file has no readable text (it may be a scan or a photo). Paste the text instead, or wait for AI reading (coming next).";
export const UNSUPPORTED_FILE = "We can read PDF, Word (.docx) and plain-text files. Save it as one of those and try again.";
export const FILE_TOO_LARGE = "That file is larger than 15 MB. Save a smaller copy, or paste the text instead.";

type Extracted = { ok: true; text: string } | { ok: false; message: string };

async function extractText(type: FileType, bytes: Uint8Array): Promise<Extracted> {
  try {
    if (type === "application/pdf") {
      // Loaded on demand: the PDF reader is large and only needed here.
      const { extractText: pdfText, getDocumentProxy } = await import("unpdf");
      // pdf.js may detach the buffer it is given, so hand it a copy.
      const pdf = await getDocumentProxy(new Uint8Array(bytes));
      const { text } = await pdfText(pdf, { mergePages: true });
      return { ok: true, text };
    }
    if (type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      return { ok: true, text: result.value };
    }
    if (type === "text/plain") {
      return { ok: true, text: new TextDecoder("utf-8").decode(bytes) };
    }
    return { ok: false, message: NO_READABLE_TEXT };
  } catch (err) {
    console.warn("saveFileSource: could not read the file", err);
    return { ok: false, message: "The file could not be read (it may be damaged or password-protected)." };
  }
}

export async function saveFileSource(input: SaveFileSourceInput): Promise<SaveSourceResult> {
  if (input.file.size === 0) return { ok: false, message: "That file is empty." };
  if (input.file.size > MAX_FILE_BYTES) return { ok: false, message: FILE_TOO_LARGE };

  const bytes = new Uint8Array(await input.file.arrayBuffer());
  const type = detectFileType(bytes);
  if (!type) return { ok: false, message: UNSUPPORTED_FILE };
  if (!TEXT_FILE_TYPES.includes(type)) return { ok: false, message: NO_READABLE_TEXT };

  const extracted = await extractText(type, bytes);
  if (!extracted.ok) return extracted;
  const text = tidyExtractedText(extracted.text);
  if (!hasReadableText(text)) return { ok: false, message: NO_READABLE_TEXT };

  // Keep the original, named by its bytes: the same file twice is one object.
  const sha = createHash("sha256").update(bytes).digest("hex");
  const path = `files/${sha}.${fileExtension(type)}`;
  const supabase = await createClient();
  const upload = await supabase.storage
    .from(SNAPSHOT_BUCKET)
    .upload(path, new Blob([bytes], { type }), { contentType: type, upsert: false });
  if (upload.error && !isAlreadyExists(upload.error as { message: string; statusCode?: string })) {
    return { ok: false, message: plainErrorText(upload.error.message, "The file could not be stored. Try again.") };
  }

  return saveTextSource({
    kind: "file",
    text,
    capturedFrom: input.capturedFrom,
    title: input.title?.trim() || fileTitle(input.file.name),
    tier: input.tier,
    isPrimaryPublisher: input.isPrimaryPublisher,
    file: { path, type },
  });
}
