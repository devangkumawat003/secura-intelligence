import { describe, expect, it } from "vitest";
import {
  companyRecords,
  crmRecordAddress,
  crmRecordText,
  crmRecordTitle,
  dealNeedsFetch,
  hasContactDetails,
  isEmailRecord,
  recordFromFlytForce,
  recordKindAndType,
  recordNeedsSave,
  scrubContactDetails,
  type CrmRecord,
} from "./crm-records";

describe("scrubContactDetails (S-local-82: no contact details are stored)", () => {
  const cases: { name: string; input: string; gone: string[]; kept: string[] }[] = [
    { name: "e-mail address", input: "Contact: write to jan.peeters@police.belgium.eu for the plan", gone: ["jan.peeters@police.belgium.eu"], kept: [] },
    { name: "e-mail in a sentence", input: "Bram (bram.schoors@police.belgium.eu) runs the drone unit", gone: ["bram.schoors@police.belgium.eu"], kept: ["Bram", "runs the drone unit"] },
    { name: "international phone", input: "Call him on +32 476 12 34 56 tomorrow", gone: ["+32 476 12 34 56"], kept: ["Call him on", "tomorrow"] },
    { name: "phone with dashes", input: "Office line 208-715-5894 is open", gone: ["208-715-5894"], kept: ["Office line", "is open"] },
    { name: "phone with brackets", input: "Reach (020) 7946 0958 for the unit", gone: ["(020) 7946 0958"], kept: ["for the unit"] },
    { name: "meeting link with token", input: "Join https://meet.google.com/ota-fcfj-knn?hs=224 now", gone: ["meet.google.com"], kept: ["Join", "now"] },
    { name: "dial-in lines", input: "Overview\nJoin by phone\n(US) +1 208-715-5894\nPIN: 195840006\nThey run 4 DJI Docks", gone: ["195840006", "208-715-5894", "Join by phone"], kept: ["Overview", "They run 4 DJI Docks"] },
    { name: "guest list until a blank line", input: "Guests\nHavish - organizer\nperson@hfsinclair.com\n\nThe zone bought a DJI Dock 3", gone: ["Havish", "hfsinclair"], kept: ["The zone bought a DJI Dock 3"] },
    { name: "organizer line", input: "Organizer: Someone Name\nThe pilot ends in March", gone: ["Someone Name"], kept: ["The pilot ends in March"] },
    { name: "mailto link", input: "Write <mailto:a.b@x.be> today", gone: ["mailto", "a.b@x.be"], kept: ["Write", "today"] },
  ];
  it.each(cases)("$name", ({ input, gone, kept }) => {
    const out = scrubContactDetails(input);
    for (const g of gone) expect(out).not.toContain(g);
    for (const k of kept) expect(out).toContain(k);
    expect(hasContactDetails(out)).toBe(false);
  });

  const keepCases: { name: string; input: string }[] = [
    { name: "ISO date", input: "Go-live on 2026-11-19 at the zone" },
    { name: "dotted date", input: "Tender closes 19.11.2026" },
    { name: "money with separators", input: "Budget of 1,200,000 euros approved" },
    { name: "money with dots", input: "Budget 1.200.000 EUR" },
    { name: "year range", input: "Plan for 2026-2027" },
    { name: "dock count", input: "Sold M4E & M4TD: 10; special camera 14,000 euros" },
    { name: "short reference", input: "Lot 3 of tender 2026/123" },
  ];
  it.each(keepCases)("keeps $name", ({ input }) => {
    expect(scrubContactDetails(input)).toBe(input);
    expect(hasContactDetails(input)).toBe(false);
  });

  it("drops Markdown bold markers so quotes read as sentences", () => {
    expect(scrubContactDetails("* Riga Police has **2** DJI Dock stations, __not__ more")).toBe("* Riga Police has 2 DJI Dock stations, not more");
  });

  it("hasContactDetails sees what the scrub would remove", () => {
    expect(hasContactDetails("mail x.y@z.com")).toBe(true);
    expect(hasContactDetails("ring +44 20 7946 0958")).toBe(true);
    expect(hasContactDetails("4 docks since 2025")).toBe(false);
  });
});

