import { describe, expect, it } from "vitest";
import { flightTextFromHtml, hardwareListsFromFlight, hardwareText, isSoftwareCategory, parseHardwareText } from "./hardware";

// The page's data as it ships: JSON string chunks pushed to self.__next_f, the lists inside them.
const data = JSON.stringify(
  `x:[{"id":"drones","name":"Drones","icon":"drones","items":[{"id":"m4d","brand":"DJI","name":"Matrice 4D / 4TD","text":"Enterprise [dual]","image":{"src":"/a.webp"}}]},` +
    `{"id":"docks","name":"Docks","showBrand":false,"items":[{"brand":"DJI","name":"DJI Dock 4","image":"$c:props:children:0"},{"brand":"Heisha","name":"Heisha D50"},{"brand":"Hollyway","name":"Hollyway dock"}]},` +
    `{"id":"payloads","name":"Payloads","items":[{"brand":"AVSS","name":"AVSS PRS for M300"},{"brand":"—","name":"OGI 640"}]},` +
    `{"id":"robots","name":"Robots","icon":"ground-robots","items":[{"brand":"Unitree","name":"Unitree Go2"}]}]`,
);
const half = Math.floor(data.length / 2);
const HTML = `<script>self.__next_f.push([1,${JSON.stringify(JSON.parse(data).slice(0, half))}])</script><script>self.__next_f.push([1,${JSON.stringify(JSON.parse(data).slice(half))}])</script>`;

describe("hardware page lists (owner 18 Nov 2026: only drones, docks, ground robots)", () => {
  const lists = hardwareListsFromFlight(flightTextFromHtml(HTML), ["drones", "docks", "robots"]);
  it.each([
    ["drones", "Drones", [["DJI", "Matrice 4D / 4TD"]]],
    ["docks", "Docks", [["DJI", "DJI Dock 4"], ["Heisha", "Heisha D50"], ["Hollyway", "Hollyway dock"]]],
    ["robots", "Robots", [["Unitree", "Unitree Go2"]]],
  ])("list %s is read from the data across chunks with the page's words", (id, name, items) => {
    const l = lists.find((x) => x.id === id);
    expect(l?.name).toBe(name);
    expect(l?.items.map((i) => [i.brand, i.name])).toEqual(items);
  });
  it("payloads are not asked for, so not read", () => expect(lists.map((l) => l.id)).toEqual(["drones", "docks", "robots"]));
  it("a missing list is left out", () => expect(hardwareListsFromFlight(flightTextFromHtml(HTML), ["sensors"])).toEqual([]));

  it("the saved text merges a maker across lists, one row per brand", () => {
    const text = hardwareText("Supported hardware", "https://x/supported-hardware", lists);
    expect(text).toContain("Docks\nDJI · DJI Dock 4\nHeisha · Heisha D50");
    const { makers } = parseHardwareText(text, ["Drones", "Docks", "Robots"]);
    expect(makers.map((m) => [m.brand, m.lists.join("+")])).toEqual([["DJI", "Drones+Docks"], ["Heisha", "Docks"], ["Hollyway", "Docks"], ["Unitree", "Robots"]]);
    expect(makers[0]?.line).toBe("DJI · Matrice 4D / 4TD");
    expect(makers[0]?.models).toEqual(["Matrice 4D / 4TD", "DJI Dock 4"]);
  });
  it("a brand of — is not a maker; title and address lines are unparsed", () => {
    const { makers, unparsed } = parseHardwareText("T\nhttps://x\n\nDocks\n— · OGI 640\nStarling · Starling dock", ["Docks"]);
    expect(makers.map((m) => m.brand)).toEqual(["Starling"]);
    expect(unparsed).toEqual(["T", "https://x", "— · OGI 640"]);
  });
});

describe("software categories of the integrations page", () => {
  it.each([
    ["Live streaming", true], ["Dispatch (CAD)", true], ["Alarms", true], ["UTMs", true], ["Detect and avoid", true],
    ["Flight safety", true], ["Flight logs", true], ["Data processing", true],
    ["CCTV cameras", false], ["Motion sensors", false], ["Fire and smoke", false], ["Gate and fence", false],
    ["Acoustic sensing", false], ["Gunshot detection", false], ["Drones", false], ["Docks", false], ["Robots", false], ["Secura add-ons", false],
  ])("%s → %s", (c, want) => expect(isSoftwareCategory(c)).toBe(want));
});
