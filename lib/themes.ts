// Theme catalogue shared by the app shell, the profile page, the server and the
// flash-free startup script in app/layout.tsx. The actual colours live in
// app/globals.css under [data-theme="..."] selectors.

export const THEME_IDS = [
  "light",
  "dark",
  "oled",
  "neon",
  "pastel-dark",
  "pastel-light",
  "nordic",
  "warm-retro",
  "monochrome",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME: ThemeId = "dark";

export type ThemeMeta = {
  id: ThemeId;
  label: string;
  description: string;
  dark: boolean;
  /** Colours used only for the small preview swatch in the picker. */
  preview: { bg: string; surface: string; accent: string };
};

export const THEMES: ThemeMeta[] = [
  { id: "light", label: "Light", description: "Bright and clean", dark: false, preview: { bg: "#f4f6fb", surface: "#ffffff", accent: "#0f766e" } },
  { id: "dark", label: "Dark", description: "Default dark blue-grey", dark: true, preview: { bg: "#090c12", surface: "#161c29", accent: "#5eead4" } },
  { id: "oled", label: "OLED", description: "Pure black background", dark: true, preview: { bg: "#000000", surface: "#111111", accent: "#5eead4" } },
  { id: "neon", label: "Neon", description: "Bright neon on near-black", dark: true, preview: { bg: "#06040f", surface: "#150f2e", accent: "#00f5d4" } },
  { id: "pastel-dark", label: "Pastel dark", description: "Soft colours on deep violet", dark: true, preview: { bg: "#1d1a28", surface: "#322d42", accent: "#a7f3d0" } },
  { id: "pastel-light", label: "Pastel light", description: "Soft colours on pale lilac", dark: false, preview: { bg: "#faf5ff", surface: "#f1e8fb", accent: "#6d28d9" } },
  { id: "nordic", label: "Nordic / cool", description: "Cool blue-grey", dark: true, preview: { bg: "#242933", surface: "#3b4252", accent: "#88c0d0" } },
  { id: "warm-retro", label: "Warm retro", description: "Warm paper and rust", dark: false, preview: { bg: "#f5ead6", surface: "#efe0c4", accent: "#9a4508" } },
  { id: "monochrome", label: "Monochrome", description: "Greys only", dark: true, preview: { bg: "#0d0d0d", surface: "#222222", accent: "#f0f0f0" } },
];

const THEME_MAP = Object.fromEntries(THEMES.map((t) => [t.id, t])) as Record<ThemeId, ThemeMeta>;

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && (THEME_IDS as readonly string[]).includes(value);
}

export function themeMeta(id: ThemeId | string | null | undefined): ThemeMeta {
  return isThemeId(id) ? THEME_MAP[id] : THEME_MAP[DEFAULT_THEME];
}
