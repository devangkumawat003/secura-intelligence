// Server-only public entry of the claims module.
import "server-only";

// P5: two parallel work streams each own one barrel file (no shared edits).
export * from "./public-write"; // quote → claim / evidence on a saved page
export * from "./public-read"; // claim page, signal queue, nav counts
