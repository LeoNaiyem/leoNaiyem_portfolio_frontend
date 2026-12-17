import type { Metadata } from "next";
import { HiOutlineRss } from "react-icons/hi";

import PostList from "@/components/blog/PostList";
import EmptyState from "@/components/content/EmptyState";
import PageHeader, { PAGE_MAIN } from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import { getPosts } from "@/lib/api";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on Laravel, React and Next.js, and what I learn building client projects.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/rss.xml" } },
};

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <PageTransition>
      <main id="main" className={PAGE_MAIN}>
        <PageHeader eyebrow="Blog" title="Notes">
          <p>
            What I learn building web apps: Laravel, React, Next.js and the business side.{" "}
            <a href="/rss.xml" className="inline-flex items-center gap-1 text-accent underline underline-offset-4">
              <HiOutlineRss aria-hidden className="size-4" /> RSS feed
            </a>
          </p>
        </PageHeader>

        <div className="mt-12 max-w-4xl">
          {posts.length > 0 ? <PostList posts={posts} /> : <EmptyState>The first post is being written.</EmptyState>}
        </div>
      </main>
    </PageTransition>
  );
}
