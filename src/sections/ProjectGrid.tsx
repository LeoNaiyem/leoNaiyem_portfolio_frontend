"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BsGithub } from "react-icons/bs";
import { HiOutlineExternalLink } from "react-icons/hi";

import type { Project, Tag } from "@/types/api";

const ALL = "all";

/**
 * Project cards with a tag filter. Cards change immediately; motion's layout animation
 * slides the remaining ones into place (200ms, off for reduced motion).
 */
export default function ProjectGrid({ projects, tags }: { projects: Project[]; tags: Tag[] }) {
  const [active, setActive] = useState(ALL);
  const reduced = useReducedMotion();

  // "All" is built in; an "ALL" tag from the CMS would duplicate it.
  const filters = [{ slug: ALL, name: "All" }, ...tags.filter((tag) => tag.slug !== ALL)];
  const visible = active === ALL ? projects : projects.filter((project) => project.tags.some((tag) => tag.slug === active));
  const transition = { duration: reduced ? 0 : 0.2, ease: "easeOut" } as const;

  return (
    <>
      <div role="group" aria-label="Filter projects by technology" className="mt-8 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const pressed = active === filter.slug;
          return (
            <button
              key={filter.slug}
              type="button"
              aria-pressed={pressed}
              onClick={() => setActive(filter.slug)}
              className={`h-9 rounded-full border px-4 font-mono text-xs transition-colors duration-150 ${
                pressed
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface text-muted hover:border-accent/60 hover:text-fg"
              }`}
            >
              {filter.name}
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? "project" : "projects"} shown
      </p>

      <motion.ul layout={!reduced} transition={transition} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => (
            <motion.li
              key={project.id}
              layout={!reduced}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={transition}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5"
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-bg">
                {project.image && (
                  <Image
                    src={project.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-semibold">
                  <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0">
                    {project.title}
                  </Link>
                </h3>
                {project.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{project.description}</p>}
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <ul className="flex flex-wrap gap-1.5">
                    {project.tags
                      .filter((tag) => tag.slug !== ALL)
                      .slice(0, 3)
                      .map((tag) => (
                        <li key={tag.id} className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">
                          {tag.name}
                        </li>
                      ))}
                  </ul>
                  {/* Above the stretched link so they stay clickable. */}
                  <div className="relative z-10 flex shrink-0 gap-1">
                    {project.project_url && (
                      <a
                        href={project.project_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Live site of ${project.title}`}
                        className="grid size-8 place-items-center rounded-full text-muted hover:bg-bg hover:text-accent"
                      >
                        <HiOutlineExternalLink aria-hidden className="size-4" />
                      </a>
                    )}
                    {project.code_url && (
                      <a
                        href={project.code_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Source code of ${project.title}`}
                        className="grid size-8 place-items-center rounded-full text-muted hover:bg-bg hover:text-accent"
                      >
                        <BsGithub aria-hidden className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </>
  );
}
