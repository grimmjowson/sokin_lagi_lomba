"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

interface ThemeToggleProps {
  variant?: "icon" | "pill";
}

export function ThemeToggle({ variant = "icon" }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const nextTheme = isDark ? "light" : "dark";
  const label = isDark ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap";

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={() => setTheme(nextTheme)}
        aria-label={label}
        title={label}
        className="h-8 px-2.5 rounded-[6px] bg-bg-subtle hover:bg-bg-surface border border-border-subtle text-xs font-medium text-text-secondary hover:text-text-primary inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
      >
        {isDark ? (
          <Sun className="w-3.5 h-3.5 text-text-primary" />
        ) : (
          <Moon className="w-3.5 h-3.5 text-text-secondary" />
        )}
        <span className="hidden sm:inline">{isDark ? "Terang" : "Gelap"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={label}
      title={label}
      className="w-8 h-8 rounded-[6px] bg-bg-subtle hover:bg-bg-surface border border-border-subtle text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer transition-colors shrink-0"
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 text-text-primary" />
      ) : (
        <Moon className="w-3.5 h-3.5" />
      )}
    </button>
  );
}
