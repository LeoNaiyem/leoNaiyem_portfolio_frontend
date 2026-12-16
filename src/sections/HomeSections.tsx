import Image from "next/image";

import SectionHeading from "@/components/SectionHeading";
import type { About, Brand, ExperienceGroup, Project, Skill, Tag } from "@/types/api";

import ProjectGrid from "./ProjectGrid";

// Sections below the bento grid. Each one moves to its own page in a later phase
// (/projects in C; /services and /about in E), which is why they stay simple.

const section = "mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6";

export function WorkSection({ projects, tags }: { projects: Project[]; tags: Tag[] }) {
  return (
    <section id="work" aria-labelledby="work-heading" className={section}>
      <SectionHeading id="work-heading" eyebrow="01 — Work">
        Things I&apos;ve built
      </SectionHeading>
      <ProjectGrid projects={projects} tags={tags} />
    </section>
  );
}

export function AboutSection({ abouts }: { abouts: About[] }) {
  if (abouts.length === 0) return null;

  return (
    <section id="about" aria-labelledby="about-heading" className={section}>
      <SectionHeading id="about-heading" eyebrow="02 — What I do">
        Good apps mean good business
      </SectionHeading>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {abouts.map((about) => (
          <li key={about.id} className="reveal overflow-hidden rounded-2xl border border-border bg-surface">
            {about.image && (
              <Image
                src={about.image}
                alt=""
                width={600}
                height={450}
                sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] w-full border-b border-border object-cover"
              />
            )}
            <div className="p-5">
              <h3 className="font-semibold">{about.title}</h3>
              {about.description && <p className="mt-1 text-sm text-muted">{about.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ExperienceSection({ skills, experiences }: { skills: Skill[]; experiences: ExperienceGroup[] }) {
  return (
    <section id="experience" aria-labelledby="experience-heading" className={section}>
      <SectionHeading id="experience-heading" eyebrow="03 — Experience">
        Where I&apos;ve worked
      </SectionHeading>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <h3 className="font-mono text-xs tracking-wider text-muted uppercase">Skills</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li key={skill.id} className="flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pr-3.5 pl-2 text-sm">
                {skill.icon && <Image src={skill.icon} alt="" width={40} height={40} sizes="20px" className="size-5 object-contain" />}
                {skill.name}
              </li>
            ))}
          </ul>
        </div>

        <ol className="relative border-l border-border">
          {experiences.flatMap((group) =>
            group.items.map((item, index) => (
              <li key={item.id} className="reveal relative pb-8 pl-6 last:pb-0">
                <span aria-hidden className="absolute top-1.5 -left-[5px] size-2.5 rounded-full border-2 border-bg bg-accent" />
                {index === 0 && <p className="font-mono text-xs text-accent">{group.year}</p>}
                <h3 className="mt-1 font-semibold">
                  {item.role}
                  {item.company && <span className="font-normal text-muted"> · {item.company}</span>}
                </h3>
                {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
              </li>
            )),
          )}
        </ol>
      </div>
    </section>
  );
}

export function BrandsStrip({ brands }: { brands: Brand[] }) {
  const logos = brands.filter((brand) => brand.image);
  if (logos.length === 0) return null;

  return (
    <section aria-labelledby="brands-heading" className="mx-auto max-w-6xl px-4 sm:px-6">
      <h2 id="brands-heading" className="text-center font-mono text-xs tracking-wider text-muted uppercase">
        Worked with
      </h2>
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
        {logos.map((brand) => {
          // Monochrome logos that follow the theme, in colour on hover.
          const logo = (
            <Image
              src={brand.image!}
              alt={brand.name}
              width={240}
              height={120}
              sizes="120px"
              className="h-8 w-auto object-contain opacity-60 grayscale transition duration-200 hover:opacity-100 hover:grayscale-0 dark:invert dark:hover:invert-0"
            />
          );
          return (
            <li key={brand.id}>
              {brand.url ? (
                <a href={brand.url} target="_blank" rel="noopener noreferrer">
                  {logo}
                </a>
              ) : (
                logo
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
