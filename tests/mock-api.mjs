// A stand-in for the Laravel API, for tests and Lighthouse runs: `node tests/mock-api.mjs`.
// Serves fixed sample data on http://localhost:8000 (PORT to change). Set MOCK_EMPTY=1 to
// answer 404 for the Phase E endpoints, the way an API without them does.
import { createServer } from "node:http";
import { deflateSync } from "node:zlib";

const PORT = Number(process.env.PORT ?? 8000);
const BASE = `http://localhost:${PORT}`;
const EMPTY = process.env.MOCK_EMPTY === "1";

/* ------------------------------------------------------------------ images */

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
/** A solid-colour PNG, so tests need no binary fixtures. */
function png(width, height, [r, g, b]) {
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.from(Array.from({ length: width }, () => [r, g, b]).flat())]);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const files = {
  "/storage/react.svg": ["image/svg+xml", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#e11d48"/></svg>'],
  "/storage/laravel.png": ["image/png", png(64, 64, [37, 99, 235])],
  "/storage/shot.png": ["image/png", png(160, 90, [91, 91, 240])],
  "/storage/demo.html": ["text/html", '<!doctype html><title>Demo</title><body style="margin:0;background:#5b5bf0;color:#fff;font:32px sans-serif">Demo</body>'],
};

/* ------------------------------------------------------------------ data */

const tag = (id, name) => ({ id, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") });
const img = (name) => `${BASE}/storage/${name}`;

const settings = {
  name: "Naiyem",
  title: "Full-stack developer",
  tagline: "I build fast, reliable web apps with Laravel and React.",
  bio: "I build web apps for businesses in Bangladesh and abroad.\n\nMost of my work is Laravel on the back end and React or Next.js on the front.",
  email: "hello@example.com",
  phone: "+880 1000 000000",
  timezone: "Asia/Dhaka",
  availability: { status: "available", message: "Taking new projects from January." },
  now: { text: "Rebuilding this portfolio.\n\n- Reading *Refactoring UI*", updated_at: "2026-12-10T08:00:00Z" },
  cal_url: "https://cal.com/example/20min",
  avatar: null,
  resume: null,
  socials: [{ platform: "github", url: "https://github.com/example" }],
  seo: { title: null, description: null },
};

const project = (id, title, extra = {}) => ({
  id,
  title,
  slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  description: `${title}: a sample project.`,
  role: "Full-stack developer",
  client: "Sample client",
  year: 2026 - id,
  image: img("shot.png"),
  video: null,
  project_url: "https://example.com",
  code_url: null,
  is_featured: id <= 3,
  tags: [tag(1, "Laravel"), tag(2, "React")],
  published_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-06-01T00:00:00Z",
  ...extra,
});
const projects = [project(1, "Clinic ERP"), project(2, "Shop Front"), project(3, "Booking App"), project(4, "Landing Page", { is_featured: false })];
const caseStudy = {
  problem: "The clinic tracked appointments on paper.\n\nMissed visits cost money every week.",
  approach: "## Stack\n\nLaravel and Filament for the admin, **Next.js** for patients.",
  results: [{ value: "40%", label: "fewer missed visits" }, { value: "3×", label: "faster billing" }],
  gallery: [{ image: img("shot.png"), caption: "Dashboard" }],
  body: "More notes about the project.",
};

const body =
  "Intro paragraph with `inline code`.\n\n## Setup\n\n```php\n<?php\n// a comment\nfunction hello(string $name): string {\n    return \"Hello, {$name}\";\n}\n```\n\nThe end.";
const posts = [
  { id: 2, title: "Caching Laravel APIs for Next.js", slug: "caching-laravel", excerpt: "Cache tags and on-demand revalidation.", reading_minutes: 6, cover: null, tags: [tag(1, "Laravel")], published_at: "2026-12-12T10:00:00Z", updated_at: "2026-12-14T10:00:00Z" },
  { id: 3, title: "Hello world", slug: "hello-world", excerpt: "The first note.", reading_minutes: 1, cover: null, tags: [], published_at: "2026-11-01T10:00:00Z", updated_at: null },
  { id: 1, title: "Filament tips", slug: "filament-tips", excerpt: "Small things that make admin panels nicer.", reading_minutes: 4, cover: null, tags: [tag(1, "Laravel")], published_at: "2026-10-01T10:00:00Z", updated_at: null },
];

const routes = {
  "/settings": settings,
  "/abouts": [
    { id: 1, title: "Web apps", description: "Admin panels, ERPs and booking systems.", image: null },
    { id: 2, title: "Frontends", description: "Fast React and Next.js sites.", image: null },
  ],
  "/projects": projects,
  ...Object.fromEntries(projects.map((p) => [`/projects/${p.slug}`, { ...p, ...caseStudy }])),
  "/tags": [tag(1, "Laravel"), tag(2, "React")],
  "/skills": [
    { id: 1, name: "React", icon: img("react.svg"), bg_color: null },
    { id: 2, name: "Laravel", icon: img("laravel.png"), bg_color: null },
  ],
  "/experiences": [{ year: "2025", items: [{ id: 1, role: "Web developer", company: "Acme", description: "Built internal tools." }] }],
  "/testimonials": [
    { id: 1, name: "A. Client", company: "Acme Clinic", feedback: "Delivered on time and the app just works.", image: null, project_id: 1 },
    { id: 2, name: "B. Manager", company: "Beta Ltd", feedback: "Clear communication from the first call to launch.", image: null, project_id: null },
  ],
  "/brands": [],
};
if (!EMPTY) {
  Object.assign(routes, {
    "/services": [
      { id: 1, title: "Laravel web apps", summary: "Business software built to last.", features: ["Filament admin", "APIs and payments"], price: "From $800" },
      { id: 2, title: "React / Next.js frontends", summary: "Fast, accessible sites.", features: ["Lighthouse 90+"], price: null },
      { id: 3, title: "Maintenance & fixes", summary: "Keep an existing app healthy.", features: ["Upgrades", "Bug fixes"], price: "From $200 a month" },
    ],
    "/faqs": [{ id: 1, question: "How long does a project take?", answer: "Usually **4 to 8 weeks**." }],
    "/uses": [
      { id: 1, category: "Editor & terminal", name: "VS Code", description: "With Vim keys.", url: "https://code.visualstudio.com" },
      { id: 2, category: "Hardware", name: "ThinkPad T14", description: null, url: null },
    ],
    "/posts": posts,
    ...Object.fromEntries(posts.map((p) => [`/posts/${p.slug}`, { ...p, body }])),
    "/lab": [
      { id: 1, title: "Embedded demo", description: "A demo in an iframe.", demo_url: img("demo.html"), embed: true, code_url: "https://github.com/example/demo", image: null, tags: [tag(3, "CSS")], published_at: "2026-12-01T00:00:00Z" },
      { id: 2, title: "Linked demo", description: "Opens in a new tab.", demo_url: "https://example.com", embed: false, code_url: null, image: img("shot.png"), tags: [], published_at: null },
    ],
  });
}

/* ------------------------------------------------------------------ server */

createServer((req, res) => {
  const path = new URL(req.url ?? "/", BASE).pathname;

  if (path.startsWith("/api/v1/")) {
    const data = routes[path.slice("/api/v1".length)];
    res.writeHead(data === undefined ? 404 : 200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data === undefined ? { message: "Not found" } : { data }));
    return;
  }

  const file = files[path];
  if (file) {
    res.writeHead(200, { "Content-Type": file[0], "Cache-Control": "public, max-age=3600" });
    res.end(file[1]);
    return;
  }

  res.writeHead(404).end();
}).listen(PORT, () => console.log(`Mock API on ${BASE}${EMPTY ? " (Phase E endpoints off)" : ""}`));
