import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pyodide"],
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