describe("recordKindAndType: what FlytForce returns, and what is never saved", () => {
  const cases: { name: string; raw: Record<string, string>; from: "meetings" | "notes"; want: ReturnType<typeof recordKindAndType> }[] = [
    { name: "Circleback meeting", raw: { interaction_type: "meeting", source: "circleback" }, from: "meetings", want: { kind: "call", type: "meeting_note" } },
    { name: "call interaction", raw: { interaction_type: "call", source: "mcp" }, from: "meetings", want: { kind: "call", type: "call" } },
    { name: "transcript", raw: { interaction_type: "call", source: "call_transcript" }, from: "meetings", want: { kind: "call", type: "call_transcript" } },
    { name: "[Signal] call summary", raw: { interaction_type: "note", source: "cbn-signal" }, from: "meetings", want: { kind: "note", type: "call_summary" } },
    { name: "hand note", raw: { interaction_type: "note", source: "mcp" }, from: "meetings", want: { kind: "note", type: "note" } },
    { name: "deal note", raw: { type: "deal_note" }, from: "notes", want: { kind: "note", type: "deal_note" } },
    { name: "deal comment", raw: { type: "deal_comment" }, from: "notes", want: { kind: "note", type: "deal_comment" } },
    { name: "interaction_meeting from list_notes", raw: { type: "interaction_meeting" }, from: "notes", want: { kind: "call", type: "meeting_note" } },
    { name: "interaction_email: never", raw: { type: "interaction_email" }, from: "notes", want: null },
    { name: "email interaction type: never", raw: { interaction_type: "email" }, from: "meetings", want: null },
    { name: "gmail source: never", raw: { interaction_type: "note", source: "gmail" }, from: "meetings", want: null },
    { name: "unknown type", raw: { interaction_type: "sms" }, from: "meetings", want: null },
  ];
  it.each(cases)("$name", ({ raw, from, want }) => expect(recordKindAndType(raw, from)).toEqual(want));
  it("isEmailRecord", () => {
    expect(isEmailRecord({ type: "interaction_email" })).toBe(true);
    expect(isEmailRecord({ interaction_type: "meeting", source: "circleback" })).toBe(false);
  });
});

describe("recordFromFlytForce", () => {
  const meeting = {
    id: "552c8ecb-721d-461b-9402-066db006f075",
    subject: "Riga Police <> FlytBase | Technical Workshop",
    content: "#### Overview\n* The unit runs two DJI Dock 2 sites\n* Contact john@riga.lv or +371 2000 0000",
    direction: "unknown",
    interaction_type: "meeting",
    occurred_at: "2026-07-28T10:00:00+00:00",
    deal_id: null,
    source: "circleback",
  };
  it("maps a meeting and scrubs it", () => {
    const r = recordFromFlytForce(meeting, "meetings");
    expect(r).toMatchObject({ kind: "call", type: "meeting_note", id: meeting.id, at: "2026-07-28T10:00:00.000Z", title: meeting.subject, dealId: null });
    expect(r?.body).toContain("two DJI Dock 2 sites");
    expect(r?.body).not.toContain("john@riga.lv");
    expect(r?.body).not.toContain("2000 0000");
  });
  it("drops an email row", () => expect(recordFromFlytForce({ type: "interaction_email", id: "a1", content: "Hello", created_at: "2026-11-19" }, "notes")).toBeNull());
  it("drops a machine-made note (inbound lead form, Lemlist backfill)", () => {
    expect(recordFromFlytForce({ type: "deal_note", id: "d1", content: "Auto-created from genuine Lemlist reply (DR outbound reporting backfill).\nQualification: DJI Dock verified", created_at: "2026-06-15" }, "notes")).toBeNull();
    expect(recordFromFlytForce({ type: "deal_note", id: "d2", content: "Auto-created from inbound lead.\nForm: contact-sales", created_at: "2026-11-19" }, "notes")).toBeNull();
  });
  it("keeps a deal note written by a person", () => {
    const r = recordFromFlytForce({ type: "deal_note", id: "7c3574b0-a862-4f17-87d0-04085df0fd09", deal_id: "7c3574b0-a862-4f17-87d0-04085df0fd09", content: "1. Need to convince CAA for DFR\n\nSold M4E & M4TD: 10", created_at: "2026-08-21T13:53:24.764311+00:00" }, "notes");
    expect(r).toMatchObject({ kind: "note", type: "deal_note", at: "2026-08-21T13:53:24.764Z" });
    expect(r?.body).toContain("Sold M4E & M4TD: 10");
  });
  it("drops rows with no id, a bad id or no words", () => {
    expect(recordFromFlytForce({ ...meeting, id: undefined }, "meetings")).toBeNull();
    expect(recordFromFlytForce({ ...meeting, id: "bad id/../x" }, "meetings")).toBeNull();
    expect(recordFromFlytForce({ ...meeting, content: "  " }, "meetings")).toBeNull();
  });
});

