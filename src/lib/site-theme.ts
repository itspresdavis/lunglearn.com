export const themeStorageKey = "ll-theme";
export const darkThemeQuery = "(prefers-color-scheme: dark)";

export function isSiteTheme(value: unknown): value is "light" | "dark" {
  return value === "light" || value === "dark";
}

// Run before the body paints, including on pages prerendered by Next.js.
export const initializeSiteTheme = `(() => {
  let saved;
  try { saved = localStorage.getItem(${JSON.stringify(themeStorageKey)}); } catch {}
  document.documentElement.dataset.theme = saved === "dark" || saved === "light"
    ? saved
    : window.matchMedia(${JSON.stringify(darkThemeQuery)}).matches ? "dark" : "light";
})();`;
