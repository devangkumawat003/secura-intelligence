import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Hosted web app (Vercel, 20 Nov 2026): pages read these files from disk at request time
  // (extraction/server/prompts.ts, collectors/server/queries.ts), so ship them with the functions.
  outputFileTracingIncludes: {
    "/**": ["./src/modules/extraction/prompts/**/*", "./src/modules/extraction/evals/gold/cases.json"],
  },
  // Uploaded files as sources (S-local-11): up to 15 MB plus multipart
  // overhead. The proxy (src/proxy.ts) buffers request bodies too, with its
  // own 10 MB default, so it needs the same headroom or bodies get cut off.
  experimental: {
    // Page speed (owner, 19 Nov 2026: "it is still slow"): keep a visited page in the browser's router cache for 30 s,
    // so going back to a tab, quick view or list you just saw is instant instead of re-running every query.
    // A Server Action's router.refresh() / revalidatePath clears it, so a person's own changes still show at once.
    // (30 s was Next.js's own default before 15.0.)
    staleTimes: {
      dynamic: 30,
    },
    serverActions: {
      bodySizeLimit: "16mb",
    },
    proxyClientMaxBodySize: "16mb",
  },
};

export default nextConfig;
