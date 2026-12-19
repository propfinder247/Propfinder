"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export type Theme = "light" | "dark";

export function ThemeToggle({ initialTheme }: { initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme);
  const nextTheme = theme === "dark" ? "light" : "dark";
  const label = `Switch to ${nextTheme} mode`;
  const Icon = nextTheme === "light" ? Sun : Moon;

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => {
        document.documentElement.dataset.theme = nextTheme;
        document.cookie = `pf-theme=${nextTheme}; Path=/; Max-Age=31536000; SameSite=Lax`;
        setTheme(nextTheme);
      }}
    >
      <Icon size={19} aria-hidden="true" />
    </button>
  );
}
