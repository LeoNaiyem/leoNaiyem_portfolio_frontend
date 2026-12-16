"use client";

import { HiOutlineClipboardCopy } from "react-icons/hi";

import { copyToClipboard } from "@/lib/toast";

/** Copies `value` and confirms with a toast. */
export default function CopyButton({ value, label, toast }: { value: string; label: string; toast: string }) {
  return (
    <button
      type="button"
      onClick={() => void copyToClipboard(value, toast)}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3.5 text-sm font-medium transition-colors duration-150 hover:border-accent/60 hover:text-accent"
    >
      <HiOutlineClipboardCopy aria-hidden className="size-4" />
      {label}
    </button>
  );
}
