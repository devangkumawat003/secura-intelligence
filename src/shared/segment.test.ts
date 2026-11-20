import { describe, expect, it } from "vitest";
import { accountSegment, parseSegment } from "./segment";

describe("S-local-107 account segment rule", () => {
  it.each([
    [{ kind: "agency" }, "dfr"],
    [{ kind: "enterprise" }, "ssp"],
    [{ kind: "parent_body" }, "dfr"],
    [{ kind: "parent_body", hasCompanyChild: false }, "dfr"],
    [{ kind: "parent_body", hasCompanyChild: true }, "ssp"],
    [{ kind: "vendor" }, null],
    [{ kind: "si" }, null],
    [{ kind: "dsp" }, null],
    [{ kind: "other" }, null],
  ] as const)("%o → %s", (input, want) => {
    expect(accountSegment(input)).toBe(want);
  });

  it("parses ?seg= (anything else is All)", () => {
    expect(parseSegment("dfr")).toBe("dfr");
    expect(parseSegment("ssp")).toBe("ssp");
    expect(parseSegment("")).toBeNull();
    expect(parseSegment("SSP")).toBeNull();
    expect(parseSegment(undefined)).toBeNull();
  });
});
