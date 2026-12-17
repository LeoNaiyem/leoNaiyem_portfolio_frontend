"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { HiMenuAlt4, HiOutlineDownload, HiOutlineSearch, HiX } from "react-icons/hi";

import { openCommandPalette } from "@/components/CommandPalette";
import ThemeToggle from "@/components/ThemeToggle";
import { NAV_LINKS } from "@/lib/site";

export default function Navbar({ name, resumeUrl }: { name: string; resumeUrl: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  // Esc closes the mobile menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      // Pinned during page transitions (see globals.css).
      style={{ viewTransitionName: "site-header" }}
      className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-bg/75 backdrop-blur-md"
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5 rounded-md" onClick={() => setMenuOpen(false)}>
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-lg bg-accent font-mono text-sm font-semibold text-accent-fg transition-transform duration-200 group-hover:-rotate-6"
          >
            {name.charAt(0).toUpperCase()}
          </span>
          <span className="font-semibold tracking-tight">{name.toLowerCase()}</span>
        </Link>

        <ul className="ml-6 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-md px-3 py-2 text-sm text-muted transition-colors duration-150 hover:text-fg"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={openCommandPalette}
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-9 items-center gap-2 rounded-full border border-border px-2.5 text-sm text-muted transition-colors duration-150 hover:border-accent/50 hover:text-fg sm:px-3"
          >
            <HiOutlineSearch aria-hidden className="size-4" />
            {/* The name comes from the visible text (screen-reader-only on phones), so voice
                control users can say "click Search". The shortcut is in aria-keyshortcuts. */}
            <span className="sr-only sm:not-sr-only">Search</span>
            <kbd aria-hidden className="hidden font-mono text-[11px] lg:inline">
              Ctrl K
            </kbd>
          </button>

          <ThemeToggle />

          <a
            href={resumeUrl}
            data-track="Resume"
            data-track-from="navbar"
            download
            target="_blank"
            rel="noopener"
            className="hidden h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-medium text-accent-fg transition-[filter,translate] duration-150 hover:-translate-y-px hover:brightness-110 sm:flex"
          >
            <HiOutlineDownload aria-hidden className="size-4" />
            Resume
          </a>

          <button
            type="button"
            className="grid size-9 place-items-center rounded-full text-fg md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <HiX aria-hidden className="size-5" /> : <HiMenuAlt4 aria-hidden className="size-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id={menuId}
          className="border-t border-border bg-bg px-4 pt-2 pb-5 transition-[opacity,translate] duration-200 starting:-translate-y-1 starting:opacity-0 md:hidden"
        >
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-2 py-3 text-lg font-medium text-fg"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <a
            href={resumeUrl}
            data-track="Resume"
            data-track-from="navbar"
            download
            target="_blank"
            rel="noopener"
            className="mt-3 flex h-11 items-center justify-center gap-2 rounded-full bg-accent font-medium text-accent-fg"
          >
            <HiOutlineDownload aria-hidden className="size-4" />
            Download resume
          </a>
        </div>
      )}
    </header>
  );
}
