"use client";

import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from "react";

import { useTheme } from "@/lib/theme";

import type { SceneColors, SceneIcon } from "./StackScene";

type SceneComponent = ComponentType<{
  icons: SceneIcon[];
  colors: SceneColors;
  paused: boolean;
  onReady: () => void;
}>;

interface StackOrbitProps {
  /** Skill icons (API URLs). */
  icons: { id: number; icon: string }[];
  /** The static orbit: shown first, and kept for visitors who don't get the 3D version. */
  children: ReactNode;
}

/**
 * Upgrades the static stack orbit to the interactive 3D one, but only when it's cheap:
 * WebGL available, no "reduce motion", no data saver, at least 4 GB of memory where the
 * browser reports it. The 3D code (three.js + React Three Fiber, ~240 kB gzipped) downloads only after the
 * page has loaded and gone idle, and only once the tile is on screen.
 */
export default function StackOrbit({ icons, children }: StackOrbitProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [Scene, setScene] = useState<SceneComponent | null>(null);
  const [ready, setReady] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const { resolved: theme } = useTheme();

  // Load the scene once: eligible + on screen + page loaded and idle.
  useEffect(() => {
    const node = ref.current;
    if (!node || !canRender3D()) return;

    let cancelled = false;
    let requested = false;
    const load = () => {
      if (requested) return;
      requested = true;
      afterLoadAndIdle(() => {
        void import("./StackScene").then((module) => {
          if (!cancelled) setScene(() => module.default);
        });
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      setOnScreen(entry.isIntersecting);
      if (entry.isIntersecting) load();
    });
    observer.observe(node);

    // Turning on "reduce motion" later drops back to the static orbit.
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (motion.matches) {
        setScene(null);
        setReady(false);
      }
    };
    motion.addEventListener("change", onMotionChange);

    return () => {
      cancelled = true;
      observer.disconnect();
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  // Theme colours come from the CSS tokens, so the scene follows light/dark mode. Only
  // read once the scene exists, which is always in the browser.
  const colors = useMemo<SceneColors | null>(() => {
    if (!Scene) return null;
    const css = getComputedStyle(document.documentElement);
    const read = (name: string) => css.getPropertyValue(name).trim();
    return { accent: read("--accent"), surface: read("--surface"), border: read("--border") };
    // `theme` isn't read here, but a theme change must re-read the tokens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Scene, theme]);

  // Same-origin icon URLs, so WebGL may use them as textures. The image optimizer refuses
  // SVG, so SVGs go through our own small proxy (src/app/api/icon/route.ts) instead.
  const sceneIcons = icons.map(({ id, icon }) => ({
    id,
    src: isSvg(icon)
      ? `/api/icon?url=${encodeURIComponent(icon)}`
      : `/_next/image?url=${encodeURIComponent(icon)}&w=128&q=75`,
  }));

  return (
    <div ref={ref} className="relative size-full">
      <div aria-hidden className={`size-full transition-opacity duration-300 ${ready ? "opacity-0" : "opacity-100"}`}>
        {children}
      </div>

      {Scene && colors && (
        <div
          aria-hidden
          className={`absolute -inset-[11%] transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
        >
          <Scene icons={sceneIcons} colors={colors} paused={!onScreen} onReady={() => setReady(true)} />
        </div>
      )}

      {ready && (
        <p className="pointer-events-none absolute inset-x-0 -bottom-5 text-center font-mono text-[10px] tracking-wider text-muted uppercase">
          Drag to spin
        </p>
      )}
    </div>
  );
}

function isSvg(url: string) {
  return url.split(/[?#]/, 1)[0].toLowerCase().endsWith(".svg");
}

function canRender3D() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;

  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    // Free the test context straight away; browsers cap how many can exist.
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

/** Runs `callback` once the page has finished loading and the main thread is idle. */
function afterLoadAndIdle(callback: () => void) {
  const idle = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(callback, { timeout: 3000 });
    else setTimeout(callback, 1500);
  };

  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true });
}
