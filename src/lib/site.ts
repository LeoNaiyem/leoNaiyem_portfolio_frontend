export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/**
 * Navbar and command-palette links. They point at home-page sections until the
 * redesign's own pages (/projects, /services, /about, …) exist.
 */
export const NAV_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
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
