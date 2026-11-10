import { describe, expect, it } from "vitest";
import { detectBidDoc } from "./doc-type";

const zip = (part: string) => new Uint8Array([0x50, 0x4b, 0x03, 0x04, ...new TextEncoder().encode(`....${part}document.xml`)]);

describe("bid documents are recognised by their bytes, not their name", () => {
  it.each([
    ["PDF", new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]), "pdf"],
    ["PNG", new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]), "png"],
    ["JPEG", new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), "jpg"],
    ["Word", zip("word/"), "docx"],
    ["Excel", zip("xl/"), "xlsx"],
    ["PowerPoint", zip("ppt/"), "pptx"],
    ["another zip", zip("other/"), null],
    ["an executable", new Uint8Array([0x4d, 0x5a, 0x90, 0x00]), null],
  ] as const)("%s → %s", (_n, bytes, ext) => {
    expect(detectBidDoc(bytes)).toBe(ext);
  });
});
