import type { Project, Tag } from "@/types/api";

/** How many projects get the full case-study treatment. */
export const CASE_STUDY_COUNT = 3;

/**
 * The first three featured projects (the API already returns them in sort order).
 * Until any are marked featured, the first three projects stand in, so /projects is
 * never empty.
 */
export function splitProjects(projects: Project[]) {
  const featured = projects.filter((project) => project.is_featured);
  const caseStudies = (featured.length > 0 ? featured : projects).slice(0, CASE_STUDY_COUNT);
  const ids = new Set(caseStudies.map((project) => project.id));

  return { caseStudies, others: projects.filter((project) => !ids.has(project.id)) };
}

/** Hides the CMS's catch-all "ALL" tag; the UI has its own "All" filter. */
export function visibleTags(tags: Tag[]) {
  return tags.filter((tag) => tag.slug !== "all");
}

/**
 * view-transition-name shared by a project's image on cards and tiles and its case-study
 * hero, so the image morphs between pages. Only one element per page may use it.
 */
export function projectMediaName(slug: string) {
  return `project-media-${slug}`;
}
