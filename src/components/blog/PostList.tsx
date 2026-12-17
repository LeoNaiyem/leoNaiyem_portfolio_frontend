import Link from "next/link";

import { formatDate } from "@/lib/format";
import { visibleTags } from "@/lib/projects";
import type { Post } from "@/types/api";

/** Posts as a simple dated list: date, title, excerpt, reading time. */
export default function PostList({ posts, headingLevel: Heading = "h2" }: { posts: Post[]; headingLevel?: "h2" | "h3" }) {
  return (
    <ol className="divide-y divide-border border-y border-border">
      {posts.map((post) => (
        <li key={post.id}>
          <Link
            href={`/blog/${post.slug}`}
            transitionTypes={["nav-forward"]}
            className="group grid gap-1 py-6 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6"
          >
            <time dateTime={post.published_at} className="pt-1 font-mono text-sm text-muted">
              {formatDate(post.published_at)}
            </time>
            <div>
              <Heading className="text-xl font-semibold group-hover:text-accent">{post.title}</Heading>
              {post.excerpt && <p className="mt-1 text-muted">{post.excerpt}</p>}
              <p className="mt-2 font-mono text-xs text-muted">
                {post.reading_minutes} min read
                {visibleTags(post.tags).length > 0 && ` · ${visibleTags(post.tags).map((tag) => tag.name).join(", ")}`}
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}
