import type { Metadata } from "next";

import PageTransition from "@/components/PageTransition";
import CaseStudyCard from "@/components/project/CaseStudyCard";
import ProjectList from "@/components/project/ProjectList";
import { getProjects, getTags } from "@/lib/api";
import { splitProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Case studies and other projects: Laravel and React web apps, ERPs and e-commerce.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const [projects, tags] = await Promise.all([getProjects(), getTags()]);
  const { caseStudies, others } = splitProjects(projects);

  return (
    <PageTransition>
      <main id="main" className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32">
        <p className="font-mono text-xs tracking-wider text-accent uppercase">Work</p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Things I&apos;ve built</h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          A few projects in depth, then everything else. Most are Laravel or React apps built for real businesses.
        </p>

        <section aria-labelledby="case-studies-heading" className="mt-12">
          <h2 id="case-studies-heading" className="sr-only">
            Case studies
          </h2>
          <div className="flex flex-col gap-6">
            {caseStudies.map((project, index) => (
              <CaseStudyCard key={project.id} project={project} variant="large" flip={index % 2 === 1} shared />
            ))}
          </div>
        </section>

        {others.length > 0 && (
          <section aria-labelledby="more-heading" className="mt-20">
            <h2 id="more-heading" className="text-2xl font-semibold">
              More projects
            </h2>
            <ProjectList projects={others} tags={tags} />
          </section>
        )}
      </main>
    </PageTransition>
  );
}
