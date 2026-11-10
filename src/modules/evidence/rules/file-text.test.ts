import { describe, expect, it } from "vitest";
import { detectFileType, fileExtension, fileTitle, hasReadableText, tidyExtractedText, FILE_TYPES } from "./file-text";

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(parts.flatMap((p) => (typeof p === "string" ? Array.from(new TextEncoder().encode(p)) : p)));

describe("detectFileType (by first bytes, not by name)", () => {
  const cases: [string, Uint8Array, string | null][] = [
    ["PDF", bytes("%PDF-1.7\n%âãÏÓ\n1 0 obj"), "application/pdf"],
    ["DOCX = zip with word/document.xml", bytes([0x50, 0x4b, 0x03, 0x04], "\u0014\u0000\u0000\u0000[Content_Types].xml...word/document.xml..."), "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
    ["other zip (xlsx) is refused", bytes([0x50, 0x4b, 0x03, 0x04], "xl/workbook.xml"), null],
    ["PNG", bytes([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]), "image/png"],
    ["JPEG", bytes([0xff, 0xd8, 0xff, 0xe0, 0, 16]), "image/jpeg"],
    ["UTF-8 text", bytes("Commercial UAV Expo 2026 — speakers\nAna Silva"), "text/plain"],
    ["UTF-8 text with BOM", bytes([0xef, 0xbb, 0xbf], "Hello"), "text/plain"],
    ["binary junk", bytes([0x00, 0x01, 0x02, 0xff, 0xfe]), null],
    ["invalid UTF-8", bytes([0xc3, 0x28, 0x41]), null],
    ["empty", new Uint8Array(), null],
    ["old .doc (OLE)", bytes([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), null],
    ["'%PD' alone is not a PDF", bytes([0x25, 0x50, 0x44]), "text/plain"],
  ];
  it.each(cases)("%s", (_name, input, expected) => {
    expect(detectFileType(input)).toBe(expected);
  });
});

describe("fileExtension", () => {
  it.each([
    ["application/pdf", "pdf"],
    ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "docx"],
    ["image/png", "png"],
    ["image/jpeg", "jpg"],
    ["text/plain", "txt"],
  ] as const)("%s → %s", (type, ext) => {
    expect(fileExtension(type)).toBe(ext);
  });
  it("covers every allowed type", () => {
    for (const t of FILE_TYPES) expect(fileExtension(t)).toMatch(/^[a-z]+$/);
  });
});

describe("tidyExtractedText", () => {
  it.each([
    ["joins a word split across lines", "drone opera-\ntions in Lisbon", "drone operations in Lisbon"],
    ["keeps capitalised compounds", "DJI-\nDock", "DJI-\nDock"],
    ["CRLF and form feed", "a\r\nb\fc", "a\nb\nc"],
    ["drops control bytes", "a\u0000b\u0007c", "abc"],
    ["drops page-number lines", "Intro\n3\nPage 4 of 10\n5 / 12\nNext", "Intro\nNext"],
    ["keeps lines that only start with a number", "2026 programme", "2026 programme"],
  ])("%s", (_name, input, expected) => {
    expect(tidyExtractedText(input)).toBe(expected);
  });
});

describe("hasReadableText", () => {
  it.each([
    ["", false],
    ["   \n  ", false],
    ["a b c", false],
    ["Commercial UAV Expo 2026 speakers", true],
  ])("%j → %s", (text, expected) => {
    expect(hasReadableText(text)).toBe(expected);
  });
});

describe("fileTitle", () => {
  it.each([
    ["agenda.pdf", "agenda.pdf"],
    ["C:\\Users\\x\\brochure.docx", "brochure.docx"],
    ["", "Uploaded file"],
    ["a".repeat(300), "a".repeat(200)],
  ])("%j → %j", (name, expected) => {
    expect(fileTitle(name)).toBe(expected);
  });
});
