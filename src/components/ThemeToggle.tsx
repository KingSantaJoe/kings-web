"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch — only render icon after mount
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-xl border border-gray-100 dark:border-white/10 bg-gray-50 dark:bg-white/5" />
    );
  }

  // Cycle: light → dark → system
  function cycle() {
    if (theme === "light")  return setTheme("dark");
    if (theme === "dark")   return setTheme("system");
    return setTheme("light");
  }

  const icon =
    theme === "system"
      ? <Monitor className="h-4 w-4" />
      : resolvedTheme === "dark"
      ? <Moon className="h-4 w-4" />
      : <Sun className="h-4 w-4" />;

  const label =
    theme === "system" ? "System theme" :
    resolvedTheme === "dark" ? "Dark mode" : "Light mode";

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Switch theme (currently ${label})`}
      title={label}
      className="flex items-center justify-center h-9 w-9 rounded-xl border border-gray-200 dark:border-white/10
                 bg-gray-50 dark:bg-white/5 text-gray-500 dark:text-slate-400
                 hover:bg-indigo-50 dark:hover:bg-indigo-500/10
                 hover:text-indigo-600 dark:hover:text-indigo-400
                 hover:border-indigo-200 dark:hover:border-indigo-500/30
                 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
    >
      {icon}
    </button>
  );
}
