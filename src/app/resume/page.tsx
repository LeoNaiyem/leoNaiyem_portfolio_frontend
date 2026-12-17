import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { HiOutlineDownload } from "react-icons/hi";

import JsonLd from "@/components/JsonLd";
import PageTransition from "@/components/PageTransition";
import PrintButton from "@/components/PrintButton";
import { getExperiences, getProjects, getSettings, getSkills } from "@/lib/api";
import { splitProjects, visibleTags } from "@/lib/projects";
import { FALLBACK_EMAIL, FALLBACK_NAME, FALLBACK_PHONE, FALLBACK_TAGLINE, FALLBACK_TIMEZONE, FALLBACK_TITLE, SITE_URL, telHref } from "@/lib/site";
import { socialIcon } from "@/lib/socials";

export const metadata: Metadata = {
  title: "Resume",
  description: "Experience, skills and selected projects, on one printable page.",
  alternates: { canonical: "/resume" },
};

/**
 * An HTML resume built from the admin panel's data, so it never goes stale like a PDF.
 * Prints to a clean one- or two-page PDF (print styles in globals.css). Recruiters'
 * applicant-tracking systems also read HTML text more reliably than a designed PDF.
 */
export default async function ResumePage() {
  const [settings, experiences, skills, projects] = await Promise.all([getSettings(), getExperiences(), getSkills(), getProjects()]);

  const name = settings.name ?? FALLBACK_NAME;
  const email = settings.email ?? FALLBACK_EMAIL;
  const phone = settings.phone ?? FALLBACK_PHONE;
  const city = (settings.timezone || FALLBACK_TIMEZONE).split("/").at(-1)?.replace(/_/g, " ");
  const summary = [settings.tagline ?? FALLBACK_TAGLINE, settings.bio?.split(/\n{2,}/)[0]].filter(Boolean).join(" ");
  const { caseStudies, others } = splitProjects(projects);

  return (
    <PageTransition>
      <main id="main" className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 print:max-w-none print:p-0">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            mainEntity: {
              "@type": "Person",
              name,
              jobTitle: settings.title ?? FALLBACK_TITLE,
              email: `mailto:${email}`,
              url: SITE_URL,
              knowsAbout: skills.map((skill) => skill.name),
              sameAs: settings.socials.map((social) => social.url),
            },
          }}
        />

        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <p className="font-mono text-xs tracking-wider text-accent uppercase">Resume</p>
          <div className="flex flex-wrap gap-2">
            <PrintButton className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-fg transition-[filter] hover:brightness-110" />
            {settings.resume && (
              <a
                href={settings.resume}
                download
                target="_blank"
                rel="noopener"
                data-track="Resume"
                data-track-from="resume-pdf"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:border-accent/60 hover:text-accent"
              >
                <HiOutlineDownload aria-hidden className="size-4" /> Download PDF
              </a>
            )}
          </div>
        </div>

        <article className="rounded-3xl border border-border bg-surface p-6 sm:p-10 print:rounded-none print:border-0 print:p-0">
          <header className="border-b border-border pb-6">
            <h1 className="text-4xl font-semibold">{name}</h1>
            <p className="mt-1 text-xl text-accent">{settings.title ?? FALLBACK_TITLE}</p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
              {city && <li>{city}</li>}
              <li>
                <a href={`mailto:${email}`} className="hover:text-accent">
                  {email}
                </a>
              </li>
              <li>
                <a href={telHref(phone)} className="hover:text-accent">
                  {phone}
                </a>
              </li>
              <li>
                <a href={SITE_URL} className="hover:text-accent">
                  {new URL(SITE_URL).host}
                </a>
              </li>
              {settings.socials
                .filter((social) => social.platform === "github" || social.platform === "linkedin")
                .map((social) => (
                  <li key={social.url}>
                    <a href={social.url} className="hover:text-accent">
                      {socialIcon(social.platform).label}: {social.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    </a>
                  </li>
                ))}
            </ul>
          </header>

          <ResumeSection title="Summary">
            <p className="text-fg">{summary}</p>
          </ResumeSection>

          {experiences.length > 0 && (
            <ResumeSection title="Experience">
              <ol className="flex flex-col gap-5">
                {experiences.flatMap((group) =>
                  group.items.map((item) => (
                    <li key={item.id} className="grid gap-1 break-inside-avoid sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-4">
                      <span className="font-mono text-sm text-muted">{group.year}</span>
                      <div>
                        <h3 className="font-semibold">
                          {item.role}
                          {item.company && <span className="font-normal text-muted"> · {item.company}</span>}
                        </h3>
                        {item.description && <p className="mt-0.5 text-sm text-muted">{item.description}</p>}
                      </div>
                    </li>
                  )),
                )}
              </ol>
            </ResumeSection>
          )}

          {caseStudies.length > 0 && (
            <ResumeSection title="Selected projects">
              <ul className="flex flex-col gap-5">
                {caseStudies.map((project) => {
                  const meta = [project.role, project.client, project.year].filter(Boolean).join(" · ");
                  return (
                    <li key={project.id} className="break-inside-avoid">
                      <h3 className="font-semibold">
                        <Link href={`/projects/${project.slug}`} className="hover:text-accent">
                          {project.title}
                        </Link>
                      </h3>
                      {meta && <p className="text-sm text-muted">{meta}</p>}
                      {project.description && <p className="mt-1 text-sm">{project.description}</p>}
                      {visibleTags(project.tags).length > 0 && (
                        <p className="mt-1 font-mono text-xs text-muted">{visibleTags(project.tags).map((tag) => tag.name).join(" · ")}</p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </ResumeSection>
          )}

          {skills.length > 0 && (
            <ResumeSection title="Skills">
              <p className="text-fg">{skills.map((skill) => skill.name).join(" · ")}</p>
            </ResumeSection>
          )}

          {others.length > 0 && (
            <ResumeSection title="Other projects">
              <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 print:grid-cols-2">
                {others.map((project) => (
                  <li key={project.id}>
                    <span className="font-medium">{project.title}</span>
                    {project.year && <span className="text-muted"> · {project.year}</span>}
                  </li>
                ))}
              </ul>
            </ResumeSection>
          )}

          <p className="mt-8 hidden text-xs text-muted print:block">
            Latest version: {SITE_URL.replace(/^https?:\/\//, "")}/resume
          </p>
        </article>
      </main>
    </PageTransition>
  );
}

function ResumeSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 break-inside-avoid-page">
      <h2 className="mb-3 font-mono text-xs tracking-wider text-accent uppercase">{title}</h2>
      {children}
    </section>
  );
}
