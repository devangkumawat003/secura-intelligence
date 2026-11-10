import { describe, expect, it } from "vitest";
import { DEFAULT_WARM_PATH_PARAMS } from "./vocab";
import {
  bestStrength,
  checkedRecently,
  suggestWarmPaths,
  type WarmPathCrmAccount,
  type WarmPathInput,
  type WarmPathJob,
} from "./warm-paths";

const TODAY = new Date("2026-10-30T00:00:00Z");
const RECENT = "2026-06-01T00:00:00Z";
const OLD = "2025-01-01T00:00:00Z";

const target = { id: "t", name: "Hamburg Police", countryCode: "DE", region: "Hamburg", parentAccountId: null };
const customer = (over: Partial<WarmPathCrmAccount> = {}): WarmPathCrmAccount => ({
  linkId: "l-c",
  accountId: "c",
  accountName: "Bremen Police",
  kind: "customer",
  status: "live",
  referenceOk: true,
  countryCode: "DE",
  region: "Bremen",
  ...over,
});
const job = (over: Partial<WarmPathJob>): WarmPathJob => ({
  employmentId: "e",
  personId: "p",
  personName: "Anna Berg",
  accountId: "t",
  endDate: null,
  lastVerifiedAt: RECENT,
  ...over,
});

const base = (over: Partial<WarmPathInput> = {}): WarmPathInput => ({
  target,
  jobs: [],
  connectorJobs: [],
  crmAccounts: [],
  crmContacts: [],
  relationships: [],
  memberships: [],
  appearances: [],
  parents: {},
  ...over,
});

const run = (input: WarmPathInput) => suggestWarmPaths(input, DEFAULT_WARM_PATH_PARAMS, TODAY);

describe("checkedRecently (FR-CHAMP-6: a job counts only when checked within 12 months)", () => {
  it.each([
    ["checked 4 months ago", RECENT, true],
    ["checked 22 months ago", OLD, false],
    ["exactly 12 months ago", "2025-10-30T00:00:00Z", true],
    ["13 months ago", "2025-09-15T00:00:00Z", false],
    ["never checked", null, false],
    ["garbage", "not a date", false],
  ])("%s → %s", (_, at, expected) => {
    expect(checkedRecently(at, 12, TODAY)).toBe(expected);
  });
});

describe("former colleague (strong)", () => {
  const input = base({
    jobs: [job({ employmentId: "e1" }), job({ employmentId: "e2", accountId: "c", endDate: "2024-03-31" })],
    crmAccounts: [customer()],
  });

  it("suggests when the target person once worked at a reference customer", () => {
    const [path] = run(input);
    expect(path).toMatchObject({
      linkType: "former_colleague",
      strength: "strong",
      targetPersonId: "p",
      connectorAccountId: "c",
      connectorPersonId: null,
      words: "Anna Berg worked at Bremen Police (a Secura customer) until 2024.",
    });
    expect(path?.evidence).toEqual([
      { kind: "employment", id: "e2" },
      { kind: "crm_link", id: "l-c" },
    ]);
  });

  const notSuggested: [string, Partial<WarmPathInput>][] = [
    ["customer not live", { crmAccounts: [customer({ status: "churned" })] }],
    ["customer has not agreed to give references", { crmAccounts: [customer({ referenceOk: false })] }],
    ["a prospect, not a customer", { crmAccounts: [customer({ kind: "prospect" })] }],
    [
      "target person's current job not checked in 12 months",
      { jobs: [job({ employmentId: "e1", lastVerifiedAt: OLD }), job({ employmentId: "e2", accountId: "c", endDate: "2024-03-31" })] },
    ],
    ["the person no longer works at the target", { jobs: [job({ employmentId: "e1", endDate: "2026-01-01" }), job({ employmentId: "e2", accountId: "c", endDate: "2024-03-31" })] }],
  ];
  it.each(notSuggested)("not suggested: %s", (_, over) => {
    expect(run({ ...input, ...over })).toEqual([]);
  });

  it("the customer itself is never its own connector", () => {
    expect(run(base({ target: { ...target, id: "c" }, jobs: [job({ accountId: "c" })], crmAccounts: [customer()] }))).toEqual([]);
  });
});

describe("already a CRM contact (strong)", () => {
  it("suggests for a current, checked person who is an Argus contact", () => {
    const paths = run(base({ jobs: [job({})], crmContacts: [{ linkId: "l-p", personId: "p", companyName: "Bremen Police" }] }));
    expect(paths).toHaveLength(1);
    expect(paths[0]).toMatchObject({
      linkType: "crm_contact",
      strength: "strong",
      targetPersonId: "p",
      connectorPersonId: "p",
      words: "Anna Berg is already a contact in our CRM (Bremen Police).",
    });
  });

  it("ignores contacts who are not currently at the target", () => {
    expect(run(base({ crmContacts: [{ linkId: "l-p", personId: "p", companyName: null }] }))).toEqual([]);
  });
});

