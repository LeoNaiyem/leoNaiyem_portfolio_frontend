"use client";

import { useSyncExternalStore } from "react";

import { DARK_QUERY, THEME_STORAGE_KEY as STORAGE_KEY } from "./theme-script";

/** What the visitor picked. "system" follows the OS setting. */
export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const listeners = new Set<() => void>();

function readPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function resolve(preference: ThemePreference): ResolvedTheme {
  if (preference !== "system") return preference;
  return matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function apply(preference: ThemePreference) {
  document.documentElement.setAttribute("data-theme", resolve(preference));
}

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  // The first subscriber also follows OS changes while the preference is "system".
  if (listeners.size === 1) {
    media().addEventListener("change", onSystemChange);
    window.addEventListener("storage", onStorage);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      media().removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    }
  };
}

function media() {
  return matchMedia(DARK_QUERY);
}

function onSystemChange() {
  if (readPreference() === "system") {
    apply("system");
    notify();
  }
}

/** Keeps other open tabs in sync. */
function onStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY) {
    apply(readPreference());
    notify();
  }
}

export function setTheme(preference: ThemePreference) {
  try {
    if (preference === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // Private mode or storage disabled: the theme still changes for this page view.
  }
  apply(preference);
  notify();
}

/** Flips between light and dark, based on what is showing now. */
export function toggleTheme() {
  setTheme(resolve(readPreference()) === "dark" ? "light" : "dark");
}

/**
 * React's dev-mode Strict Mode remount resets attributes on <html>, clearing the one the
 * inline script set. Call once from a layout-level client component. No-op in production.
 */
export function reapplyTheme() {
  apply(readPreference());
}

export function useTheme() {
  const preference = useSyncExternalStore(subscribe, readPreference, () => "system" as const);
  const resolved = useSyncExternalStore(
    subscribe,
    () => resolve(readPreference()),
    () => "light" as const,
  );

  return { preference, resolved };
}
