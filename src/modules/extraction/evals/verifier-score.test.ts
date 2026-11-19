import { describe, expect, it } from "vitest";
import { parseStoredVerifierScore, scoreVerifier, verifierGate, VERIFIER_GATE_TOLERANCE, type VerifierScoredRow } from "./verifier-score";

const rows = (spec: [string, "rejected" | "accepted", VerifierScoredRow["verdict"], number][]): VerifierScoredRow[] =>
  spec.flatMap(([question, label, verdict, n]) => Array.from({ length: n }, () => ({ question, label, verdict })));

describe("scoreVerifier", () => {
  it.each([
    { name: "wrong and not_supported both count as flagged", spec: [["stage", "rejected", "wrong", 1], ["stage", "rejected", "not_supported", 1], ["stage", "rejected", "ok", 2]] as const, fr: 0.5, fa: 0 },
    { name: "no verdict is not flagged", spec: [["dock", "rejected", "none", 1], ["dock", "accepted", "none", 1]] as const, fr: 0, fa: 0 },
    { name: "accepted rows flagged", spec: [["people", "accepted", "wrong", 1], ["people", "accepted", "ok", 3]] as const, fr: 0, fa: 0.25 },
  ])("$name", ({ spec, fr, fa }) => {
    const s = scoreVerifier(rows(spec.map((x) => [...x]) as never), { setVersion: 1 });
    expect(s.flaggedRejected).toBe(fr);
    expect(s.flaggedAccepted).toBe(fa);
    expect(s.cases).toBe(spec.reduce((n, x) => n + x[3], 0));
  });

  it("splits by question", () => {
    const s = scoreVerifier(rows([["stage", "rejected", "wrong", 2], ["money", "accepted", "wrong", 1], ["money", "accepted", "ok", 1]]), { setVersion: 1 });
    expect(s.byQuestion.stage).toMatchObject({ rejected: 2, flaggedRejected: 2 });
    expect(s.byQuestion.money).toMatchObject({ accepted: 2, flaggedAccepted: 1 });
  });
});

describe("verifierGate", () => {
  const live = { flaggedRejected: 0.3, flaggedAccepted: 0.1, cases: 300, setVersion: 1, scorer: 1 };
  it.each([
    { name: "more rejected flagged, same accepted → pass", c: { ...live, flaggedRejected: 0.5 }, ok: true },
    { name: "more rejected, accepted within tolerance → pass", c: { ...live, flaggedRejected: 0.5, flaggedAccepted: 0.1 + VERIFIER_GATE_TOLERANCE }, ok: true },
    { name: "more rejected, accepted above tolerance → fail", c: { ...live, flaggedRejected: 0.5, flaggedAccepted: 0.13 }, ok: false },
    { name: "same rejected → fail (must be more)", c: { ...live }, ok: false },
    { name: "another test set → fail", c: { ...live, flaggedRejected: 0.9, setVersion: 2 }, ok: false },
    { name: "another row count → fail", c: { ...live, flaggedRejected: 0.9, cases: 299 }, ok: false },
  ])("$name", ({ c, ok }) => {
    expect(verifierGate(c, live).ok).toBe(ok);
  });

  it("fails with no live score", () => {
    expect(verifierGate(live, null).ok).toBe(false);
  });

  it("reads a stored score and ignores a reader score", () => {
    expect(parseStoredVerifierScore({ flaggedRejected: 0.4, flaggedAccepted: 0.1, cases: 10, setVersion: 1 })).toMatchObject({ scorer: 1 });
    expect(parseStoredVerifierScore({ precision: 0.4, recall: 0.5, cases: 120 })).toBeNull();
    expect(parseStoredVerifierScore(null)).toBeNull();
  });
});
