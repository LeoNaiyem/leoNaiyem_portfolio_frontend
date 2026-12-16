"use client";

import { useSyncExternalStore } from "react";

export interface Toast {
  id: number;
  message: string;
}

const DURATION_MS = 2500;

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

/** Shows a short message in the corner. Rendered by <Toaster /> in the root layout. */
export function toast(message: string) {
  const id = nextId++;
  toasts = [...toasts, { id, message }];
  emit();

  setTimeout(() => {
    toasts = toasts.filter((item) => item.id !== id);
    emit();
  }, DURATION_MS);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const empty: Toast[] = [];

export function useToasts() {
  return useSyncExternalStore(
    subscribe,
    () => toasts,
    () => empty,
  );
}

/** Copies text and confirms with a toast. Returns false if the browser refused. */
export async function copyToClipboard(text: string, message = "Copied to clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    toast(message);
    return true;
  } catch {
    toast("Couldn't copy. Your browser blocked clipboard access.");
    return false;
  }
}
