import { isAllFlagsSolved, isAnyFlagSolved } from "./ctf";

export type ThemeId =
  | "dark"
  | "light"
  | "catppuccin"
  | "matrix"
  | "amber"
  | "nord"
  | "dracula"
  | "synthwave"
  | "redteam";

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  scheme: "dark" | "light";
  themeColor: string;
  unlock?: "any" | "all";
  quip: string;
}

export const THEMES: ThemeMeta[] = [
  {
    id: "dark",
    label: "dark",
    scheme: "dark",
    themeColor: "#141210",
    quip: "warm dark. the default.",
  },
  {
    id: "light",
    label: "light",
    scheme: "light",
    themeColor: "#f5f0e4",
    quip: "light mode. bold choice.",
  },
  {
    id: "catppuccin",
    label: "catppuccin",
    scheme: "dark",
    themeColor: "#1e1e2e",
    quip: "catppuccin mocha. cozy.",
  },
  {
    id: "matrix",
    label: "matrix",
    scheme: "dark",
    themeColor: "#050a05",
    quip: "phosphor green CRT. follow the white rabbit.",
  },
  {
    id: "amber",
    label: "amber",
    scheme: "dark",
    themeColor: "#0d0802",
    quip: "1984 amber CRT. warm phosphor glow.",
  },
  {
    id: "nord",
    label: "nord",
    scheme: "dark",
    themeColor: "#2e3440",
    quip: "nordic frost. clean and calm.",
  },
  {
    id: "dracula",
    label: "dracula",
    scheme: "dark",
    themeColor: "#1e1f29",
    quip: "dracula. dark mode classic.",
  },
  {
    id: "synthwave",
    label: "synthwave",
    scheme: "dark",
    themeColor: "#140b24",
    unlock: "any",
    quip: "synthwave unlocked. welcome to 1989.",
  },
  {
    id: "redteam",
    label: "redteam",
    scheme: "dark",
    themeColor: "#0c0608",
    unlock: "all",
    quip: "redteam ops. root access confirmed.",
  },
];

export const THEME_MAP: Record<string, ThemeMeta> = Object.fromEntries(
  THEMES.map((t) => [t.id, t]),
);

export const THEME_STORAGE_KEY = "aitronz-theme";

export function isThemeUnlocked(meta: ThemeMeta): boolean {
  if (!meta.unlock) return true;
  if (meta.unlock === "any") return isAnyFlagSolved();
  return isAllFlagsSolved();
}

export function getActiveTheme(): ThemeId {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr && THEME_MAP[attr]) return attr as ThemeId;
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

export function applyTheme(id: ThemeId): ThemeMeta {
  const meta = THEME_MAP[id] ?? THEME_MAP.dark;
  const root = document.documentElement;
  const isLight = meta.scheme === "light";

  root.classList.toggle("light", isLight);
  if (meta.id === "dark" || meta.id === "light") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", meta.id);
  }
  root.style.colorScheme = meta.scheme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, meta.id);
  } catch {}

  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", meta.themeColor);
  document
    .querySelectorAll("[data-theme-toggle]")
    .forEach((b) => b.setAttribute("aria-pressed", String(isLight)));

  return meta;
}
