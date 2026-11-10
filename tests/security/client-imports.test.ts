import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * NFR-9: the service-role client and server env never reach a client bundle.
 * Every "use client" file is read; none may import the admin Supabase client,
 * server env, the Slack or job-auth helpers, a module's server entry or
 * `server-only`. (Server Actions are allowed: they are "use server" files.)
 */
const ROOT = path.join(process.cwd(), "src");
const FORBIDDEN = [/@\/shared\/supabase\/admin/, /@\/shared\/server-env/, /@\/modules\/[^"']+\/server["']/, /from ["']server-only["']/, /@\/shared\/slack/, /@\/shared\/job-auth/];

function files(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return files(p);
    return /\.(ts|tsx)$/.test(d.name) && !d.name.endsWith(".test.ts") ? [p] : [];
  });
}

const clientFiles = files(ROOT).filter((f) => /^\s*["']use client["']/.test(fs.readFileSync(f, "utf8")));

describe("NFR-9 no server-only imports in client files", () => {
  it("finds the client files", () => {
    expect(clientFiles.length).toBeGreaterThan(20);
  });

  it.each(clientFiles.map((f) => [path.relative(process.cwd(), f)]))("%s", (rel) => {
    const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
    const imports = [...src.matchAll(/^import[^;]*?from\s+["'][^"']+["']/gm)].map((m) => m[0]).filter((l) => !/^import\s+type\s/.test(l));
    expect(imports.filter((l) => FORBIDDEN.some((re) => re.test(l)))).toEqual([]);
  });
});
