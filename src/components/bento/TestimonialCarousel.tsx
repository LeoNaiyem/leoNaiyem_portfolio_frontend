"use client";

import Image from "next/image";
import { useState } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";

import type { Testimonial } from "@/types/api";

/** One quote at a time, changed only by the visitor (no auto-rotation). */
export default function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const count = testimonials.length;
  const current = testimonials[index];

  return (
    <>
      <figure className="mt-4 flex flex-1 flex-col">
        <blockquote
          key={current.id}
          aria-live="polite"
          className="line-clamp-4 text-lg/relaxed text-fg transition-opacity duration-200 starting:opacity-0"
        >
          “{current.feedback}”
        </blockquote>
        <figcaption className="mt-auto flex items-center gap-3 pt-4">
          {current.image && (
            <Image
              src={current.image}
              alt=""
              width={80}
              height={80}
              sizes="40px"
              className="size-10 rounded-full object-cover"
            />
          )}
          <span className="text-sm">
            <span className="block font-medium">{current.name}</span>
            {current.company && <span className="text-muted">{current.company}</span>}
          </span>
        </figcaption>
      </figure>

      {count > 1 && (
        <div className="absolute top-4 right-4 flex items-center gap-1">
          <span className="mr-1 font-mono text-[11px] text-muted tabular-nums">
            {index + 1}/{count}
          </span>
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => setIndex((index - 1 + count) % count)}
            className="grid size-7 place-items-center rounded-full border border-border text-muted transition-colors duration-150 hover:text-fg"
          >
            <HiChevronLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => setIndex((index + 1) % count)}
            className="grid size-7 place-items-center rounded-full border border-border text-muted transition-colors duration-150 hover:text-fg"
          >
            <HiChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      )}
    </>
  );
}
