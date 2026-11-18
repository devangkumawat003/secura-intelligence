import fs from "node:fs";
import path from "node:path";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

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

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...boundaryRules,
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
