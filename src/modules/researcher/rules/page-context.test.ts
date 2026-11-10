import { describe, expect, it } from "vitest";
import { pageContext } from "./page-context";

const ID = "0b9d3c5e-1f2a-4b6c-8d7e-9f0a1b2c3d4e";

describe("pageContext", () => {
  it.each([
    [`/accounts/${ID}`, { accountId: ID, itemId: null, screen: "an account" }],
    [`/accounts/${ID}/review?x=1`, { accountId: ID, itemId: null, screen: "the account's review" }],
    [`/pages/${ID}#a`, { accountId: null, itemId: ID, screen: "a saved page" }],
    ["/inbox", { accountId: null, itemId: null, screen: "the Inbox" }],
    ["/accounts", { accountId: null, itemId: null, screen: "the accounts list" }],
    ["/somewhere", { accountId: null, itemId: null, screen: "the app" }],
    [null, { accountId: null, itemId: null, screen: "the app" }],
  ])("%s", (path, want) => {
    expect(pageContext(path)).toMatchObject(want);
  });
});
