"use client";

import { useLayoutEffect } from "react";
import { HiOutlineMoon, HiOutlineSun } from "react-icons/hi";

import { reapplyTheme, toggleTheme, useTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const { resolved } = useTheme();

  // React's dev-mode remount clears the data-theme attribute the head script set.
  useLayoutEffect(reapplyTheme, []);

  const next = resolved === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="grid size-9 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-border/60 hover:text-fg"
    >
      {/* Both icons render; CSS picks one, so the server HTML is right before hydration. */}
      <HiOutlineMoon aria-hidden className="size-[18px] dark:hidden" />
      <HiOutlineSun aria-hidden className="hidden size-[18px] dark:block" />
    </button>
  );
}
