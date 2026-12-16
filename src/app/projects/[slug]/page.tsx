import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BsGithub } from "react-icons/bs";
import { HiArrowLeft, HiOutlineExternalLink } from "react-icons/hi";
import Markdown from "react-markdown";

import JsonLd from "@/components/JsonLd";
import { getProject, getProjects, getSettings } from "@/lib/api";
import { FALLBACK_NAME, SITE_URL } from "@/lib/site";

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
      tags: project.tags.map((tag) => tag.name),
    },
    twitter: { card: images ? "summary_large_image" : "summary", title: project.title, description },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSettings()]);

  if (!project) {
    notFound();
  }

  const url = `${SITE_URL}/projects/${project.slug}`;
  const tags = project.tags.filter((tag) => tag.slug !== "all");

  return (
    <main id="main" className="px-4 pt-28 pb-20 sm:px-6 sm:pt-32">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.description ?? undefined,
          url,
          image: project.image ?? undefined,
          datePublished: project.published_at ?? undefined,
          dateModified: project.updated_at ?? undefined,
          keywords: tags.map((tag) => tag.name).join(", ") || undefined,
          author: { "@type": "Person", name: settings.name ?? FALLBACK_NAME, url: SITE_URL },
        }}
      />

      <article className="mx-auto max-w-3xl">
        <Link href="/#work" className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-accent">
          <HiArrowLeft aria-hidden className="size-3.5" /> All projects
        </Link>

        <h1 className="mt-6 text-4xl font-semibold sm:text-5xl">{project.title}</h1>
        {project.description && <p className="mt-4 text-lg text-muted">{project.description}</p>}

        {tags.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag.id} className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-muted">
                {tag.name}
              </li>
            ))}
          </ul>
        )}

        {(project.project_url || project.code_url) && (
          <div className="mt-6 flex flex-wrap gap-3">
            {project.project_url && (
              <a
                href={project.project_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-fg transition-[filter] hover:brightness-110"
              >
                <HiOutlineExternalLink aria-hidden className="size-4" /> Live site
              </a>
            )}
            {project.code_url && (
              <a
                href={project.code_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-medium transition-colors hover:border-accent/60 hover:text-accent"
              >
                <BsGithub aria-hidden className="size-4" /> Source code
              </a>
            )}
          </div>
        )}

        {project.image && (
          <Image
            className="mt-10 w-full rounded-2xl border border-border bg-surface"
            src={project.image}
            alt={project.title}
            width={1600}
            height={900}
            sizes="(max-width: 800px) 100vw, 768px"
            priority
          />
        )}

        {project.body && (
          <div className="prose-body mt-10">
            {/* The page title is the only h1. */}
            <Markdown components={{ h1: "h2" }}>{project.body}</Markdown>
          </div>
        )}
      </article>
    </main>
  );
}
