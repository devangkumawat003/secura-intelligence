/**
 * Markers of rows left by DB tests and e2e scripts (one definition): pages on `https://test-run-<id>.secura.invalid/…`
 * (tests/db/helpers.ts), accounts in country ZZ or named "E2E …" (scripts/e2e/ai-off.ts). Read by the nightly
 * "Test data present" check (S-local-65, LIKE patterns) and by scripts/dev/remove-test-data.ts (dev clean-up).
 */
export const TEST_DATA_MARKERS = {
  /** SQL LIKE pattern on source_item.normalized_url. */
  urlLike: "https://test-run-%.secura.invalid%",
  countryCode: "ZZ",
  /** SQL LIKE pattern on account.canonical_name. */
  accountNameLike: "E2E %",
} as const;
