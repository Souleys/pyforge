// Shared page scrolling helpers. The jump is always instant (never smooth),
// so it also respects reduced-motion settings.
export function scrollPageToTop(): void {
  if (typeof window === "undefined") return;
  try {
    window.scrollTo({ top: 0, left: window.scrollX, behavior: "instant" as ScrollBehavior });
  } catch {
    window.scrollTo(0, 0);
  }
}
