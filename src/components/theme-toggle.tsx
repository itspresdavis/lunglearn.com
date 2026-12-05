"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { darkThemeQuery, isSiteTheme, themeStorageKey } from "@/lib/site-theme";

type SiteTheme = "light" | "dark";

export function ThemeToggle() {
  const [theme, setTheme] = useState<SiteTheme>("light");
  const preference = useRef<SiteTheme | undefined>(undefined);

  useEffect(() => {
    const system = window.matchMedia(darkThemeQuery);
    try {
      const saved = localStorage.getItem(themeStorageKey);
      if (isSiteTheme(saved)) preference.current = saved;
    } catch {
      // The device preference still applies when storage is blocked.
    }
    function applyPreference() {
      const next = preference.current ?? (system.matches ? "dark" : "light");
      document.documentElement.dataset.theme = next;
      setTheme(next);
    }
    function syncStorage(event: StorageEvent) {
      if (event.key !== themeStorageKey && event.key !== null) return;
      preference.current = isSiteTheme(event.newValue)
        ? event.newValue
        : undefined;
      applyPreference();
    }
    applyPreference();
    system.addEventListener("change", applyPreference);
    window.addEventListener("storage", syncStorage);
    return () => {
      system.removeEventListener("change", applyPreference);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  function toggleTheme() {
    const next =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    preference.current = next;
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem(themeStorageKey, next);
    } catch {
      // The choice stays active on this visit.
    }
  }

  return (
    <button
      type="button"
      className="toolbar-theme"
      aria-pressed={theme === "dark"}
      aria-label="Dark mode"
      onClick={toggleTheme}
    >
      <Icon name="moon" size={17} className="toolbar-theme-moon" />
      <Icon name="sun" size={17} className="toolbar-theme-sun" />
      <span>Dark mode</span>
      <span className="theme-indicator" aria-hidden="true" />
    </button>
  );
}