describe("partner already there / formal tie (strong)", () => {
  const partner = customer({ linkId: "l-p", accountId: "pa", accountName: "DroneWorks", kind: "partner" });

  it("an open integrator relationship with a live partner", () => {
    const paths = run(
      base({
        crmAccounts: [partner],
        relationships: [{ id: "r1", fromAccountId: "pa", toAccountId: "t", relType: "integrator_for", until: null }],
      }),
    );
    expect(paths[0]).toMatchObject({
      linkType: "partner_selling",
      connectorAccountId: "pa",
      words: "DroneWorks (a Secura partner) is the integrator for Hamburg Police.",
      evidence: [
        { kind: "relationship", id: "r1" },
        { kind: "crm_link", id: "l-p" },
      ],
    });
  });

  it("a closed relationship does not count", () => {
    expect(
      run(
        base({
          crmAccounts: [partner],
          relationships: [{ id: "r1", fromAccountId: "pa", toAccountId: "t", relType: "integrator_for", until: "2025-01-01" }],
        }),
      ),
    ).toEqual([]);
  });

  it("a parent body that is a reference customer is a formal tie", () => {
    const paths = run(base({ target: { ...target, parentAccountId: "c" }, crmAccounts: [customer()] }));
    expect(paths[0]).toMatchObject({
      linkType: "formal_tie",
      strength: "strong",
      words: "Hamburg Police is part of Bremen Police (a Secura customer).",
    });
  });

  it("a child unit that is a reference customer is a formal tie", () => {
    const paths = run(base({ crmAccounts: [customer()], parents: { c: "t" } }));
    expect(paths[0]?.words).toBe("Bremen Police (a Secura customer) is part of Hamburg Police.");
  });
});

describe("same group / same panel / same event", () => {
  const connectorJob = job({ employmentId: "e9", personId: "q", personName: "Jonas Falk", accountId: "c" });
  const withPeople = base({ jobs: [job({})], connectorJobs: [connectorJob], crmAccounts: [customer()] });

  it("same open group → medium", () => {
    const paths = run({
      ...withPeople,
      memberships: [
        { id: "m1", personId: "p", communityId: "g", communityName: "DFR Working Group", until: null },
        { id: "m2", personId: "q", communityId: "g", communityName: "DFR Working Group", until: null },
      ],
    });
    expect(paths[0]).toMatchObject({
      linkType: "same_community",
      strength: "medium",
      targetPersonId: "p",
      connectorPersonId: "q",
      connectorAccountId: "c",
      words: "Anna Berg and Jonas Falk (Bremen Police, a Secura customer) are both in DFR Working Group.",
    });
  });

  it("a membership that ended does not count", () => {
    expect(
      run({
        ...withPeople,
        memberships: [
          { id: "m1", personId: "p", communityId: "g", communityName: "G", until: "2025-01-01" },
          { id: "m2", personId: "q", communityId: "g", communityName: "G", until: null },
        ],
      }),
    ).toEqual([]);
  });

  it("both spoke at the same edition → same panel (medium)", () => {
    const paths = run({
      ...withPeople,
      appearances: [
        { id: "a1", personId: "p", editionId: "ed", editionTitle: "DFR Summit 2026", role: "speaker" },
        { id: "a2", personId: "q", editionId: "ed", editionTitle: "DFR Summit 2026", role: "panellist" },
      ],
    });
    expect(paths[0]).toMatchObject({ linkType: "same_panel", strength: "medium" });
    expect(paths[0]?.words).toBe("Anna Berg and Jonas Falk (Bremen Police, a Secura customer) both spoke at DFR Summit 2026.");
  });

  it("one attended, one spoke → same event (weak)", () => {
    const paths = run({
      ...withPeople,
      appearances: [
        { id: "a1", personId: "p", editionId: "ed", editionTitle: "DFR Summit 2026", role: "attendee" },
        { id: "a2", personId: "q", editionId: "ed", editionTitle: "DFR Summit 2026", role: "speaker" },
      ],
    });
    expect(paths[0]).toMatchObject({ linkType: "same_event", strength: "weak" });
  });

  it("the connector person's job must be checked in 12 months too", () => {
    expect(
      run({
        ...withPeople,
        connectorJobs: [{ ...connectorJob, lastVerifiedAt: OLD }],
        memberships: [
          { id: "m1", personId: "p", communityId: "g", communityName: "G", until: null },
          { id: "m2", personId: "q", communityId: "g", communityName: "G", until: null },
        ],
      }),
    ).toEqual([]);
  });
});

describe("nearby customer (nearby, no references gate)", () => {
  it("same country and region", () => {
    const paths = run(base({ crmAccounts: [customer({ region: "hamburg", referenceOk: false })] }));
    expect(paths[0]).toMatchObject({
      linkType: "nearby_customer",
      strength: "nearby",
      connectorAccountId: "c",
      words: "Bremen Police is a Secura customer in the same region (Hamburg).",
    });
  });

  it.each([
    ["different region", customer({ region: "Bremen" })],
    ["no region on the customer", customer({ region: null })],
    ["different country", customer({ region: "Hamburg", countryCode: "AT" })],
    ["not live", customer({ region: "Hamburg", status: "lost" })],
  ])("not suggested: %s", (_, c) => {
    expect(run(base({ crmAccounts: [c] }))).toEqual([]);
  });

  it("not suggested when the target has no region", () => {
    expect(run(base({ target: { ...target, region: null }, crmAccounts: [customer({ region: "Hamburg" })] }))).toEqual([]);
  });
});

describe("ordering and dedupe", () => {
  it("strong first, then medium, weak, nearby; duplicates collapse", () => {
    const paths = run(
      base({
        jobs: [job({ employmentId: "e1" }), job({ employmentId: "e2", accountId: "c", endDate: "2024-03-31" })],
        crmAccounts: [customer({ region: "Hamburg" }), customer({ region: "Hamburg", linkId: "dup" })],
      }),
    );
    expect(paths.map((p) => p.linkType)).toEqual(["former_colleague", "nearby_customer"]);
  });

  it("bestStrength picks the strongest", () => {
    expect(bestStrength([{ strength: "nearby" }, { strength: "medium" }, { strength: "weak" }])).toBe("medium");
    expect(bestStrength([])).toBeNull();
  });
});
