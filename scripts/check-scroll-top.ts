// Checks the shared scroll-to-top helper: it jumps to the top instantly and the
// wiring covers route changes, same-URL view swaps, back/forward and anchors.
// Prints one JSON line.
import fs from "node:fs";
import path from "node:path";
import { scrollPageToTop } from "../lib/scroll";

const problems: string[] = [];
function check(ok: boolean, message: string) {
  if (!ok) problems.push(message);
}

// 1. The helper scrolls the window to the top instantly (no smooth animation).
const calls: unknown[] = [];
(globalThis as { window?: unknown }).window = {
  scrollX: 14,
  scrollTo: (arg: unknown) => calls.push(arg),
};
scrollPageToTop();
const first = calls[0] as { top?: number; left?: number; behavior?: string } | undefined;
check(calls.length === 1, `scrollTo should be called once, got ${calls.length}`);
check(first?.top === 0, `scrollTo should target top 0, got ${JSON.stringify(first)}`);
check(first?.left === 14, `scrollTo should keep horizontal position, got ${JSON.stringify(first)}`);
check(first?.behavior === "instant", `scrollTo should be instant, got ${JSON.stringify(first)}`);

const helperSource = fs.readFileSync(path.join(process.cwd(), "lib", "scroll.ts"), "utf8");
check(!helperSource.includes('"smooth"') && !helperSource.includes("'smooth'"), "the shared scroll helper must not use smooth scrolling");

// 2. Route changes use one shared component in the root layout.
const rootLayout = fs.readFileSync(path.join(process.cwd(), "app", "layout.tsx"), "utf8");
check(rootLayout.includes("ScrollToTop"), "root layout should mount the shared ScrollToTop component");
const routeScroll = fs.readFileSync(path.join(process.cwd(), "components", "scroll-to-top.tsx"), "utf8");
check(routeScroll.includes("usePathname"), "ScrollToTop should react to pathname changes");
check(routeScroll.includes("scrollPageToTop"), "ScrollToTop should use the shared helper");
check(routeScroll.includes('addEventListener("popstate"'), "ScrollToTop should detect browser back/forward");
check(routeScroll.includes("window.location.hash"), "ScrollToTop should leave hash anchors alone");

// 3. Same-URL view swaps call the shared helper.
const wiring: [string, boolean][] = [
  [path.join("components", "lesson-player.tsx"), true],
  [path.join("app", "(app)", "review", "page.tsx"), true],
  [path.join("app", "(app)", "bosses", "[id]", "page.tsx"), true],
  [path.join("app", "(app)", "career", "interview", "[id]", "page.tsx"), true],
  [path.join("components", "exercise-panel.tsx"), false],
];
for (const [rel, shouldScroll] of wiring) {
  const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
  check(src.includes("scrollPageToTop") === shouldScroll, `${rel} ${shouldScroll ? "should" : "must not"} call scrollPageToTop`);
}

console.log(JSON.stringify({ ok: problems.length === 0, problems, scrollCall: first }));
process.exit(problems.length === 0 ? 0 : 1);
