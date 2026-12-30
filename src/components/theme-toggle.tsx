"use client";
import { useEffect } from "react";

export function ThemeToggle() {
  useEffect(() => {
    // Keep following the OS until the visitor picks a theme.
    const media = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => {
      try { if (localStorage.getItem("theme")) return; } catch {}
      document.documentElement.classList.toggle("dark", media.matches);
    };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);

  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
  }

  return (
    <button type="button" onClick={toggle} aria-label="Switch between light and dark theme" className="grid size-11 place-items-center">
      <svg viewBox="0 0 20 20" className="size-5" aria-hidden="true">
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
      </svg>
    </button>
  );
}
