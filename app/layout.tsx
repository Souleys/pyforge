import type { Metadata, Viewport } from "next";
import "./globals.css";
import { THEME_IDS } from "@/lib/themes";
import ScrollToTop from "@/components/scroll-to-top";
import { PwaInit } from "@/components/pwa";

export const metadata: Metadata = {
  title: "PyForge — Learn Python from zero to career-ready",
  description:
    "A gamified, scaffolded Python school: interactive lessons, real Python execution, an AI tutor, projects, and career preparation.",
  applicationName: "PyForge",
  appleWebApp: { capable: true, title: "PyForge", statusBarStyle: "default" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#090c12",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('pyforge-theme');if(t&&${JSON.stringify(THEME_IDS)}.indexOf(t)>=0)document.documentElement.dataset.theme=t;}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-screen">
        <PwaInit />
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
