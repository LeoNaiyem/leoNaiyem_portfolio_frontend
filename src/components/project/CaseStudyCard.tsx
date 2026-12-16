import Link from "next/link";
import { HiArrowRight } from "react-icons/hi";

import { visibleTags } from "@/lib/projects";
import type { Project } from "@/types/api";

import ProjectMedia from "./ProjectMedia";

interface CaseStudyCardProps {
  project: Project;
  /** "large" on /projects (alternating rows), "compact" in the home-page grid. */
  variant: "large" | "compact";
  /** Flip media to the right (large rows only). */
  flip?: boolean;
  /** Morph the media into the case-study hero. Off where the same project appears twice. */
  shared?: boolean;
}

export default function CaseStudyCard({ project, variant, flip, shared }: CaseStudyCardProps) {
  const tags = visibleTags(project.tags).slice(0, 4);
  const meta = [project.year, project.client].filter(Boolean).join(" · ");
  const large = variant === "large";

  return (
    <article
      className={`reveal group relative overflow-hidden rounded-2xl border border-border bg-surface transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/5 ${
        large ? "grid md:grid-cols-[1.25fr_1fr]" : "flex flex-col"
      }`}
    >
      <ProjectMedia
        project={project}
        shared={shared}
        sizes={large ? "(min-width: 1024px) 640px, (min-width: 768px) 55vw, 100vw" : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"}
        className={`aspect-[16/10] ${large ? `md:aspect-auto md:min-h-80 ${flip ? "md:order-2" : ""}` : ""} border-b border-border md:border-b-0`}
      />

      <div className={`flex flex-col ${large ? "p-6 sm:p-8" : "p-5"}`}>
        {meta && <p className="font-mono text-xs text-accent">{meta}</p>}
        <h3 className={`mt-1 font-semibold ${large ? "text-2xl sm:text-3xl" : "text-lg"}`}>
          {/* Stretched link: the whole card is clickable. */}
          <Link
            href={`/projects/${project.slug}`}
            transitionTypes={["nav-forward"]}
            className="after:absolute after:inset-0 after:rounded-2xl"
          >
            {project.title}
          </Link>
        </h3>
        {project.description && (
          <p className={`mt-2 text-muted ${large ? "" : "line-clamp-2 text-sm"}`}>{project.description}</p>
        )}
        {large && project.role && <p className="mt-4 text-sm"><span className="text-muted">Role:</span> {project.role}</p>}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
          {tags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <li key={tag.id} className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">
                  {tag.name}
                </li>
              ))}
            </ul>
          )}
          {large && (
            <span aria-hidden className="inline-flex items-center gap-1 text-sm font-medium text-accent">
              Read case study
              <HiArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
