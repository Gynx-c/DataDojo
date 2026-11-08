"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("datadojo-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const shouldUseDark = savedTheme ? savedTheme === "dark" : prefersDark;

    setDarkMode(shouldUseDark);
    document.documentElement.classList.toggle("dark", shouldUseDark);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    document.documentElement.classList.toggle("dark", darkMode);
    window.localStorage.setItem("datadojo-theme", darkMode ? "dark" : "light");
  }, [darkMode, mounted]);

  return (
    <button
      type="button"
      aria-label="Switch between light and dark mode"
      onClick={() => setDarkMode((value) => !value)}
      className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-500 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:hover:border-stone-500 dark:hover:text-white"
    >
      <span aria-hidden="true" className="text-base leading-none">{darkMode ? "☀" : "☾"}</span>
      <span>{mounted ? (darkMode ? "Light" : "Dark") : "Theme"}</span>
    </button>
  );
}
