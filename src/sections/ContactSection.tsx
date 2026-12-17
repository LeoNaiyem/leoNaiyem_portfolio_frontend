import { HiOutlineCalendar, HiOutlineMail, HiOutlinePhone } from "react-icons/hi";

import CopyButton from "@/components/CopyButton";
import SectionHeading from "@/components/SectionHeading";
import { telHref } from "@/lib/site";

import ContactForm from "./ContactForm";

export default function ContactSection({ email, phone, calUrl }: { email: string; phone: string; calUrl: string | null }) {
  const link = "flex items-center gap-3 text-lg font-medium transition-colors duration-150 hover:text-accent";

  return (
    <section id="contact" aria-labelledby="contact-heading" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6">
      <SectionHeading id="contact-heading" eyebrow="04 — Contact">
        Let&apos;s build something
      </SectionHeading>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-5">
          <p className="max-w-sm text-muted">
            Tell me about your project or the role. I reply to every message, usually within a day.
          </p>
          <a href={`mailto:${email}`} className={link}>
            <HiOutlineMail aria-hidden className="size-5 text-accent" />
            <span className="truncate">{email}</span>
          </a>
          <a href={telHref(phone)} className={link}>
            <HiOutlinePhone aria-hidden className="size-5 text-accent" />
            {phone}
          </a>
          {calUrl && (
            <a href={calUrl} target="_blank" rel="noopener noreferrer" data-track="Hire me" data-track-from="contact" className={link}>
              <HiOutlineCalendar aria-hidden className="size-5 text-accent" />
              Book a 20-minute call
            </a>
          )}
          <div>
            <CopyButton value={email} label="Copy email" toast="Email copied" />
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
