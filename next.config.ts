import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Blade is built on styled-components v5; the SWC transform keeps class
  // names stable between server render and hydration.
  compiler: {
    styledComponents: true,
  },
  // Uploaded files as sources (S-local-11): up to 15 MB plus multipart
  // overhead. The proxy (src/proxy.ts) buffers request bodies too, with its
  // own 10 MB default, so it needs the same headroom or bodies get cut off.
  experimental: {
    serverActions: {
      bodySizeLimit: "16mb",
    },
    proxyClientMaxBodySize: "16mb",
  },
};

export default nextConfig;
