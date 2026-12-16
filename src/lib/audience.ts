"use client";

import { useSyncExternalStore } from "react";

import { AUDIENCE_STORAGE_KEY } from "./head-scripts";

/**
 * Who the home page is arranged for. The value lives on <html data-audience>, which
 * CSS uses to reorder tiles and swap buttons, so nothing re-renders when it changes.
 */
export type Audience = "client" | "recruiter";

const listeners = new Set<() => void>();

function read(): Audience {
  return document.documentElement.getAttribute("data-audience") === "recruiter" ? "recruiter" : "client";
}

function stored(): Audience {
  try {
    return localStorage.getItem(AUDIENCE_STORAGE_KEY) === "recruiter" ? "recruiter" : "client";
  } catch {
    return "client";
  }
}

export function setAudience(audience: Audience) {
  try {
    localStorage.setItem(AUDIENCE_STORAGE_KEY, audience);
  } catch {
    // Storage disabled: still switch for this page view.
  }
  document.documentElement.setAttribute("data-audience", audience);
  for (const listener of listeners) listener();
}

/** React's dev-mode remount clears attributes on <html>; put the saved value back. */
export function reapplyAudience() {
  document.documentElement.setAttribute("data-audience", stored());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAudience() {
  return useSyncExternalStore(subscribe, read, () => "client" as const);
}
