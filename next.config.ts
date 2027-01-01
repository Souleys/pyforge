import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pyodide"],
  typescript: { ignoreBuildErrors: true },
  async headers() {
    return [
      {
        // Always check for a new service worker on each visit.
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
    ];
  },
};

export default nextConfig;
