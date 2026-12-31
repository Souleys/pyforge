"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { scrollPageToTop } from "@/lib/scroll";

/**
 * Shared route-change scroll behaviour for every page.
 * A new URL starts at the top of the page, except:
 * - browser back/forward, which keeps its normal restore behaviour;
 * - URLs with a hash target, which scroll to that in-page anchor.
 */
export default function ScrollToTop() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const skipPath = useRef<string | null>(null);

  useEffect(() => {
    const onPopState = () => {
      // Back/forward: let the browser/Next.js restore the old position.
      skipPath.current = window.location.pathname;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    if (window.location.hash) return;
    if (skipPath.current === pathname) {
      skipPath.current = null;
      return;
    }
    skipPath.current = null;
    scrollPageToTop();
  }, [pathname]);

  return null;
}
