import type { MetadataRoute } from "next";

// Web app manifest: lets Android (and desktop) install PyForge as a standalone app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PyForge — Learn Python",
    short_name: "PyForge",
    description: "Learn Python with interactive lessons, real code in the browser, and an AI tutor.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#090c12",
    theme_color: "#090c12",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
