"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * Muted, looping project clip. Plays only while on screen, and never for visitors who
 * prefer reduced motion: they see the poster. Nothing downloads until it's near view.
 */
export default function LoopVideo({ src, poster, className }: { src: string; poster: string | null; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reduced) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (video.preload === "none") video.preload = "auto";
          void video.play().catch(() => {
            // Autoplay blocked (e.g. data saver): the poster stays.
          });
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      className={className}
      poster={poster ?? undefined}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden
      // Decorative loop: the poster image carries the meaning, and controls would clutter.
      disablePictureInPicture
    >
      <source src={src} type={src.endsWith(".webm") ? "video/webm" : "video/mp4"} />
    </video>
  );
}
