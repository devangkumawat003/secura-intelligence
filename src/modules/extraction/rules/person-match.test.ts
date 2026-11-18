import { describe, expect, it } from "vitest";
import { escapeLike, matchPerson, type PersonCandidate } from "./person-match";

const here = (personId: string, fullName: string, extra: Partial<PersonCandidate> = {}): PersonCandidate => ({ personId, fullName, link: "this_account", ...extra });
const linked = (personId: string, fullName: string, extra: Partial<PersonCandidate> = {}): PersonCandidate => ({ personId, fullName, link: "linked_account", ...extra });

describe("matchPerson (remediation plan Phase 3 item 5)", () => {
  const cases: { name: string; row: string; candidates: PersonCandidate[]; country: string | null; want: ReturnType<typeof matchPerson> }[] = [
    { row: "same account, exact name → link", name: "Kari Nordmann", candidates: [here("p1", "Kari Nordmann")], country: "NO", want: { kind: "link", personId: "p1", via: "this_account" } },
    { row: "same account, case and accents folded → link", name: "jose garcia", candidates: [here("p1", "José García")], country: "ES", want: { kind: "link", personId: "p1", via: "this_account" } },
    { row: "same account, native name → link", name: "Йосип Петров", candidates: [here("p1", "Josip Petrov", { nativeName: "Йосип Петров" })], country: "RS", want: { kind: "link", personId: "p1", via: "this_account" } },
    { row: "same person through two jobs here is one person → link", name: "Kari Nordmann", candidates: [here("p1", "Kari Nordmann"), here("p1", "Kari Nordmann")], country: "NO", want: { kind: "link", personId: "p1", via: "this_account" } },
    { row: "two namesakes at this account → mention", name: "Jan Jansen", candidates: [here("p1", "Jan Jansen"), here("p2", "Jan Jansen")], country: "NL", want: { kind: "mention", why: "ambiguous" } },
    { row: "a namesake whose only job is at another agency is never a candidate → mention", name: "John Smith", candidates: [], country: "GB", want: { kind: "mention", why: "none" } },
    { row: "this account wins over a namesake at a linked account", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { jobCountry: "NO" }), here("p1", "Kari Nordmann")], country: "NO", want: { kind: "link", personId: "p1", via: "this_account" } },
    { row: "linked parent / unit, same country → link", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { jobCountry: "NO" })], country: "NO", want: { kind: "link", personId: "p2", via: "linked_account" } },
    { row: "linked account, other country → mention", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { jobCountry: "DK" })], country: "NO", want: { kind: "mention", why: "none" } },
    { row: "linked account, the person's own country wins over the job's", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { personCountry: "SE", jobCountry: "NO" })], country: "NO", want: { kind: "mention", why: "none" } },
    { row: "linked account, the person's country unknown (ZZ) → the job's country counts", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { personCountry: "ZZ", jobCountry: "NO" })], country: "NO", want: { kind: "link", personId: "p2", via: "linked_account" } },
    { row: "linked account, no country on the account → mention", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { jobCountry: "NO" })], country: null, want: { kind: "mention", why: "none" } },
    { row: "linked account, unknown country ZZ → mention", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { jobCountry: "ZZ" })], country: "ZZ", want: { kind: "mention", why: "none" } },
    { row: "two namesakes at linked accounts → mention", name: "Kari Nordmann", candidates: [linked("p2", "Kari Nordmann", { jobCountry: "NO" }), linked("p3", "Kari Nordmann", { jobCountry: "NO" })], country: "NO", want: { kind: "mention", why: "ambiguous" } },
    { row: "a similar name is not the same name → mention", name: "Kari Nordman", candidates: [here("p1", "Kari Nordmann")], country: "NO", want: { kind: "mention", why: "none" } },
    { row: "a name with no letters → mention", name: "  ", candidates: [here("p1", "Kari Nordmann")], country: "NO", want: { kind: "mention", why: "no_name" } },
    { row: "a % in the name is a letter, not a wildcard", name: "K%", candidates: [here("p1", "Kari Nordmann")], country: "NO", want: { kind: "mention", why: "none" } },
  ];
  for (const c of cases) it(c.row, () => expect(matchPerson(c.name, c.candidates, { country: c.country })).toEqual(c.want));
});

describe("escapeLike", () => {
  it.each([
    ["Kari Nordmann", "Kari Nordmann"],
    ["50% Ltd", "50\\% Ltd"],
    ["first_name", "first\\_name"],
    ["a\\b", "a\\\\b"],
    ["%_%", "\\%\\_\\%"],
  ])("%s → %s", (input, want) => expect(escapeLike(input)).toBe(want));
});