describe("companyRecords: one call is one source", () => {
  const rec = (over: Partial<CrmRecord>): CrmRecord => ({ kind: "call", type: "meeting_note", id: "m1", dealId: null, at: "2026-02-10T10:00:00.000Z", title: null, body: "x", ...over });
  it("keeps an id once (meetings first)", () => {
    const { records } = companyRecords([rec({ id: "a" })], [rec({ id: "a", type: "meeting_note" }), rec({ id: "b", kind: "note", type: "deal_note" })]);
    expect(records.map((r) => r.id)).toEqual(["a", "b"]);
  });
  it("drops a call summary within a day of a saved meeting", () => {
    const { records, dropped } = companyRecords([rec({ id: "m" }), rec({ id: "s", kind: "note", type: "call_summary", at: "2026-02-10T13:00:00.000Z" })], []);
    expect(records.map((r) => r.id)).toEqual(["m"]);
    expect(dropped).toEqual([{ id: "s", reason: "summary of a call that is saved" }]);
  });
  it("keeps a call summary when its call is not saved", () => {
    const { records } = companyRecords([rec({ id: "s", kind: "note", type: "call_summary", at: "2026-02-17T13:00:00.000Z" }), rec({ id: "m", at: "2026-02-10T10:00:00.000Z" })], []);
    expect(records.map((r) => r.id).sort()).toEqual(["m", "s"]);
  });
});

describe("addresses, text, cursor", () => {
  it("crmRecordAddress", () => {
    expect(crmRecordAddress("call", "abc-1")).toBe("secura://crm-call/abc-1");
    expect(crmRecordAddress("note", "n2")).toBe("secura://crm-note/n2");
  });
  it("crmRecordText heads the words with type, day, account and subject only", () => {
    const r: CrmRecord = { kind: "call", type: "call_transcript", id: "c", dealId: "d", at: "2026-10-06T08:00:00.000Z", title: "REUNIÓN GC", body: "Words" };
    expect(crmRecordText(r, "Civil Guard")).toBe("Call transcript · 2026-10-06\nAccount: Civil Guard\nSubject: REUNIÓN GC\n\nWords");
    expect(crmRecordTitle(r)).toBe("REUNIÓN GC");
    expect(crmRecordTitle({ ...r, title: null, type: "deal_note", kind: "note" })).toBe("Note · 2026-10-06");
  });
  it("dealNeedsFetch: activity since the cursor, or no cursor", () => {
    expect(dealNeedsFetch({ lastActivityAt: "2026-11-01T00:00:00Z", createdAt: null }, null)).toBe(true);
    expect(dealNeedsFetch({ lastActivityAt: "2026-11-01T00:00:00Z", createdAt: null }, "2026-11-10T00:00:00Z")).toBe(false);
    expect(dealNeedsFetch({ lastActivityAt: "2026-11-12T00:00:00Z", createdAt: null }, "2026-11-10T00:00:00Z")).toBe(true);
    expect(dealNeedsFetch({ lastActivityAt: null, createdAt: "2026-01-01T00:00:00Z" }, "2026-11-10T00:00:00Z")).toBe(false);
    expect(dealNeedsFetch({ lastActivityAt: null, createdAt: null }, "2026-11-10T00:00:00Z")).toBe(true);
  });
  it("recordNeedsSave: same id and hash → no write", () => {
    const saved = new Map([["r1", new Set(["h1"])]]);
    expect(recordNeedsSave("r1", "h1", saved)).toBe(false);
    expect(recordNeedsSave("r1", "h2", saved)).toBe(true);
    expect(recordNeedsSave("r2", "h1", saved)).toBe(true);
  });
});
