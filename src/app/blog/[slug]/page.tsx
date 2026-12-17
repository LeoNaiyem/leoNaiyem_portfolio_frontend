import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HiArrowLeft } from "react-icons/hi";

import PostList from "@/components/blog/PostList";
import Prose from "@/components/content/Prose";
import JsonLd from "@/components/JsonLd";
import PageTransition from "@/components/PageTransition";
import { getPost, getPosts, getSettings } from "@/lib/api";
import { formatDate, readingMinutes } from "@/lib/format";
import { visibleTags } from "@/lib/projects";
import { related } from "@/lib/related";
import { FALLBACK_NAME, SITE_URL } from "@/lib/site";

// Same as /projects/[slug]: block on params so crawlers get the full page and a missing
// slug is a real 404. Still static.
export const instant = false;

// Cache Components needs at least one param to validate the route at build time.
const PLACEHOLDER_SLUG = "__placeholder__";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.length > 0 ? posts.map((post) => ({ slug: post.slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {};
  }

  const path = `/blog/${post.slug}`;
  const description = post.excerpt ?? undefined;

  // The social image comes from ./opengraph-image.tsx.
  return {
    title: post.title,
    description,
    alternates: { canonical: path, types: { "application/rss+xml": "/rss.xml" } },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      url: path,
      publishedTime: post.published_at,
      modifiedTime: post.updated_at ?? undefined,
      tags: visibleTags(post.tags).map((tag) => tag.name),
    },
    twitter: { card: "summary_large_image", title: post.title, description },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, posts, settings] = await Promise.all([getPost(slug), getPosts(), getSettings()]);

  if (!post) {
    notFound();
  }

  const body = post.body ?? "";
  // Posts sharing tags first, then the newest, so there's always something to read next.
  const more = related(post, posts, 2, { fill: true });
  const minutes = post.reading_minutes || readingMinutes(body);
  const tags = visibleTags(post.tags);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const updated = post.updated_at && post.updated_at.slice(0, 10) !== post.published_at.slice(0, 10) ? post.updated_at : null;

  return (
    <PageTransition>
      <main id="main" className="pt-28 pb-20 sm:pt-32">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt ?? undefined,
            url,
            image: post.cover ?? `${url}/opengraph-image`,
            datePublished: post.published_at,
            dateModified: post.updated_at ?? post.published_at,
            keywords: tags.map((tag) => tag.name).join(", ") || undefined,
            author: { "@type": "Person", name: settings.name ?? FALLBACK_NAME, url: SITE_URL },
          }}
        />

        <article className="mx-auto max-w-3xl px-4 sm:px-6">
          <Link
            href="/blog"
            transitionTypes={["nav-back"]}
            className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-accent"
          >
            <HiArrowLeft aria-hidden className="size-3.5" /> All posts
          </Link>

          <header className="mt-6">
            <p className="font-mono text-sm text-muted">
              <time dateTime={post.published_at}>{formatDate(post.published_at, "long")}</time> · {minutes} min read
              {updated && (
                <>
                  {" "}
                  · Updated <time dateTime={updated}>{formatDate(updated)}</time>
                </>
              )}
            </p>
            <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{post.title}</h1>
            {post.excerpt && <p className="mt-4 text-lg text-muted sm:text-xl">{post.excerpt}</p>}
            {tags.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <li key={tag.id} className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-muted">
                    {tag.name}
                  </li>
                ))}
              </ul>
            )}
          </header>

          {post.cover && (
            <Image
              src={post.cover}
              alt=""
              width={1600}
              height={900}
              priority
              sizes="(min-width: 800px) 720px, 100vw"
              className="mt-10 aspect-video w-full rounded-2xl border border-border bg-surface object-cover"
            />
          )}

          <Prose className="mt-10 text-lg">{body}</Prose>

          {more.length > 0 && (
            <section aria-labelledby="more-heading" className="mt-20 print:hidden">
              <h2 id="more-heading" className="mb-2 text-2xl font-semibold">
                More notes
              </h2>
              <PostList posts={more} headingLevel="h3" />
            </section>
          )}
        </article>
      </main>
    </PageTransition>
  );
}
