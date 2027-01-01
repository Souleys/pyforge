import { PYFORGE_AUTHOR } from "./project";

export function AboutFooter() {
  return (
    <footer className="mx-auto flex max-w-5xl items-center justify-between px-6 py-8 text-sm text-about-muted">
      <span>Pyforge</span>
      <span>Made by {PYFORGE_AUTHOR}</span>
    </footer>
  );
}
