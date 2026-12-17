import BentoGrid from "@/components/bento/BentoGrid";
import {
  ContactTile,
  ExperienceTile,
  FeaturedProjectTile,
  GitHubTile,
  IntroTile,
  NoteTile,
  NowTile,
  StackTile,
  StatusTile,
  TestimonialTile,
  TimeTile,
} from "@/components/bento/tiles";
import JsonLd from "@/components/JsonLd";
import PageTransition from "@/components/PageTransition";
import {
  getAbouts,
  getBrands,
  getExperiences,
  getPosts,
  getProjects,
  getSettings,
  getSkills,
  getTestimonials,
} from "@/lib/api";
import { getContributions } from "@/lib/github";
import { splitProjects } from "@/lib/projects";
import {
  FALLBACK_EMAIL,
  FALLBACK_GITHUB,
  FALLBACK_NAME,
  FALLBACK_PHONE,
  FALLBACK_RESUME,
  FALLBACK_TAGLINE,
  FALLBACK_TIMEZONE,
  FALLBACK_TITLE,
  SITE_URL,
} from "@/lib/site";
import { githubProfile } from "@/lib/socials";
import ContactSection from "@/sections/ContactSection";
import { AboutSection, BrandsStrip, ExperienceSection, WorkSection } from "@/sections/HomeSections";

export default async function Home() {
  const [settings, projects, abouts, skills, experiences, testimonials, brands, posts] = await Promise.all([
    getSettings(),
    getProjects(),
    getAbouts(),
    getSkills(),
    getExperiences(),
    getTestimonials(),
    getBrands(),
    getPosts(),
  ]);

  const name = settings.name ?? FALLBACK_NAME;
  const email = settings.email ?? FALLBACK_EMAIL;
  const github = githubProfile(settings.socials) ?? FALLBACK_GITHUB;
  const contributions = await getContributions(github.username);
  const { caseStudies } = splitProjects(projects);
  const featured = caseStudies[0];

  return (
    <PageTransition>
      <main id="main" className="pt-20 sm:pt-24">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name,
            jobTitle: settings.title ?? undefined,
            description: settings.bio ?? settings.tagline ?? undefined,
            email: `mailto:${email}`,
            image: settings.avatar ?? undefined,
            url: SITE_URL,
            sameAs: settings.socials.map((social) => social.url),
          }}
        />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <BentoGrid label="Overview">
            <IntroTile
              name={name}
              title={settings.title ?? FALLBACK_TITLE}
              tagline={settings.tagline ?? FALLBACK_TAGLINE}
              resumeUrl={settings.resume ?? FALLBACK_RESUME}
              bookingUrl={settings.cal_url ?? "/#contact"}
              githubUrl={github.url}
            />
            <StatusTile status={settings.availability.status} message={settings.availability.message} />
            <TimeTile timeZone={settings.timezone || FALLBACK_TIMEZONE} />
            <StackTile skills={skills} />
            {featured && <FeaturedProjectTile project={featured} />}
            <TestimonialTile testimonials={testimonials} />
            <NowTile
              text={settings.now.text ?? "Redesigning this portfolio as a live dashboard."}
              updatedAt={settings.now.updated_at}
            />
            <ContactTile email={email} />
            <GitHubTile username={github.username} url={github.url} contributions={contributions} />
            {posts[0] ? <NoteTile post={posts[0]} /> : <ExperienceTile experiences={experiences} />}
          </BentoGrid>
        </div>

        <WorkSection caseStudies={caseStudies} total={projects.length} />
        <AboutSection abouts={abouts} />
        <BrandsStrip brands={brands} />
        <ExperienceSection skills={skills} experiences={experiences} />
        <ContactSection email={email} phone={settings.phone ?? FALLBACK_PHONE} calUrl={settings.cal_url} />
      </main>
    </PageTransition>
  );
}
