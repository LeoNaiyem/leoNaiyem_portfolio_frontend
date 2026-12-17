import { getPosts, getSettings } from "@/lib/api";
import { visibleTags } from "@/lib/projects";
import { FALLBACK_NAME, SITE_URL } from "@/lib/site";

/** RSS 2.0 feed of the blog, at /rss.xml. Prerendered; refreshed when posts change. */
export async function GET() {
  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  const name = settings.name ?? FALLBACK_NAME;

  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/blog/${post.slug}`;
      return `    <item>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(post.published_at).toUTCString()}</pubDate>${
        post.excerpt ? `\n      <description>${escape(post.excerpt)}</description>` : ""
      }${visibleTags(post.tags).map((tag) => `\n      <category>${escape(tag.name)}</category>`).join("")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${name}'s blog`)}</title>
    <link>${SITE_URL}/blog</link>
    <description>${escape("Notes on Laravel, React and Next.js, and what I learn building client projects.")}</description>
    <language>en</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>${
      posts[0] ? `\n    <lastBuildDate>${new Date(posts[0].updated_at ?? posts[0].published_at).toUTCString()}</lastBuildDate>` : ""
    }
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}

function escape(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
