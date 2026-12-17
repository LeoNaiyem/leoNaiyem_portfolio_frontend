import { ImageResponse } from "next/og";

import { getPost, getSettings } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { FALLBACK_NAME, SITE_URL } from "@/lib/site";

export const alt = "Blog post";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** A social preview per post, in the same style as the site's own (src/app/opengraph-image.tsx). */
export default async function PostImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPost(slug), getSettings()]);
  const title = post?.title ?? "Blog";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "80px",
          background: "#f8f9fc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 28, color: "#5b5bf0" }}>
          <div style={{ display: "flex", width: 72, height: 10, borderRadius: 5, background: "#5b5bf0" }} />
          {post ? `${formatDate(post.published_at, "long")} · ${post.reading_minutes} min read` : "Notes"}
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 48,
            fontSize: title.length > 60 ? 60 : 76,
            lineHeight: 1.1,
            fontWeight: 800,
            color: "#0f1222",
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "auto", fontSize: 28, color: "#5a6072" }}>
          <span>{settings.name ?? FALLBACK_NAME}</span>
          <span>{new URL(SITE_URL).host}/blog</span>
        </div>
      </div>
    ),
    size,
  );
}
