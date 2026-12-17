import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HiArrowRight } from "react-icons/hi";

import profile from "@/assets/images/profile.webp";
import PageTransition from "@/components/PageTransition";
import { getAbouts, getBrands, getExperiences, getSettings, getSkills } from "@/lib/api";
import { FALLBACK_NAME, FALLBACK_TAGLINE, FALLBACK_TITLE } from "@/lib/site";
import { AboutSection, BrandsStrip, ExperienceSection } from "@/sections/HomeSections";

export const metadata: Metadata = {
  title: "About",
  description: "Who I am, how I got here, the skills I use and where I've worked.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [settings, abouts, skills, experiences, brands] = await Promise.all([
    getSettings(),
    getAbouts(),
    getSkills(),
    getExperiences(),
    getBrands(),
  ]);

  const name = settings.name ?? FALLBACK_NAME;
  const story = (settings.bio ?? FALLBACK_TAGLINE).split(/\n{2,}/).filter(Boolean);

  return (
    <PageTransition>
      <main id="main" className="pt-28 sm:pt-32">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_18rem]">
          <header>
            <p className="font-mono text-xs tracking-wider text-accent uppercase">About</p>
            <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">
              Hi, I&apos;m {name}.
            </h1>
            <p className="mt-2 text-xl text-muted">{settings.title ?? FALLBACK_TITLE}</p>
            <div className="prose-body mt-6 text-lg">
              {story.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
              {[
                { href: "/uses", label: "What I use" },
                { href: "/now", label: "What I'm doing now" },
                { href: "/services", label: "Work with me" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    transitionTypes={["nav-forward"]}
                    className="inline-flex items-center gap-1 text-accent hover:underline"
                  >
                    {link.label} <HiArrowRight aria-hidden className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </header>

          <Image
            src={settings.avatar ?? profile}
            alt={`Portrait of ${name}`}
            width={576}
            height={720}
            priority
            // Capped at 20rem on phones: a full-width portrait was the page's slowest paint.
            sizes="(min-width: 768px) 288px, 320px"
            className="mx-auto aspect-[4/5] w-full max-w-80 rounded-3xl border border-border bg-surface object-cover md:max-w-none"
          />
        </div>

        <ExperienceSection skills={skills} experiences={experiences} eyebrow="Experience" />
        <AboutSection abouts={abouts} eyebrow="What I do" />
        <BrandsStrip brands={brands} />
      </main>
    </PageTransition>
  );
}
