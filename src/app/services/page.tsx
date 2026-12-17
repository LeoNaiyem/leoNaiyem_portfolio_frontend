import type { Metadata } from "next";
import { HiCheck, HiOutlineCalendar, HiOutlineMail } from "react-icons/hi";

import Prose from "@/components/content/Prose";
import PageHeader, { PAGE_MAIN } from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import TestimonialQuote from "@/components/TestimonialQuote";
import { getFaqs, getServices, getSettings, getTestimonials } from "@/lib/api";
import { FALLBACK_EMAIL, FALLBACK_SERVICES, PROCESS_STEPS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Laravel web apps, React and Next.js frontends, and maintenance for existing apps. How I work, prices and FAQ.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [services, faqs, settings, testimonials] = await Promise.all([getServices(), getFaqs(), getSettings(), getTestimonials()]);
  const offers = services.length > 0 ? services : FALLBACK_SERVICES;
  const email = settings.email ?? FALLBACK_EMAIL;
  // Quotes tied to a project come first: they're from clients, which is who this page is for.
  const quotes = [...testimonials].sort((a, b) => Number(Boolean(b.project_id)) - Number(Boolean(a.project_id))).slice(0, 3);

  return (
    <PageTransition>
      <main id="main" className={PAGE_MAIN}>
        <PageHeader eyebrow="Services" title="How I can help">
          <p>Three ways to work together, from a new app to keeping an old one healthy. Every project starts with a free call.</p>
        </PageHeader>

        <section aria-label="Offers" className="mt-12 grid gap-4 lg:grid-cols-3">
          {offers.map((service) => (
            <article key={service.id} className="reveal flex flex-col rounded-2xl border border-border bg-surface p-6">
              <h2 className="text-xl font-semibold">{service.title}</h2>
              {service.summary && <p className="mt-2 text-muted">{service.summary}</p>}
              {service.features.length > 0 && (
                <>
                  <h3 className="mt-6 font-mono text-[11px] tracking-wider text-muted uppercase">What you get</h3>
                  <ul className="mt-3 flex flex-col gap-2">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex gap-2 text-sm">
                        <HiCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {service.price && (
                <p className="mt-auto pt-6 font-mono text-sm">
                  <span className="text-muted">Starting from </span>
                  <span className="font-semibold text-fg">{service.price.replace(/^from\s+/i, "")}</span>
                </p>
              )}
            </article>
          ))}
        </section>

        <section aria-labelledby="process-heading" className="mt-24">
          <h2 id="process-heading" className="text-3xl font-semibold">
            How it works
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, index) => (
              <li key={step.title} className="reveal rounded-2xl border border-border bg-surface p-5">
                <span className="font-mono text-sm text-accent">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-2 font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {faqs.length > 0 && (
          <section aria-labelledby="faq-heading" className="mt-24 max-w-3xl">
            <h2 id="faq-heading" className="text-3xl font-semibold">
              Questions
            </h2>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {faqs.map((faq) => (
                <details key={faq.id} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span aria-hidden className="font-mono text-lg text-muted transition-transform duration-200 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <Prose className="mt-3">{faq.answer}</Prose>
                </details>
              ))}
            </div>
          </section>
        )}

        {quotes.length > 0 && (
          <section aria-labelledby="quotes-heading" className="mt-24">
            <h2 id="quotes-heading" className="text-3xl font-semibold">
              What clients say
            </h2>
            <div className={`mt-8 grid gap-4 ${quotes.length > 1 ? "md:grid-cols-2" : ""} ${quotes.length > 2 ? "lg:grid-cols-3" : ""}`}>
              {quotes.map((testimonial) => (
                <TestimonialQuote key={testimonial.id} testimonial={testimonial} large={quotes.length === 1} />
              ))}
            </div>
          </section>
        )}

        <section
          aria-labelledby="cta-heading"
          className="mt-24 flex flex-col items-start gap-6 rounded-3xl border border-border bg-surface p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10"
        >
          <div>
            <h2 id="cta-heading" className="text-2xl font-semibold">
              Have a project in mind?
            </h2>
            <p className="mt-1 text-muted">Tell me about it. I reply within a day.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {settings.cal_url && (
              <a
                href={settings.cal_url}
                target="_blank"
                rel="noopener noreferrer"
                data-track="Hire me"
                data-track-from="services"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 font-medium text-accent-fg transition-[filter] hover:brightness-110"
              >
                <HiOutlineCalendar aria-hidden className="size-5" /> Book a 20-minute call
              </a>
            )}
            <a
              href={`mailto:${email}`}
              data-track="Hire me"
              data-track-from="services-email"
              className={
                settings.cal_url
                  ? "inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 font-medium transition-colors hover:border-accent/60 hover:text-accent"
                  : "inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 font-medium text-accent-fg transition-[filter] hover:brightness-110"
              }
            >
              <HiOutlineMail aria-hidden className="size-5" /> Email me
            </a>
          </div>
        </section>
      </main>
    </PageTransition>
  );
}
