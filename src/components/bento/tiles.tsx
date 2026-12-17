import Image from "next/image";
import Link from "next/link";
import { BsGithub } from "react-icons/bs";
import {
  HiArrowRight,
  HiOutlineBriefcase,
  HiOutlineChatAlt2,
  HiOutlineClock,
  HiOutlineCube,
  HiOutlineDownload,
  HiOutlineLightningBolt,
  HiOutlineMail,
  HiOutlineSparkles,
  HiOutlineStatusOnline,
  HiOutlinePencilAlt,
} from "react-icons/hi";

import profile from "@/assets/images/profile.webp";
import CopyButton from "@/components/CopyButton";
import CountUp from "@/components/CountUp";
import ProjectMedia from "@/components/project/ProjectMedia";
import type { Contributions } from "@/lib/github";
import { visibleTags } from "@/lib/projects";
import { formatDate, markdownPreview } from "@/lib/format";
import type { AvailabilityStatus, ExperienceGroup, Post, Project, Skill, Testimonial } from "@/types/api";

import AudienceSwitch from "./AudienceSwitch";
import LocalClock from "./LocalClock";
import StackOrbit from "./StackOrbit";
import TestimonialCarousel from "./TestimonialCarousel";
import Tile, { TileLabel, type TileOrder } from "./Tile";

/*
 * Tile order per view: [desktop client, desktop recruiter, phone client, phone recruiter].
 * Desktop (4 columns, 16 cells):
 *   client:    intro, status, time, stack | featured, testimonial | now, contact, github, experience
 *   recruiter: intro, status, time, stack | github, experience, featured | now, testimonial, contact
 * Phones put intro, status, featured and contact first.
 */
export const ORDER = {
  intro: [1, 1, 1, 1],
  status: [2, 2, 2, 2],
  time: [3, 3, 5, 7],
  stack: [4, 4, 8, 10],
  featured: [5, 7, 3, 3],
  testimonial: [6, 9, 6, 9],
  now: [7, 8, 7, 8],
  contact: [8, 10, 4, 4],
  github: [9, 5, 9, 5],
  experience: [10, 6, 10, 6],
} satisfies Record<string, TileOrder>;

// No display value here: each button sets its own, so `hidden` never fights `inline-flex`.
const primaryButton =
  "h-11 items-center gap-2 rounded-full bg-accent px-5 font-medium text-accent-fg transition-[filter,translate] duration-150 hover:-translate-y-px hover:brightness-110";
const secondaryButton =
  "h-11 items-center gap-2 rounded-full border border-border bg-surface px-5 font-medium transition-colors duration-150 hover:border-accent/60 hover:text-accent";

/* ------------------------------------------------------------------ Intro */

interface IntroTileProps {
  name: string;
  title: string;
  tagline: string;
  resumeUrl: string;
  bookingUrl: string;
  githubUrl: string;
}

