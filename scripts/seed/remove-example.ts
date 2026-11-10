/**
 * Removes the PRD example data (scripts/seed/example.ts) from the database.
 * Finds rows from the manifest and/or the reserved `.example` TLD; leaves
 * everything else untouched. Usage: npm run seed:remove
 */
import { loadEnv, readManifest, removeExample, serviceClient } from "./lib";

async function main(): Promise<void> {
  const env = loadEnv();
  const db = serviceClient(env);
  const manifest = readManifest();
  console.log(manifest ? "Removing example data (manifest + .example URLs)…" : "No manifest; removing by .example URLs…");
  const ids = await removeExample(db, manifest);
  console.table(
    Object.fromEntries(Object.entries(ids).map(([k, v]) => [k, { removed: v.length }])),
  );
  console.log("Example data removed.");
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
