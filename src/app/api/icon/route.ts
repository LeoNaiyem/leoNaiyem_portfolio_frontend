import type { NextRequest } from "next/server";

/*
 * Serves SVG skill icons from our own origin, so the 3D stack orbit can draw them into a
 * WebGL texture. `/_next/image` (used for PNG/JPG icons) refuses SVG, and the API's
 * public files carry no CORS headers, so without this an SVG chip never appears.
 *
 * Only SVGs from the API or media hosts are fetched (no open proxy). The response is
 * sandboxed by CSP, so a script inside an SVG can't run even if someone opens it directly.
 */

const MAX_BYTES = 200_000;

const allowedOrigins = new Set(
  [process.env.API_URL ?? "http://localhost:8000", process.env.MEDIA_URL]
    .filter((value): value is string => Boolean(value))
    .map((value) => new URL(value).origin),
);

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url");
  let url: URL;
  try {
    url = new URL(raw ?? "");
  } catch {
    return new Response("Bad url", { status: 400 });
  }

  if (!allowedOrigins.has(url.origin) || !url.pathname.toLowerCase().endsWith(".svg")) {
    return new Response("Not allowed", { status: 403 });
  }

  const upstream = await fetch(url, { next: { revalidate: 86_400 } }).catch(() => null);
  if (!upstream?.ok) return new Response("Not found", { status: 404 });

  const body = await upstream.arrayBuffer();
  if (body.byteLength > MAX_BYTES) return new Response("Too large", { status: 413 });

  return new Response(body, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
