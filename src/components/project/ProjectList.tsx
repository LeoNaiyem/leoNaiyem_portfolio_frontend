"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { BsGithub } from "react-icons/bs";
import { HiOutlineExternalLink } from "react-icons/hi";

import { visibleTags } from "@/lib/projects";
import type { Project, Tag } from "@/types/api";

const ALL = "all";

/**
 * Compact list of the projects that aren't case studies: year, name, stack, links.
 * The tag filter applies instantly; rows slide into place in 200ms (none for reduced motion).
 */
export default function ProjectList({ projects, tags }: { projects: Project[]; tags: Tag[] }) {
  const [active, setActive] = useState(ALL);
  const reduced = useReducedMotion();

  // Only offer filters that match at least one project in this list.
  const used = new Set(projects.flatMap((project) => project.tags.map((tag) => tag.slug)));
  const filters = [{ slug: ALL, name: "All" }, ...visibleTags(tags).filter((tag) => used.has(tag.slug))];
  const visible = active === ALL ? projects : projects.filter((project) => project.tags.some((tag) => tag.slug === active));
  const transition = { duration: reduced ? 0 : 0.2, ease: "easeOut" } as const;

  return (
    <>
      <div role="group" aria-label="Filter projects by technology" className="mt-6 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const pressed = active === filter.slug;
          return (
            <button
              key={filter.slug}
              type="button"
              aria-pressed={pressed}
              onClick={() => setActive(filter.slug)}
              className={`h-8 rounded-full border px-3.5 font-mono text-xs transition-colors duration-150 ${
                pressed ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface text-muted hover:border-accent/60 hover:text-fg"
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

      <ul className="mt-6 border-t border-border">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => (
            <motion.li
              key={project.id}
              layout={!reduced}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
              className="group relative grid grid-cols-[3.5rem_1fr_auto] items-center gap-x-4 gap-y-1 border-b border-border py-4 sm:grid-cols-[4rem_1.2fr_1.5fr_auto]"
            >
              <span className="font-mono text-xs text-muted tabular-nums">{project.year ?? "—"}</span>
              <div className="min-w-0">
                <h3 className="truncate font-medium">
                  <Link
                    href={`/projects/${project.slug}`}
                    transitionTypes={["nav-forward"]}
                    className="after:absolute after:inset-0 group-hover:text-accent"
                  >
                    {project.title}
                  </Link>
                </h3>
                {project.description && <p className="truncate text-sm text-muted">{project.description}</p>}
              </div>
              <ul className="col-start-2 flex flex-wrap gap-1.5 sm:col-start-auto">
                {visibleTags(project.tags)
                  .slice(0, 4)
                  .map((tag) => (
                    <li key={tag.id} className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">
                      {tag.name}
                    </li>
                  ))}
              </ul>
              {/* Above the stretched link so they stay clickable. */}
              <div className="relative z-10 col-start-3 row-span-2 row-start-1 flex gap-1 sm:col-start-auto sm:row-span-1">
                {project.project_url && (
                  <a
                    href={project.project_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Live site of ${project.title}`}
                    className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-accent"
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
                    className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface hover:text-accent"
                  >
                    <BsGithub aria-hidden className="size-4" />
                  </a>
                )}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
