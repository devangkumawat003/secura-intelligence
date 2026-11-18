import { describe, expect, it } from "vitest";
import { clockTime, frameTimes, parseVtt, pickSubtitleFile, subtitleLanguages, uploadDateIso, videoPageText, videoTooBig } from "./video-text";

const ROLLING = `WEBVTT
Kind: captions
Language: en

00:00:00.000 --> 00:00:02.390 align:start position:0%

the<00:00:00.320><c> police</c><00:00:00.640><c> drone</c>

00:00:02.390 --> 00:00:02.400 align:start position:0%
the police drone


00:00:02.400 --> 00:00:05.000 align:start position:0%
the police drone
launches<00:00:02.800><c> from</c><00:00:03.100><c> the</c><00:00:03.400><c> dock</c>

00:00:05.000 --> 00:00:05.010 align:start position:0%
launches from the dock


00:00:09.000 --> 00:00:11.000 align:start position:0%
[Music]

00:00:11.500 --> 00:00:13.000 align:start position:0%
on the roof &amp; flies
`;

describe("parseVtt", () => {
  it("drops timings, settings, inline timestamps and tags, and merges rolling repeats", () => {
    expect(parseVtt(ROLLING)).toBe("the police drone launches from the dock\n\non the roof & flies");
  });

  it("reads plain caption files with cue ids and hours", () => {
    const vtt = `WEBVTT\n\nNOTE made by hand\n\n1\n01:00:01.000 --> 01:00:03.000\n<v Chief>We bought two DJI Dock 3 units.</v>\n\n2\n01:00:03.100 --> 01:00:05.000\nThey fly from the station.`;
    expect(parseVtt(vtt)).toBe("We bought two DJI Dock 3 units. They fly from the station.");
  });

  it.each([
    ["", ""],
    ["WEBVTT\n\n", ""],
  ])("empty input %j → %j", (input, out) => expect(parseVtt(input)).toBe(out));

  it("starts a new paragraph after maxLinesPerParagraph lines", () => {
    const cues = Array.from({ length: 4 }, (_, i) => `00:00:0${i}.000 --> 00:00:0${i}.900\nline ${i}`).join("\n\n");
    expect(parseVtt(`WEBVTT\n\n${cues}`, { maxLinesPerParagraph: 2 })).toBe("line 0 line 1\n\nline 2 line 3");
  });
});

describe("subtitle languages", () => {
  it.each([
    ["nl-BE", ["nl", "nl-orig", "en", "en-orig"]],
    ["en", ["en", "en-orig"]],
    [null, ["en", "en-orig"]],
    ["x", ["en", "en-orig"]],
  ])("subtitleLanguages(%s)", (lang, want) => expect(subtitleLanguages(lang)).toEqual(want));

  it("picks the first language yt-dlp wrote", () => {
    const files = ["/t/v.info.json", "/t/v.en.vtt", "/t/v.nl-orig.vtt"];
    expect(pickSubtitleFile(files, ["nl", "nl-orig", "en", "en-orig"])).toBe("/t/v.nl-orig.vtt");
    expect(pickSubtitleFile(["/t/v.info.json"], ["en"])).toBeNull();
  });
});

describe("video page text", () => {
  it("title, description, then the transcript", () => {
    expect(videoPageText({ title: "Drone dock in Hasselt", description: "Police zone video." }, "the drone launches")).toBe(
      "Drone dock in Hasselt\n\nPolice zone video.\n\nTranscript\n\nthe drone launches",
    );
  });
  it("no transcript → title and description only", () => {
    expect(videoPageText({ title: "T", description: null }, null)).toBe("T");
  });
  it("upload dates", () => {
    expect(uploadDateIso("20261103")).toBe("2026-11-03");
    expect(uploadDateIso("2026")).toBeNull();
  });
});

describe("video limits and frames", () => {
  const limits = { maxSeconds: 900, maxBytes: 150 * 1_048_576 };
  it.each([
    [{ duration: 120 }, null],
    [{ duration: 1200 }, "longer than 15 minutes"],
    [{ duration: 60, filesize_approx: 400 * 1_048_576 }, "larger than 150 MB"],
    [{ is_live: true }, "a live or upcoming stream"],
    [{ live_status: "is_upcoming" }, "a live or upcoming stream"],
  ])("videoTooBig(%j) = %s", (info, why) => expect(videoTooBig(info, limits)).toBe(why));

  it("evenly spaced frame times", () => {
    expect(frameTimes(100, 5)).toEqual([10, 30, 50, 70, 90]);
    expect(frameTimes(null, 3)).toEqual([1, 5, 12]);
    expect(frameTimes(100, 0)).toEqual([]);
  });

  it.each([
    [42, "0:42"],
    [725, "12:05"],
    [3729, "1:02:09"],
  ])("clockTime(%d) = %s", (s, want) => expect(clockTime(s)).toBe(want));
});
