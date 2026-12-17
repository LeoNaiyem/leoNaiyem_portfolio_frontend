import type { MetadataRoute } from "next";

import { getPosts, getProjects } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getPosts()]);
  const latest = projects
    .map((project) => project.updated_at)
    .filter((date): date is string => Boolean(date))
    .sort()
    .at(-1);

  return [
    { url: SITE_URL, lastModified: latest, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/projects`, lastModified: latest, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/services`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: posts[0]?.published_at, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/lab`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/uses`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/now`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/resume`, changeFrequency: "monthly", priority: 0.7 },
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.updated_at ?? post.published_at,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...projects.map((project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      lastModified: project.updated_at ?? undefined,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
