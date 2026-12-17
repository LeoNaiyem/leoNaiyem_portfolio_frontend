import Image from "next/image";

import type { Testimonial } from "@/types/api";

/** One client quote as a card: the words first, then who said it. */
export default function TestimonialQuote({ testimonial, large = false }: { testimonial: Testimonial; large?: boolean }) {
  return (
    <figure className="reveal flex h-full flex-col rounded-2xl border border-border bg-surface p-6">
      <blockquote className={`text-fg ${large ? "text-xl leading-relaxed" : ""}`}>
        <p>&ldquo;{testimonial.feedback}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-5">
        {testimonial.image && (
          <Image src={testimonial.image} alt="" width={80} height={80} sizes="40px" className="size-10 rounded-full border border-border object-cover" />
        )}
        <span className="text-sm">
          <span className="block font-medium">{testimonial.name}</span>
          {testimonial.company && <span className="text-muted">{testimonial.company}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
