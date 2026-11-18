// Seed-only module redirects so the app's own server actions run in a script
// (see scripts/seed/real/shim). Nothing in src/ changes.
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const shim = (f) => pathToFileURL(path.join(import.meta.dirname, "shim", f)).href;
const MAP = {
  "@/shared/supabase/server": shim("supabase-server.ts"),
  "next/cache": shim("next-cache.ts"),
  "server-only": shim("server-only.ts"),
};

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.endsWith(".css")) return next(shim("css-module.ts"), context);
    const target = MAP[specifier];
    return target ? next(target, context) : next(specifier, context);
  },
});
