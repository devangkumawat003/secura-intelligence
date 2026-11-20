import { describe, expect, it } from "vitest";
import { CLAIM_VALUE_SCHEMAS } from "./claim-types";

// S-local-102: company_revenue values.
describe("company_revenue value", () => {
  const schema = CLAIM_VALUE_SCHEMAS.company_revenue;
  it.each([
    [{ amount: 25590035, currency: "EUR", fiscal_year: 2024 }, true],
    [{ amount: 12000000, currency: "SEK", fiscal_year: 2025, scope: "group" }, true],
    [{ amount: 0, currency: "EUR", fiscal_year: 2024 }, false],
    [{ amount: 1000, currency: "euro", fiscal_year: 2024 }, false],
    [{ amount: 1000, currency: "EUR", fiscal_year: 1999 }, false],
    [{ amount: 1000, currency: "EUR" }, false],
  ])("%j → %s", (value, ok) => {
    expect(schema.safeParse(value).success).toBe(ok);
  });
  it("scope defaults to company", () => {
    expect(schema.parse({ amount: 1, currency: "EUR", fiscal_year: 2024 }).scope).toBe("company");
  });
});

describe("company_revenue basis (S-local-107 load)", () => {
  it("accepts filing, annual_report and ranking, and nothing else", async () => {
    const { CLAIM_VALUE_SCHEMAS } = await import("./claim-types");
    const base = { amount: 1_000_000, currency: "EUR", fiscal_year: 2025 };
    for (const basis of ["filing", "annual_report", "ranking"]) expect(CLAIM_VALUE_SCHEMAS.company_revenue.safeParse({ ...base, basis }).success).toBe(true);
    expect(CLAIM_VALUE_SCHEMAS.company_revenue.safeParse({ ...base, basis: "estimate" }).success).toBe(false);
    expect(CLAIM_VALUE_SCHEMAS.company_revenue.safeParse(base).success).toBe(true);
  });
});
