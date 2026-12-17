import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import Analytics from "@/components/Analytics";
import CommandPalette from "@/components/CommandPalette";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Toaster from "@/components/Toaster";
import { getLabItems, getPosts, getProjects, getSettings } from "@/lib/api";
import { FALLBACK_EMAIL, FALLBACK_NAME, FALLBACK_RESUME, SITE_URL } from "@/lib/site";
import { AUDIENCE_SCRIPT, THEME_SCRIPT } from "@/lib/head-scripts";

import "./globals.css";

// Every page must be fully static. Also makes a project added after deploy render
// completely on its first request, so unknown slugs get a real 404 status.
export const ensureStatic = "navigation";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f9fc" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c14" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const name = settings.name ?? FALLBACK_NAME;
  const title = settings.seo.title ?? [name, settings.title].filter(Boolean).join(" | ");
  const description = settings.seo.description ?? settings.bio ?? undefined;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${name}` },
    description,
    applicationName: name,
    authors: [{ name, url: SITE_URL }],
    // Pages that set their own `alternates` replace this whole object, so the blog
    // pages repeat the RSS link.
    alternates: { canonical: "/", types: { "application/rss+xml": "/rss.xml" } },
    openGraph: {
      type: "website",
      siteName: name,
      title,
      description,
      url: "/",
      locale: "en_US",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [settings, projects, posts, labItems] = await Promise.all([getSettings(), getProjects(), getPosts(), getLabItems()]);
  const resumeUrl = settings.resume ?? FALLBACK_RESUME;
  const name = settings.name ?? FALLBACK_NAME;

  return (
    // Light theme and the client view are the server defaults; the head scripts
    // correct them before first paint.
    <html
      lang="en"
      data-theme="light"
      data-audience="client"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${THEME_SCRIPT};${AUDIENCE_SCRIPT}` }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only rounded-full bg-accent px-4 py-2 font-medium text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70]"
        >
          Skip to content
        </a>
        <Navbar name={name} />
        {children}
        <Footer name={name} socials={settings.socials} />
        <CommandPalette
          email={settings.email ?? FALLBACK_EMAIL}
          resumeUrl={resumeUrl}
          calUrl={settings.cal_url}
          projects={projects.map(({ title, slug }) => ({ title, slug }))}
          posts={posts.map(({ title, slug }) => ({ title, slug }))}
          labItems={labItems.map(({ id, title }) => ({ id, title }))}
          socials={settings.socials}
        />
        <Toaster />
        <Analytics enabled={process.env.VERCEL === "1" || process.env.ANALYTICS === "1"} />
      </body>
    </html>
  );
}
