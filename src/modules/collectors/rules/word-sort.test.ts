import { describe, expect, it } from "vitest";
import { wordSort } from "./word-sort";

// Owner, 11 Nov 2026: UK pages that describe a dock without the word "dock" are dock evidence (sort = relevant).
// Each sentence is quoted from a saved page (docs/research/logs/gb-docks-2026-11-11/web-notes.md).
describe("wordSort: UK dock wording", () => {
  it.each([
    "The drones sit in weatherproof rooftop boxes and can be launched at the touch of a button from a police control room",
    "The drones sit in boxes on the roof of police buildings",
    "a drone being flown from an IDI Automated Deployment System (ADS) – essentially a remote box from which the drone is launched",
    "a drone is situated on a rooftop where it can be deployed from the force control room",
    "the drone is ready to launch because it's in a box",
    "will eventually be housed in weatherproof 'drone hubs'",
    "Police increase drone launch sites to seven during pioneering project",
    "take-off and landing boxes on the roofs of selected buildings for the drones",
  ])("%s → relevant", (text) => {
    expect(wordSort(text, "en").sort).toBe("relevant");
  });

  it("a plain drone page with none of these words stays maybe", () => {
    expect(wordSort("The force bought three drones with thermal cameras.", "en").sort).toBe("maybe");
  });
});
