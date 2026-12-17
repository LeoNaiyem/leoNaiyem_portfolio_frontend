import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BsGithub } from "react-icons/bs";
import { HiArrowLeft, HiArrowRight, HiOutlineExternalLink } from "react-icons/hi";
import Markdown from "react-markdown";

import JsonLd from "@/components/JsonLd";
import PageTransition from "@/components/PageTransition";
import CaseStudyCard from "@/components/project/CaseStudyCard";
import ProjectMedia from "@/components/project/ProjectMedia";
import TestimonialQuote from "@/components/TestimonialQuote";
import { getProject, getProjects, getSettings, getTestimonials } from "@/lib/api";
import { visibleTags } from "@/lib/projects";
import { related } from "@/lib/related";
import { FALLBACK_NAME, SITE_URL } from "@/lib/site";
import type { Project } from "@/types/api";

// Blocks on params instead of streaming a shell, so crawlers always get the full page
// and a missing slug returns a real 404 status. The page is still static (ensureStatic).
export const instant = false;

// Cache Components needs at least one param to validate the route at build time.
const PLACEHOLDER_SLUG = "__placeholder__";

export async function generateStaticParams() {
  const projects = await getProjects();
  return projects.length > 0 ? projects.map((project) => ({ slug: project.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);

  if (!project) {
    return {};
  }

  const path = `/projects/${project.slug}`;
  const description = project.description ?? undefined;
  const images = project.image ? [{ url: project.image, alt: project.title }] : undefined;

  return {
    title: project.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title: project.title,
      description,
      url: path,
      images,
      publishedTime: project.published_at ?? undefined,
      modifiedTime: project.updated_at ?? undefined,
      tags: visibleTags(project.tags).map((tag) => tag.name),
    },
    twitter: { card: images ? "summary_large_image" : "summary", title: project.title, description },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const [project, projects, settings, testimonials] = await Promise.all([getProject(slug), getProjects(), getSettings(), getTestimonials()]);

  if (!project) {
    notFound();
  }

  const url = `${SITE_URL}/projects/${project.slug}`;
  const tags = visibleTags(project.tags);
  const meta = [project.year, project.client].filter(Boolean).join(" · ");
  const results = project.results ?? [];
  const gallery = project.gallery ?? [];
  const quotes = testimonials.filter((testimonial) => testimonial.project_id === project.id);
  const similar = related(project, projects, 3);
  const hasCaseStudy = Boolean(project.problem || project.approach || results.length || gallery.length);

  // Previous / next in the same order as /projects.
  const index = projects.findIndex((item) => item.slug === project.slug);
  const previous = index > 0 ? projects[index - 1] : undefined;
  const next = index >= 0 && index < projects.length - 1 ? projects[index + 1] : undefined;

  // Numbered in the order they appear, skipping empty sections.
  let section = 0;
  const number = () => String(++section).padStart(2, "0");

  return (
    <PageTransition>
      <main id="main" className="pt-28 pb-20 sm:pt-32">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            name: project.title,
            description: project.description ?? undefined,
            url,
            image: project.image ?? undefined,
            dateCreated: project.year ? String(project.year) : undefined,
            datePublished: project.published_at ?? undefined,
            dateModified: project.updated_at ?? undefined,
            keywords: tags.map((tag) => tag.name).join(", ") || undefined,
            author: { "@type": "Person", name: settings.name ?? FALLBACK_NAME, url: SITE_URL },
          }}
        />

        <article className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/projects"
            transitionTypes={["nav-back"]}
            className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-accent"
          >
            <HiArrowLeft aria-hidden className="size-3.5" /> All projects
          </Link>

          <header className="mt-6 max-w-3xl">
            {meta && <p className="font-mono text-sm text-accent">{meta}</p>}
            <h1 className="mt-2 text-4xl font-semibold sm:text-5xl lg:text-6xl">{project.title}</h1>
            {project.description && <p className="mt-4 text-lg text-muted sm:text-xl">{project.description}</p>}
          </header>

          {(project.image || project.video) && (
            <ProjectMedia
              project={project}
              shared
              priority
              alt={`${project.title}, main screen`}
              sizes="(min-width: 1200px) 1152px, 100vw"
              className="mt-10 aspect-video rounded-2xl border border-border"
            />
          )}

          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
            {/* Facts first on phones; a sticky side card on wide screens. */}
            <aside className="lg:order-last">
              <div className="rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-24">
                <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm lg:grid-cols-1">
                  {project.role && <Fact term="Role">{project.role}</Fact>}
                  {project.client && <Fact term="Client">{project.client}</Fact>}
                  {project.year && <Fact term="Year">{project.year}</Fact>}
                  {tags.length > 0 && (
                    <Fact term="Stack" wide>
                      <ul className="mt-1 flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <li key={tag.id} className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-xs text-muted">
                            {tag.name}
                          </li>
                        ))}
                      </ul>
                    </Fact>
                  )}
                </dl>
                {(project.project_url || project.code_url) && (
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
                    {project.project_url && (
                      <a
                        href={project.project_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-fg transition-[filter] hover:brightness-110"
                      >
                        <HiOutlineExternalLink aria-hidden className="size-4" /> Live site
                      </a>
                    )}
                    {project.code_url && (
                      <a
                        href={project.code_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-4 text-sm font-medium transition-colors hover:border-accent/60 hover:text-accent"
                      >
                        <BsGithub aria-hidden className="size-4" /> Source
                      </a>
                    )}
                  </div>
                )}
              </div>
            </aside>

            <div className="flex min-w-0 flex-col gap-16">
              {project.problem && (
                <CaseSection number={number()} title="The problem">
                  <div className="prose-body text-lg">
                    {project.problem.split(/\n{2,}/).map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </CaseSection>
              )}

              {project.approach && (
                <CaseSection number={number()} title="Approach">
                  <div className="prose-body">
                    <Markdown components={{ h1: "h3", h2: "h3" }}>{project.approach}</Markdown>
                  </div>
                </CaseSection>
              )}

              {gallery.length > 0 && (
                <CaseSection number={number()} title="Highlights">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {gallery.map((item, i) => (
                      <figure key={item.image} className={`reveal ${i === 0 ? "sm:col-span-2" : ""}`}>
                        <Image
                          src={item.image}
                          alt={item.caption ?? `${project.title}, screenshot ${i + 1}`}
                          width={1600}
                          height={900}
                          sizes={i === 0 ? "(min-width: 1200px) 830px, 100vw" : "(min-width: 1200px) 410px, (min-width: 640px) 50vw, 100vw"}
                          className="w-full rounded-xl border border-border bg-surface"
                        />
                        {item.caption && <figcaption className="mt-2 text-sm text-muted">{item.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                </CaseSection>
              )}

              {results.length > 0 && (
                <CaseSection number={number()} title="Results">
                  <dl className="grid gap-4 sm:grid-cols-2">
                    {results.map((result) => (
                      <div key={result.label} className="reveal rounded-2xl border border-border bg-surface p-5">
                        <dt className="sr-only">{result.label}</dt>
                        <dd className="text-4xl font-semibold tracking-tight text-accent">{result.value}</dd>
                        <dd className="mt-1 text-muted">{result.label}</dd>
                      </div>
                    ))}
                  </dl>
                </CaseSection>
              )}

              {quotes.length > 0 && (
                <CaseSection number={number()} title="What the client said">
                  <div className="flex flex-col gap-4">
                    {quotes.map((testimonial) => (
                      <TestimonialQuote key={testimonial.id} testimonial={testimonial} large />
                    ))}
                  </div>
                </CaseSection>
              )}

              {project.body && (
                <CaseSection number={number()} title={hasCaseStudy ? "More details" : "Overview"}>
                  <div className="prose-body">
                    {/* The page title is the only h1; section titles are h2. */}
                    <Markdown components={{ h1: "h3", h2: "h3" }}>{project.body}</Markdown>
                  </div>
                </CaseSection>
              )}
            </div>
          </div>

          {similar.length > 0 && (
            <section aria-labelledby="similar-heading" className="mt-20">
              <h2 id="similar-heading" className="text-2xl font-semibold">
                Similar projects
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {similar.map((item) => (
                  <CaseStudyCard key={item.id} project={item} variant="compact" />
                ))}
              </div>
            </section>
          )}

          {(previous || next) && (
            <nav aria-label="Previous and next project" className="mt-20 grid gap-4 border-t border-border pt-8 sm:grid-cols-2">
              {previous ? <Neighbour project={previous} direction="previous" /> : <span />}
              {next && <Neighbour project={next} direction="next" />}
            </nav>
          )}
        </article>
      </main>
    </PageTransition>
  );
}

function Fact({ term, wide, children }: { term: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "col-span-2 lg:col-span-1" : undefined}>
      <dt className="font-mono text-[11px] tracking-wider text-muted uppercase">{term}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

function CaseSection({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="flex items-baseline gap-3 text-2xl font-semibold">
        <span className="font-mono text-sm font-normal text-accent">{number}</span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Neighbour({ project, direction }: { project: Project; direction: "previous" | "next" }) {
  const isNext = direction === "next";

  return (
    <Link
      href={`/projects/${project.slug}`}
      transitionTypes={[isNext ? "nav-forward" : "nav-back"]}
      className={`group rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent/60 ${isNext ? "sm:text-right" : ""}`}
    >
      <span className={`flex items-center gap-1 font-mono text-xs text-muted ${isNext ? "sm:justify-end" : ""}`}>
        {!isNext && <HiArrowLeft aria-hidden className="size-3.5" />}
        {isNext ? "Next project" : "Previous project"}
        {isNext && <HiArrowRight aria-hidden className="size-3.5" />}
      </span>
      <span className="mt-1 block text-lg font-medium group-hover:text-accent">{project.title}</span>
    </Link>
  );
}