export function IntroTile({ name, title, tagline, resumeUrl, bookingUrl, githubUrl }: IntroTileProps) {
  const bookingIsExternal = bookingUrl.startsWith("http");

  return (
    <Tile order={ORDER.intro} className="justify-between gap-8 overflow-hidden p-6 sm:col-span-2 sm:p-8 lg:row-span-2">
      {/* Soft indigo-to-violet glow, the only gradient on the page. */}
      <div aria-hidden className="pointer-events-none absolute -top-32 -left-24 -z-10 size-96 rounded-full bg-accent opacity-15 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-40 -z-10 size-96 rounded-full bg-violet-500 opacity-10 blur-3xl" />

      <div>
        <Image
          src={profile}
          alt={`Portrait of ${name}`}
          priority
          sizes="64px"
          className="size-16 rounded-2xl border border-border bg-bg object-cover object-top"
        />
        <h1 className="mt-6 text-4xl font-semibold sm:text-5xl lg:text-[3.5rem]">
          <span className="mb-3 block font-mono text-sm font-normal tracking-normal text-accent">Hi, I&apos;m {name}</span>
          {title}.
        </h1>
        <p className="mt-4 max-w-lg text-lg text-muted">{tagline}</p>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap gap-3">
          {/* Client view */}
          <a
            href={bookingUrl}
            data-track="Hire me"
            data-track-from="intro"
            {...(bookingIsExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`${primaryButton} inline-flex recruiter:hidden`}
          >
            Book a call <HiArrowRight aria-hidden className="size-4" />
          </a>
          <Link href="/#work" className={`${secondaryButton} inline-flex recruiter:hidden`}>
            See my work
          </Link>

          {/* Recruiter view */}
          <a
            href={resumeUrl}
            download
            target="_blank"
            rel="noopener"
            data-track="Resume"
            data-track-from="intro"
            className={`${primaryButton} hidden recruiter:inline-flex`}
          >
            <HiOutlineDownload aria-hidden className="size-4" /> Download resume
          </a>
          <a href={githubUrl} target="_blank" rel="noopener noreferrer me" className={`${secondaryButton} hidden recruiter:inline-flex`}>
            <BsGithub aria-hidden className="size-4" /> GitHub
          </a>
        </div>
        <AudienceSwitch />
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ Status */

const STATUS: Record<AvailabilityStatus, { label: string; dot: string; ping: boolean }> = {
  available: { label: "Available for work", dot: "bg-status", ping: true },
  limited: { label: "Limited availability", dot: "bg-amber-500", ping: false },
  unavailable: { label: "Not taking new work", dot: "bg-muted", ping: false },
};

export function StatusTile({ status, message }: { status: AvailabilityStatus; message: string | null }) {
  const { label, dot, ping } = STATUS[status] ?? STATUS.available;

  return (
    <Tile order={ORDER.status}>
      <TileLabel icon={HiOutlineStatusOnline}>Status</TileLabel>
      <div className="mt-auto pt-6">
        <p className="flex items-center gap-2.5 text-lg font-medium">
          <span aria-hidden className="relative flex size-2.5">
            {ping && <span className={`absolute inset-0 rounded-full ${dot} opacity-60 motion-safe:animate-ping`} />}
            <span className={`relative size-2.5 rounded-full ${dot}`} />
          </span>
          {label}
        </p>
        {message && <p className="mt-1 text-sm text-muted">{message}</p>}
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ Local time */

export function TimeTile({ timeZone }: { timeZone: string }) {
  return (
    <Tile order={ORDER.time}>
      <TileLabel icon={HiOutlineClock}>Local time</TileLabel>
      <LocalClock timeZone={timeZone} />
    </Tile>
  );
}

/* ------------------------------------------------------------------ Stack */

/**
 * Stack orbit. The static version renders first and stays for anyone who doesn't get
 * the lazy-loaded 3D scene (see StackOrbit: no WebGL, low memory, reduced motion).
 */
export function StackTile({ skills }: { skills: Skill[] }) {
  const orbit = skills.filter((skill) => skill.icon).slice(0, 8);

  return (
    <Tile order={ORDER.stack} className="overflow-hidden sm:col-span-2 sm:flex-row sm:gap-6">
      <div className="flex flex-1 flex-col">
        <TileLabel icon={HiOutlineCube}>Stack</TileLabel>
        <p className="mt-4 text-lg font-medium">Tools I ship with</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
          {skills.map((skill) => (
            <li key={skill.id} className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-xs text-muted">
              {skill.name}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative mx-auto mt-6 mb-4 aspect-square w-48 shrink-0 self-center sm:my-0 sm:w-44">
        <StackOrbit icons={orbit.map((skill) => ({ id: skill.id, icon: skill.icon! }))}>
        <div className="relative size-full">
        <div className="absolute inset-[10%] rounded-full border border-dashed border-border" />
        <div className="absolute inset-[36%] rounded-full bg-gradient-to-br from-accent to-violet-500 opacity-90 shadow-[0_0_40px_var(--accent)]" />
        <div className="absolute inset-[38%] rounded-full bg-surface/30 backdrop-blur-sm" />
        {orbit.map((skill, index) => {
          const angle = (index / orbit.length) * 2 * Math.PI - Math.PI / 2;
          return (
            <span
              key={skill.id}
              className="absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-border bg-surface shadow-sm"
              style={{ left: `${50 + 40 * Math.cos(angle)}%`, top: `${50 + 40 * Math.sin(angle)}%` }}
            >
              <Image src={skill.icon!} alt="" width={40} height={40} sizes="20px" className="size-5 object-contain" />
            </span>
          );
        })}
        </div>
        </StackOrbit>
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ GitHub */

const LEVEL_CLASS = ["bg-border", "bg-accent/30", "bg-accent/55", "bg-accent/80", "bg-accent"] as const;

export function GitHubTile({ username, url, contributions }: { username: string; url: string; contributions: Contributions | null }) {
  return (
    <Tile order={ORDER.github}>
      <TileLabel
        icon={BsGithub}
        aside={
          <a href={url} target="_blank" rel="noopener noreferrer me" className="text-xs text-muted hover:text-accent">
            @{username}
          </a>
        }
      >
        GitHub
      </TileLabel>

      {contributions ? (
        <>
          <div aria-hidden className="mt-4 grid grid-flow-col grid-rows-7 gap-[3px] self-start">
            {contributions.weeks.flatMap((week) =>
              week.map((day) => <span key={day.date} className={`size-2.5 rounded-[2px] ${LEVEL_CLASS[day.level]}`} />),
            )}
          </div>
          <p className="mt-auto pt-3 text-sm text-muted">
            <CountUp value={contributions.total} className="font-medium text-fg" /> contributions in the last year
          </p>
        </>
      ) : (
        <div className="mt-auto pt-6">
          <p className="text-lg font-medium">Code in the open</p>
          <a href={url} target="_blank" rel="noopener noreferrer me" className="mt-1 inline-flex items-center gap-1 text-sm text-accent hover:underline">
            View my GitHub <HiArrowRight aria-hidden className="size-3.5" />
          </a>
        </div>
      )}
    </Tile>
  );
}

/* ------------------------------------------------------------------ Featured project */

export function FeaturedProjectTile({ project }: { project: Project }) {
  const tags = visibleTags(project.tags).slice(0, 3);

  return (
    <Tile order={ORDER.featured} className="group/project min-h-64 overflow-hidden p-0 sm:col-span-2">
      {/* Morphs into the case-study hero when the tile is clicked. */}
      <div className="absolute inset-0 -z-10 transition-transform duration-300 group-hover/project:scale-[1.03]">
        <ProjectMedia project={project} shared sizes="(min-width: 1024px) 560px, 100vw" className="size-full" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/55 to-black/10" />

      <div className="flex flex-1 flex-col p-5 text-white">
        <h2 className="flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-white/75 uppercase">
          <HiOutlineSparkles aria-hidden className="size-3.5" /> Featured project
        </h2>
        <div className="mt-auto pt-10">
          <p className="text-2xl font-semibold">
            {/* Stretched link: the whole tile is clickable, but it is announced once. */}
            <Link
              href={`/projects/${project.slug}`}
              transitionTypes={["nav-forward"]}
              className="after:absolute after:inset-0 after:rounded-2xl"
            >
              {project.title}
            </Link>
          </p>
          {project.description && <p className="mt-1 line-clamp-2 max-w-md text-sm text-white/80">{project.description}</p>}
          {tags.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <li key={tag.id} className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs backdrop-blur-sm">
                  {tag.name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ Now */

export function NowTile({ text, updatedAt }: { text: string; updatedAt: string | null }) {
  const updated =
    updatedAt &&
    new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(updatedAt));

  return (
    <Tile order={ORDER.now}>
      <TileLabel icon={HiOutlineLightningBolt}>Now</TileLabel>
      {/* The Now text is Markdown (rendered in full on /now); the tile shows its first paragraph. */}
      <p className="mt-4 line-clamp-4 text-fg">{markdownPreview(text)}</p>
      <p className="mt-auto flex items-center justify-between gap-2 pt-3 font-mono text-xs text-muted">
        {updated ? (
          <span>
            Updated <time dateTime={updatedAt}>{updated}</time>
          </span>
        ) : (
          <span />
        )}
        <Link href="/now" transitionTypes={["nav-forward"]} className="inline-flex items-center gap-1 font-sans text-sm text-accent hover:underline">
          More <span className="sr-only">about what I&apos;m doing now</span>
          <HiArrowRight aria-hidden className="size-3.5" />
        </Link>
      </p>
    </Tile>
  );
}

/* ------------------------------------------------------------------ Testimonial */

export function TestimonialTile({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null;

  return (
    <Tile order={ORDER.testimonial} id="testimonials" className="sm:col-span-2">
      <TileLabel icon={HiOutlineChatAlt2}>Kind words</TileLabel>
      <TestimonialCarousel testimonials={testimonials} />
    </Tile>
  );
}

/* ------------------------------------------------------------------ Experience */

export function ExperienceTile({ experiences }: { experiences: ExperienceGroup[] }) {
  const latest = experiences[0];
  const role = latest?.items[0];
  if (!latest || !role) return null;

  const total = experiences.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <Tile order={ORDER.experience}>
      <TileLabel icon={HiOutlineBriefcase}>Latest role</TileLabel>
      <div className="mt-auto pt-6">
        <p className="font-mono text-xs text-accent">{latest.year}</p>
        <p className="mt-1 text-lg leading-snug font-medium">{role.role}</p>
        {role.company && <p className="text-sm text-muted">{role.company}</p>}
        {total > 1 && (
          <Link href="/about#experience" className="mt-3 inline-flex items-center gap-1 text-sm text-accent hover:underline">
            {total - 1} more {total - 1 === 1 ? "role" : "roles"} <HiArrowRight aria-hidden className="size-3.5" />
          </Link>
        )}
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ Latest note */

/** The newest blog post. Takes the "Latest role" tile's place once a post exists. */
export function NoteTile({ post }: { post: Post }) {
  return (
    <Tile order={ORDER.experience}>
      <TileLabel icon={HiOutlinePencilAlt}>Latest note</TileLabel>
      <div className="mt-auto pt-6">
        <p className="font-mono text-xs text-accent">
          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time> · {post.reading_minutes} min
        </p>
        <Link
          href={`/blog/${post.slug}`}
          transitionTypes={["nav-forward"]}
          className="mt-1 block text-lg leading-snug font-medium hover:text-accent"
        >
          {post.title}
        </Link>
        <Link href="/blog" className="mt-3 inline-flex items-center gap-1 text-sm text-accent hover:underline">
          All notes <HiArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>
    </Tile>
  );
}

/* ------------------------------------------------------------------ Contact */

export function ContactTile({ email }: { email: string }) {
  return (
    <Tile order={ORDER.contact}>
      <TileLabel icon={HiOutlineMail}>Contact</TileLabel>
      <div className="mt-auto pt-6">
        <p className="text-lg font-medium">
          <span className="recruiter:hidden">Have a project in mind?</span>
          <span className="hidden recruiter:inline">Hiring? Let&apos;s talk.</span>
        </p>
        <a href={`mailto:${email}`} className="mt-1 block truncate text-sm text-muted hover:text-accent">
          {email}
        </a>
        <div className="mt-3 flex flex-wrap gap-2">
          <CopyButton value={email} label="Copy email" toast="Email copied" />
          <Link href="/#contact" className="inline-flex h-9 items-center gap-1 rounded-full px-2 text-sm font-medium text-accent hover:underline">
            Message <HiArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </div>
    </Tile>
  );
}
