import { describe, expect, it } from "vitest";
import { bearerKey, expiresAtFor, keyPrefixOf, keyStatus, KEY_PATTERN } from "./key";

const KEY = `smi_${"a".repeat(43)}`;

describe("bearerKey", () => {
  it.each([
    ["a well-formed key", `Bearer ${KEY}`, KEY],
    ["any case of Bearer and spaces around", `  bearer   ${KEY} `, KEY],
    ["no header", null, null],
    ["another scheme", `Basic ${KEY}`, null],
    ["a key without our prefix", `Bearer sk_${"a".repeat(43)}`, null],
    ["a key too short", "Bearer smi_abc", null],
    ["two tokens", `Bearer ${KEY} extra`, null],
  ])("%s", (_case, header, want) => {
    expect(bearerKey(header)).toBe(want);
  });
});

describe("key shape", () => {
  it("the prefix is smi_ and 8 characters, and matches the database CHECK", () => {
    expect(keyPrefixOf(KEY)).toBe("smi_aaaaaaaa");
    expect(/^smi_[A-Za-z0-9_-]{4,12}$/.test(keyPrefixOf(KEY))).toBe(true);
    expect(KEY_PATTERN.test(KEY)).toBe(true);
  });
});

describe("expiresAtFor", () => {
  const now = new Date("2026-11-23T10:00:00Z");
  it.each([
    ["30", "2026-12-23T10:00:00.000Z"],
    ["90", "2027-02-21T10:00:00.000Z"],
    ["365", "2027-11-23T10:00:00.000Z"],
    ["never", null],
  ] as const)("%s days", (choice, want) => {
    expect(expiresAtFor(choice, now)).toBe(want);
  });
});

describe("keyStatus", () => {
  const now = new Date("2026-11-23T10:00:00Z");
  it.each([
    ["no expiration, not revoked", { expires_at: null, revoked_at: null }, "active"],
    ["expires later", { expires_at: "2026-12-01T00:00:00Z", revoked_at: null }, "active"],
    ["expired", { expires_at: "2026-11-01T00:00:00Z", revoked_at: null }, "expired"],
    ["revoked wins over no expiration", { expires_at: null, revoked_at: "2026-11-20T00:00:00Z" }, "revoked"],
  ] as const)("%s", (_case, row, want) => {
    expect(keyStatus(row, now)).toBe(want);
  });
});
