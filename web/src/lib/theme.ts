export type ThemeMode = "light" | "dark";

const THEME_STORAGE_KEY = "sae_theme_mode";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function getStoredTheme(): ThemeMode {
  if (!isBrowser()) return "light";
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "dark" ? "dark" : "light";
}

export function applyTheme(mode: ThemeMode): void {
  if (!isBrowser()) return;
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.dataset.theme = mode;
  window.localStorage.setItem(THEME_STORAGE_KEY, mode);
}

export function toggleTheme(current: ThemeMode): ThemeMode {
  const next: ThemeMode = current === "dark" ? "light" : "dark";
  applyTheme(next);
  return next;
}
