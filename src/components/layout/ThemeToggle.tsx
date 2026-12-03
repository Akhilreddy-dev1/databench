"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      className="inline-flex items-center gap-2 h-9 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors cursor-pointer"
    >
      {theme === "light" ? (
        <>
          <Moon className="w-4 h-4 text-[var(--ink-secondary)]" strokeWidth={1.75} />
          <span className="hidden sm:inline">Dark</span>
        </>
      ) : (
        <>
          <Sun className="w-4 h-4 text-[var(--ink-secondary)]" strokeWidth={1.75} />
          <span className="hidden sm:inline">Light</span>
        </>
      )}
    </button>
  );
}
