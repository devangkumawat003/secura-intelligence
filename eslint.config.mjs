import fs from "node:fs";
import path from "node:path";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import secura from "./eslint-rules/secura.mjs";

/**
 * Module boundaries (PRD 14.3/14.4): code may import another module only
 * through its public entries: `@/modules/<name>` (index.ts, client-safe:
 * rules, vocab, types) or `@/modules/<name>/server` (server.ts, server-only:
 * queries, actions, page panels). Never its internals.
 * Inside a module, use relative imports for its own files.
 */
const modulesDir = path.join(import.meta.dirname, "src/modules");
const moduleNames = fs.existsSync(modulesDir)
  ? fs.readdirSync(modulesDir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
  : [];

const deepImportMessage =
  "Import other modules only through '@/modules/<name>' (client-safe) or '@/modules/<name>/server' (server-only). See CLAUDE.md › Module map and boundaries.";

/** Relative paths that climb out of module `name` into a sibling module. */
function relativeEscapes(name) {
  const group = moduleNames.filter((m) => m !== name).flatMap((m) => [`**/../${m}`, `**/../${m}/**`]);
  return group.length ? [{ group, message: deepImportMessage }] : [];
}

const boundaryRules = [
  // Outside src/modules (routes, shared): no deep imports into any module.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/modules/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [{ group: ["@/modules/*/**", "!@/modules/*/server"], message: deepImportMessage }] }],
    },
  },
  // shared/ must not depend on modules at all.
  {
    files: ["src/shared/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ group: ["@/modules/**", "@/app/**"], message: "src/shared must not import modules or routes." }] },
      ],
    },
  },
  // Inside module X: no deep imports into other modules, no escaping with ../../<other>.
  ...moduleNames.map((name) => ({
    files: [`src/modules/${name}/**/*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*/**", `!@/modules/${name}/**`, "!@/modules/*/server"],
              message: deepImportMessage,
            },
            ...relativeEscapes(name),
            { group: ["@/app/**"], message: "Modules must not import routes." },
          ],
        },
      ],
    },
  })),
];

/**
 * Remediation plan Phase 6 (19 Nov 2026): guardrails for the audit's five bug patterns (eslint-rules/secura.mjs).
 * Violations that existed when the rules were switched on are frozen in eslint-suppressions.json; new code must pass.
 * After fixing a frozen site run `npm run lint:prune`.
 */
const guardrails = [
  {
    files: ["src/**/*.{ts,tsx,mts}", "scripts/**/*.{ts,tsx,mts}"],
    ignores: ["**/*.test.ts", "**/*.test.tsx"],
    plugins: { secura },
    rules: {
      "secura/no-limit-over-max-rows": "error",
      "secura/in-list-chunked": "error",
      "secura/select-all-ordered": "error",
      "secura/db-error-checked": "error",
      "secura/no-swallowed-db-error": "error",
      "secura/job-begin-via-with-job": "error",
    },
  },
  // withJob / beginJob (src/shared/jobs.ts) is the one place that calls job_begin / job_finish.
  // Allow-list: crm/server/sync.ts checks every outcome and finishes on every path, but has no heartbeat yet; it is
  // owned by the CRM work in progress (19 Nov 2026). TODO(remediation Phase 6): move it to withJob, then drop this line.
  { files: ["src/shared/jobs.ts", "src/modules/crm/server/sync.ts"], rules: { "secura/job-begin-via-with-job": "off" } },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...boundaryRules,
  ...guardrails,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/ban-ts-comment": "error",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generated database types
    "src/shared/db/types.ts",
    // Design-canvas generators (Python + a Playwright measure script), not app code
    "docs/design/v8-boards/**",
  ]),
]);

export default eslintConfig;
