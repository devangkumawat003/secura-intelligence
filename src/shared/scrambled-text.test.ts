import { describe, expect, it } from "vitest";
import { decodeScrambledLines, isScrambledText, rot47, scrambledLineCount } from "./scrambled-text";

// Real lines from a saved pantagraph.com (Lee Enterprises, BLOX CMS) scrape, markdown-escaped by the scraper, with
// NBSP; the regression cases of Dock Radar 2.0's tests/test_reader_rot47.py (12 Nov 2026).
const SNIPPET = "BLOOMINGTON — At the center of conversations about police drones and cameras are questions from the public about privacy.\nkAm%96 }@C>2= !@=:46 s6A2CE>6?E 2??@F?465 @? ~4E\\] a\\` :ED @?6\\\\J62C sC@?6 2D u:CDE #6DA@?56C Wsu#X A:=@E AC@8C2>\\[ 4@>A=6E6 H:E9 2 =:DE @7 H92E E96 5C@?6D H:== 2?5 H:== ?@E 36 FD65 7@C\\] %96 E@H? 4@F?4:= 2AAC@G65 Sd\\_\\[\\_\\_\\_ 7@C E96 k2 9C67lQ9EEADi^^A2?E28C2A9\\]4@>^?6HD^=@42=^8@G6C?>6?E\\\\A@=:E:4D^2CE:4=60f4\\_6b7bd\\\\54d4\\\\c7a\\`\\\\363\\_\\\\fadg5373ah73\\]9E>=Q E2C86ElQ03=2?<Qmsu# :? yF?6k^2m\\]k^Am\n![10xx26-blm-loc-policedrone2.JPG](https://bloximages.chicago2.vip.townnews.com/pantagraph.com/x.jpg)\nkAm%96 56A2CE>6?E 2=C625J 92D AFC492D65 5C@?6 5@4<:?8 DE2E:@?D 7C@> $<J5:@\\[ :?4=F5:?8 EH@ k2 9C67lQ9EEADi^^A2?E28C2A9\\]4@>^?6HD^=@42=^8@G6C?>6?E\\\\A@=:E:4D^2CE:4=60\\`gcee\\`2h\\\\\\`dcc\\\\cgbh\\\\25\\_e\\\\2\\_e4heh5e27d\\]9E>=Q E2C86ElQ03=2?<QmE@ 36 :?DE2==65 2E q=@@>:?8E@?\\\\}@C>2= (2E6C #64=2>2E:@? s:DEC:4E D:E6Dk^2m\\] q:6C32F> D2:5 E96 A@=:46 56A2CE>6?E :D =@@<:?8 E@ 92G6 2 E9:C5 DE2E:@? D@ E96 4:EJ H:== 92G6 @?6 @? E96 62DE D:56\\[ @?6 @? E96 H6DE 2?5 @?6 :? E96 46?EC2= 2C62 @7 E96 4:EJ\\]k^Am\\";
const SCRAMBLED = "%96 56A2CE>6?E 2=C625J 92D AFC492D65 5C@?6 5@4<:?8 DE2E:@?D 7C@> $<J5:@";
const JUNK = "#$%&()*+,-./0123456789:;<=>? 1234 5678 9012 #$%";
const NORMAL: string[] = ["A Normal Police drone launches from an automated hive on Friday, Oct. 17, 2026, in uptown Normal.", "大阪市消防局はドローンポートを3基設置した。DJI Dock 2を導入し、2026年4月から運用を開始する。", "Il Comune di Bari ha installato due DJI Dock 3 nel porto, operativi dal 1° marzo 2026.", "DJI Dock 2, M3TD, FH2 v1.15.0", "https://pantagraph.com/news/local/crime-courts/article_f910ac39-213e-4754-8a46-2c5df5b58a0c.html", "- [Normal West pulls out a new trick in Class 6A playoff decision over Pekin](https://pantagraph.com/a.html)", "1234567 2026-11-12", "| 設置期間 | 2024年7月27日～2026年3月31日（予定） |", "Politiet har fått to droner i dokker på taket.", "Η Αστυνομία Κύπρου εγκατέστησε δύο σταθμούς drone.", "Министерството на вътрешните работи достави дронове.", "Kontraktsverdi: 4 500 000 NOK (eks. mva.), 2026–2029"];

describe("rot47", () => {
  it("decodes the BLOX paragraph opening", () => expect(rot47("%96 56A2CE>6?E")).toBe("The department"));
  it("is its own inverse", () => expect(rot47(rot47("Skydio docks, $50,000."))).toBe("Skydio docks, $50,000."));
});

describe("decodeScrambledLines (page cleaning)", () => {
  const out = decodeScrambledLines(SNIPPET).split("\n");
  const src = SNIPPET.split("\n");
  it("leaves the plain lead paragraph and the image line byte-for-byte", () => {
    expect(out[0]).toBe(src[0]);
    expect(out[2]).toBe(src[2]);
  });
  it("decodes the scrambled paragraphs", () => {
    expect(out[1]?.startsWith("The Normal Police Department announced on Oct. 21 its one-year Drone as First Responder (DFR) pilot program")).toBe(true);
    expect(out[1]).toContain("The town council approved $50,000 for the DFR in June.");
    expect(out[3]?.startsWith("The department already has purchased drone docking stations from Skydio, including two to be installed at Bloomington-Normal Water Reclamation District sites.")).toBe(true);
    expect(out[3]).not.toContain("<a");
    expect(out[3]).not.toContain("kAm");
  });
  it("counts the decoded lines and is idempotent", () => {
    expect(scrambledLineCount(SNIPPET)).toBe(2);
    expect(decodeScrambledLines(decodeScrambledLines(SNIPPET))).toBe(decodeScrambledLines(SNIPPET));
  });
  it.each(NORMAL)("leaves normal text alone: %s", (s) => {
    expect(decodeScrambledLines(s)).toBe(s);
    expect(isScrambledText(s)).toBe(false);
  });
  it("leaves a whole page of normal lines alone", () => expect(decodeScrambledLines(NORMAL.join("\n"))).toBe(NORMAL.join("\n")));
});

describe("isScrambledText (quote guard)", () => {
  it("flags a ROT47 quote", () => expect(isScrambledText(SCRAMBLED)).toBe(true));
  it("flags symbol junk", () => expect(isScrambledText(JUNK)).toBe(true));
  it("does not flag an empty quote", () => expect(isScrambledText("  ")).toBe(false));
});
