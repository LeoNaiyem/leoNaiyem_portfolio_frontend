import type { Service } from "@/types/api";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Navbar links. The command palette also lists PAGE_LINKS. */
export const NAV_LINKS = [
  { label: "Work", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/#contact" },
] as const;

/** Pages that are in the command palette and footer but not the navbar. */
export const PAGE_LINKS = [
  { label: "Lab", href: "/lab" },
  { label: "Uses", href: "/uses" },
  { label: "Now", href: "/now" },
  { label: "Resume", href: "/resume" },
] as const;

// Used when the matching settings field is empty in the admin panel.
export const FALLBACK_NAME = "Naiyem";
export const FALLBACK_TITLE = "Full-stack developer";
export const FALLBACK_TAGLINE = "I build fast, reliable web apps with Laravel and React, from first sketch to launch.";
export const FALLBACK_EMAIL = "mdnaiyem.islam.10@gmail.com";
export const FALLBACK_PHONE = "+880 1635663575";
export const FALLBACK_RESUME = "/Resume.pdf";
export const FALLBACK_TIMEZONE = "Asia/Dhaka";
/** Used when no GitHub link is set under Social links in the admin panel. */
export const FALLBACK_GITHUB = { url: "https://github.com/LeoNaiyem", username: "LeoNaiyem" };

/** `tel:` link for a display phone number such as "+880 1635663575". */
export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Shown on /services until services are added in the admin panel (from DESIGN_PLAN.md). */
export const FALLBACK_SERVICES: Service[] = [
  {
    id: -1,
    title: "Laravel web apps",
    summary: "Business software built to last: admin panels, ERPs, booking and billing systems.",
    features: ["Laravel + Filament admin", "Database design and APIs", "Auth, roles and payments", "Tests and deployment"],
    price: null,
  },
  {
    id: -2,
    title: "React / Next.js frontends",
    summary: "Fast, accessible sites and dashboards that score well and are easy to change.",
    features: ["Next.js or React SPA", "Design system with Tailwind", "Lighthouse 90+ on mobile", "CMS or API integration"],
    price: null,
  },
  {
    id: -3,
    title: "Maintenance & fixes",
    summary: "An existing app that's slow, broken or out of date? I'll get it healthy again.",
    features: ["Bug fixes and upgrades", "Performance work", "Security updates", "Monthly retainer available"],
    price: null,
  },
];

/** "How it works" on /services. */
export const PROCESS_STEPS = [
  { title: "Call", text: "A free 20-minute call about what you need, your timeline and budget." },
  { title: "Plan", text: "A written scope with milestones and a fixed quote, so there are no surprises." },
  { title: "Build", text: "Weekly demos on a staging link. You see progress and give feedback early." },
  { title: "Launch", text: "Deployment, a handover walkthrough, and 30 days of free fixes." },
] as const;
