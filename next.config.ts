import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pyodide", "kokoro-js", "@huggingface/transformers"],
  outputFileTracingIncludes: {
    "/api/grade/**": ["./node_modules/pyodide/**"],
    "/api/projects/**": ["./node_modules/pyodide/**"],
    "/api/lessons/**": ["./node_modules/pyodide/**"],
    "/api/bosses/**": ["./node_modules/pyodide/**"],
    "/api/side/**": ["./node_modules/pyodide/**"],
    "/api/reviews/**": ["./node_modules/pyodide/**"],
  },
  async headers() {
    return [
      {
        // Always check for a new service worker on each visit.
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
      {
        source: "/pyodide/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/pyodide-worker.js",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
