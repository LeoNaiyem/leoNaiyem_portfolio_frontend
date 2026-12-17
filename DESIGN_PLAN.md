# Redesign Plan: a "live bento" portfolio

The redesign starts after the migration in [MIGRATION_PLAN.md](MIGRATION_PLAN.md) is deployed. It replaces the old "keep the current design" decision.

## Decisions

| Question | Answer |
|---|---|
| Audience | Freelance clients and recruiters, equally |
| Layout | Bento dashboard |
| 3D and motion | Medium |
| Themes | Light and dark |
| Extra pages | Services, Blog, About / Uses / Now, Lab |
| Colours | Calm indigo |

The home page is a dashboard of tiles that show live data: what you're available for, your local time, your GitHub activity, and what you're building now. Each tile opens a full page, and the tile grows into that page's header as it opens.

Bento grids are still one of the strongest layouts in 2026. Several trend articles also warn that sites built from the same templates (or by AI) are starting to look alike. So the plan adds features that are specific to you on top of the grid.

## 1. Features that make it yours

| Feature | What it does | Why it helps |
|---|---|---|
| "Client / Recruiter" switch | A small toggle in the intro tile. It reorders the tiles and changes the buttons. **Client:** services, process, testimonials, "Book a call". **Recruiter:** experience, GitHub, case studies, "Download resume". | It serves both audiences without making the site generic. Almost no portfolios do this. |
| Live tiles | Availability status (set in the admin panel), Dhaka time with a day/night icon, a GitHub contribution graph, "Now building…", and the latest blog post. | Shows you're active right now. The tiles refresh automatically. |
| Tile-to-page transition | Clicking a project tile makes the tile grow into the case-study page header. Uses React's `<ViewTransition>`, which works in Next.js 16 with no extra setup (see `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`). Browsers without support switch pages normally. | It's the "how did they do that" moment, and it costs almost no performance. |
| Command palette (Ctrl+K) | Search projects and posts, switch theme, copy your email, download your resume, jump to any page. | Developers like it, and it shows UI skill. |
| Interactive 3D stack tile | One tile with your tech stack (Laravel, React, Next, MySQL…) orbiting a glass core. Visitors can drag to spin it. It uses the current theme colours. | The medium amount of 3D, kept in one tile so it doesn't slow the site down. |

Optional extras for later: a guestbook, a short "how this site was built" page, and a printable web version of the resume.

## 2. Pages

```
/                     Bento home
/projects             All work: 3 featured case studies + a compact list of the rest
/projects/[slug]      Case study
/services             What you offer, process, FAQ, book a call
/about                Story, experience timeline, photo, values
/uses                 Your setup: tools, editor, hardware
/now                  What you're focused on this month
/blog, /blog/[slug]   Notes, with an RSS feed
/lab                  Experiments and small demos
/contact              Form + direct links (also a tile on home)
```

Home page tiles on desktop: 4 columns, 9 tiles. Research suggests 6–9 tiles before a grid starts to feel like a wall.

```
┌──────────────────────┬───────────┬───────────┐
│ Intro (2×2)          │ ● Status  │ Dhaka     │
│ Hi, I'm Naiyem —     │ Open to   │ 14:32 ☀   │
│ full-stack developer │ work      │           │
│ building Laravel +   ├───────────┴───────────┤
│ React products.      │ 3D stack tile (2×1)   │
│ [Hire me] [Resume]   │   drag to spin        │
│ ( Client | Recruiter)│                       │
├───────────┬──────────┴───────────┬───────────┤
│ GitHub    │ Featured project     │ Now       │
│ ▁▃▅▇▅▃    │ (2×1, video loop)    │ building… │
├───────────┼──────────────────────┼───────────┤
│ Latest    │ Testimonial          │ Contact   │
│ note      │ "…"                  │ copy email│
└───────────┴──────────────────────┴───────────┘
```

On phones the grid becomes a single column. The intro, status, featured project and contact tiles come first.

## 3. Colours: calm indigo

All text colours pass the WCAG AA contrast check. The current orange fails it.

| Token | Light | Dark |
|---|---|---|
| Background | `#F8F9FC` | `#0B0C14` |
| Tile surface | `#FFFFFF` | `#14162A` |
| Border | `#E4E6EF` | `#262940` |
| Text | `#0F1222` | `#E8E9F2` |
| Muted text | `#5A6072` | `#9A9EB5` |
| Accent (indigo) | `#5B5BF0` (about 5:1 on white) | `#8B8BFF` (about 6.7:1 on the background) |
| Glow (violet) | `#8B5CF6` at 10–15% opacity | `#8B5CF6` at 20% opacity |
| Status "available" | `#10B981` | `#34D399` |

- **Gradients:** use them sparingly. A soft indigo-to-violet glow behind the intro tile and on hover is enough.
- **Texture:** a very light noise texture on the background. It gives a crafted feel and moves away from the flat template look.
- **Theme switching:** follow the visitor's system setting, with a toggle in the navbar and in the command palette. A small script runs before the page renders, so the wrong theme never flashes on load.

## 4. Fonts

- **Geist Sans** for text and **Geist Mono** for labels, dates and stack tags. The monospace labels make it feel like a developer's site without overdoing it. Both are free and load through `next/font`.
- Drop the script font and the gradient text effect. They're the most dated part of the current design.
- Bigger text: body text at 16px instead of the current 0.8rem, and large, tight headings.

## 5. Motion

| Where | How | Why |
|---|---|---|
| Opening a page | React `<ViewTransition>`: tiles grow into page headers, and pages crossfade. | Built into Next.js 16. Browsers without support switch pages normally. |
| Scroll reveals | CSS scroll-driven animations (`animation-timeline: view()`) | Reported as shipped in Firefox 159 (October 2026), so every major browser supports them. Check caniuse before relying on it. No JavaScript needed. |
| Tile hover | A spotlight that follows the cursor across the tile border, plus a slight lift | The modern bento feel. |
| Small details | A toast when the email is copied, numbers that count up, magnetic buttons | Makes the site feel polished. |
| Project filter | `motion` layout animation, applied instantly | Replaces the current 500ms delay before the cards change. |

Rules:

- UI animations stay under 300ms.
- Nothing moves just for decoration.
- The site respects the visitor's "reduce motion" setting. In that mode, animations and the 3D spin turn off.

## 6. 3D: one tile, lazy-loaded

Built with React Three Fiber and drei. 3D only hurts Lighthouse when it loads with the page, so:

- **Static image first:** the tile shows a static image. The 3D code only downloads when the tile scrolls into view, after the main content has loaded.
- **Fallback:** the static image stays for low-memory phones, browsers without WebGL, and "reduce motion" users.
- **Low cost while running:**
  - render at most 1.5× screen resolution
  - only redraw while someone is dragging
  - pause when the tile is off screen
  - keep the compressed model under 200KB
- **Budget:** mobile Lighthouse 90 or higher, and the main content showing in under 2 seconds. The current home page scores about 88, so the redesign has to be faster as well as nicer.

## 7. Content

**Case studies.** Every project uses the same structure: client problem → your role and constraints → approach (stack, and why) → highlights (screenshots, short video loops) → results (numbers where possible) → links. Write with the client as the subject, not "I". Add a side card with role, year, stack and links.

- Three detailed case studies of the strongest projects, each with 1600×900 screenshots and a 10-second muted video loop.
- The other 8 as a list of year, name, stack and links. This works better than 11 half-empty pages.
- Clean up the tags: remove `ALL` and use consistent names (`React`, not `REACT JS`).

**Services page.** Three offers: Laravel web apps, React/Next.js frontends, and maintenance & fixes. Each gets "what you get" and an optional "starting from" price. Then:

- the process in 4 steps
- an FAQ
- a Cal.com "Book a 20-minute call" button

**About, Uses and Now.** About is your story and an experience timeline. Uses lists your tools. Now is updated monthly from the admin panel. Together they show the personal side that recruiters and clients both look for.

**Blog and Lab.** Markdown posts with code highlighting, reading time, an RSS feed and a generated social preview image per post. Lab entries are short, each with a live demo or embed.

## 8. Backend changes (Laravel and Filament)

- **New tables:** `posts` (blog), `lab_items`, `services`, `faqs`, `uses_items`. Each gets an admin screen and triggers revalidation on save, the same way projects do now.
- **New settings:** phone, availability status and message, "Now" text, timezone, hero one-liner, Cal.com link.
- **More project fields:** role, client, year, results, image gallery, video, featured order.
- **GitHub graph:** fetched by Next.js with a GitHub token and cached for a day.

## 9. Technical

- **Tailwind CSS v4 instead of SCSS modules.** A redesign rewrites almost every style anyway. Tailwind v4 is built on CSS variables, which makes the bento grid and the light/dark tokens easier.
- **Accessibility:** good contrast in both themes, visible focus outlines, a "skip to content" link, and a keyboard-friendly command palette.
- **Quality checks:**
  - Playwright screenshot tests in both themes
  - a Lighthouse CI budget that blocks a change if the score drops below 90
  - Vercel Analytics to count clicks on "Hire me" and "Resume"

## 10. Phases

| Phase | Work | Effort |
|---|---|---|
| 0 | Deploy the current site and API first (choose the API host; see Phase 3 of MIGRATION_PLAN.md), so the new site replaces Render now. The redesign then ships as an update. | 1 day |
| A. Foundation | Colour tokens, light/dark, fonts, layout, navbar, command palette | 2–3 days |
| B. Bento home | Tiles, live data, the Client/Recruiter switch, scroll animations | 3–4 days |
| C. Work | New project fields, case-study page, tile-to-page transition, project list | 3 days, plus writing |
| D. 3D tile | Stack orbit, lazy loading, fallbacks | 2 days |
| E. New pages | Services, About/Uses/Now, Blog with RSS, Lab, including admin screens | 5–7 days |
| F. Polish | Accessibility, Lighthouse, tests, analytics | 2 days |

About 3–4 weeks of focused work.

### Progress

**Phase A ✅ done** (branch `redesign`, 2026-12-16)

- Tailwind CSS v4 (`postcss.config.mjs`, `src/app/globals.css`) with the colour tokens above as CSS variables, plus utilities like `bg-surface`, `text-muted`, `text-accent`.
- Light/dark: `data-theme` on `<html>`, set by an inline `<head>` script before first paint (`src/lib/theme-script.ts`). Store and hooks in `src/lib/theme.ts`: "system" by default, follows OS changes, syncs across tabs.
- The light-theme status green `#10B981` is only 2.5:1 on white, so it's used for the dot only. Status *text* uses `--status-text` (`#047857`, 5.5:1).
- Geist Sans and Geist Mono via `next/font`. DM Sans, Tangerine, the script logo and gradient text are gone.
- New navbar (`src/components/Navbar.tsx`): wordmark, links, search button, theme toggle, resume button, accessible mobile menu.
- Command palette (`src/components/CommandPalette.tsx`): Ctrl/Cmd+K, native `<dialog>`, combobox/listbox ARIA. Pages, projects, copy/send email, resume, theme, social links.
- Toasts (`src/lib/toast.ts`, `src/components/Toaster.tsx`), "skip to content" link, global reduce-motion rule, noise texture, restyled 404.
- **Temporary bridge:** the old home sections still use `globals.scss` and SCSS modules. Their variables now point at the new tokens so they follow the theme. In dark mode the hero's light background image is turned off. Phase B deletes all of this.
- Nav links still point at home-page anchors (`NAV_LINKS` in `src/lib/site.ts`). Switch them to real routes as the pages ship.
- Checked: `tsc`, ESLint, `next build` (all pages still static), and a Playwright smoke run in both themes (theme without flash, palette keyboard use, toast + clipboard, skip link, mobile menu, no console errors).

**Phase B ✅ done** (branch `redesign` in both repos, 2026-12-16)

- **API** (`leoNaiyem_portfolio_api`, branch `redesign`): new settings columns `tagline`, `phone`, `timezone` (default `Asia/Dhaka`), `availability_status` (`available` / `limited` / `unavailable`), `availability_message`, `now_text`, `now_updated_at` (set automatically when the Now text changes), `cal_url`. A "Live tiles" section in the Filament settings page. `/api/v1/settings` returns them as `tagline`, `phone`, `timezone`, `availability{status,message}`, `now{text,updated_at}`, `cal_url`. Three new tests; the suite passes (37 tests).
- **Bento home** (`src/app/page.tsx`, `src/components/bento/`): 10 tiles. Intro, status, Dhaka time, stack, featured project, testimonials, Now, contact, GitHub, latest role. "Latest note" waits for the blog (Phase E), so a "Latest role" tile stands in.
- **Client / Recruiter switch:** `<html data-audience>`, set before first paint by a head script (`src/lib/head-scripts.ts`). Supports `?for=recruiter` links. CSS reorders tiles (`order` from per-tile variables, `grid-auto-flow: dense`) and swaps the intro buttons (`client:` / `recruiter:` Tailwind variants). Nothing re-renders on switch. Also in the command palette.
- **Live tiles:** the clock is painted by an inline script before hydration, then ticks. The GitHub graph comes from GitHub's GraphQL API with `GITHUB_TOKEN` (no scopes needed), cached a day under tag `github`. Without a token it shows a profile link.
- **Stack tile** is the static orbit; Phase D upgrades it to 3D and keeps this as the fallback.
- **Motion:** CSS scroll-driven reveals (`.reveal`, off for reduced motion), a cursor spotlight on tile borders, count-up on the GitHub total, and an instant project filter with a 200ms `motion` layout animation.
- **Sections below the grid**, all Tailwind: Work (filter), What I do, Worked with, Experience timeline (descriptions now visible, no tooltips), Contact (visible form labels). They move to their own pages in Phases C and E.
- **Legacy removed:** `globals.scss`, every SCSS module, the old sections, `sass`, `react-tooltip`, unused images. The project page uses Tailwind (Phase C builds the case-study layout). The OG image uses the indigo palette.
- Checked: `tsc`, ESLint, `next build` (static), and a Playwright run (29 checks) covering both audiences and both themes, phone tile order, no overflow, reduced motion, the clock before hydration, carousel, filter, copy-to-toast, and no console errors.
- **Still open (B):** set `GITHUB_TOKEN` in Vercel for the graph. Fill in the new settings in the admin panel. Mark a featured project. Rename tags (`REACT JS` → `React`) and delete the `ALL` tag; the site already hides it.

**Phase C ✅ done** (branch `redesign` in both repos, 2026-12-16)

- **API:** project columns `role`, `client`, `year`, `problem`, `approach` (Markdown), `results` (JSON `[{value, label}]`, up to 4), `gallery` (JSON `[{image, caption}]`), `video` (MP4/WebM path). A "Case study" section in the Filament project form, with a video upload under Publishing; `body` is now labelled "More details". `GET /projects` adds `role`, `client`, `year` and `video`; `GET /projects/{slug}` also returns `problem`, `approach`, `results` and `gallery` (empty entries dropped). Two new tests; 39 pass.
- **Which projects are case studies:** the first 3 with **Featured** on, in sort order (`splitProjects` in `src/lib/projects.ts`). Until any are featured, the first 3 projects stand in.
- **`/projects`:** the case studies as large alternating cards, then "More projects" as a compact list (year, name, stack, links) with a tag filter that offers only the tags used in the list.
- **Case-study page** (`/projects/[slug]`): eyebrow (year · client), title, summary, hero image or video loop, then numbered sections that appear only when filled: The problem → Approach → Highlights (gallery) → Results (figures) → More details (`body`). A side card (sticky on desktop, first on phones) shows role, client, year, stack and links. Previous/next project at the bottom. Projects with no case-study content show `body` as "Overview".
- **Video loops** (`LoopVideo`): muted, download nothing until near view, play only while on screen, never for reduced motion (the poster stays).
- **Transitions:** React `<ViewTransition>`. A project's media (home featured tile, `/projects` cards) morphs into the case-study hero (`share="morph"`, 300ms). Links tagged `nav-forward` / `nav-back` slide the page (250ms); everything else crossfades. The navbar stays pinned. Off for reduced motion. Only one element per page may carry a project's transition name, so the home Work cards don't morph (the featured tile does).
- **Home:** the Work section shows the 3 case studies (compact) with a link to all projects; the featured tile is the first case study and plays its video loop if it has one. Navbar "Work" now goes to `/projects`; `/projects` is in the sitemap.
- Next 16 keeps the previous page in the DOM (hidden with React `<Activity>`) for instant back navigation. Tests must count only visible elements.
- Checked: API tests, `tsc`, ESLint, `next build` (all static), and a Playwright run against a **copy** of the dev database with sample case-study content: card → case study and tile → case study morphs (named media on both sides, `nav-forward` / `nav-back` types, finished without errors), section order, side card, gallery, results, prev/next, 404s, phone layout, reduced motion.
- **Still open (C):** write the three case studies (problem, approach, results), upload 1600×900 screenshots and 10-second loops, and turn on **Featured** for those three.

**Phase D ✅ done** (branch `redesign`, frontend only, 2026-12-17)

- **3D stack orbit** (`src/components/bento/StackScene.tsx`): React Three Fiber and three.js, with no drei and no model file. A glass core, a wireframe shell, a tilted orbit ring and up to 8 skill icons as camera-facing chips. Drag to spin, with about a second of inertia after you let go. Horizontal drags spin it, and vertical swipes still scroll the page on touch screens.
- **Lazy loading** (`src/components/bento/StackOrbit.tsx`): the Phase B static orbit renders first. The 3D code (~240 kB gzipped) downloads only once the tile is on screen and the page has loaded and gone idle. It then fades in over the static version.
- **Fallbacks:** the static orbit stays for "reduce motion" (also if it's turned on later), data saver, under 4 GB of reported memory, and no WebGL.
- **Low cost:** at most 1.5× device pixels, frames render only on demand (while dragging and during the spin-down), and nothing renders while the tile is off screen. Colours come from the CSS tokens and follow the theme.
- **Icons:** WebGL needs same-origin pixels. PNG/JPG icons go through `/_next/image`. SVG icons go through `src/app/api/icon/route.ts`, because the optimizer refuses SVG. The route only fetches `.svg` files from `API_URL` / `MEDIA_URL`, caps them at 200 kB and serves them with a sandbox CSP.
- **Fixes after the first cut:** chips no longer clip at the canvas edge, and the ring no longer draws over the chips (`depthWrite={false}`). SVG skill icons used to be missing from the 3D orbit and now show. `package-lock.json` was out of sync with `package.json` (`npm ci` failed); it has been regenerated.
- Checked: `tsc`, ESLint, and a Playwright run against a mock API with one SVG and one PNG icon: both chips render in the 3D orbit, "Drag to spin" appears, and the icon route refuses other hosts and non-SVG files.
- **Still open (D):** none in the frontend. The API's `redesign` branch (Phases B and C) still has to be pushed to GitHub from the machine that has it.

**Phase E 🟡 frontend done, API to do** (frontend branch `redesign`, 2026-12-17)

The API's `redesign` branch wasn't on GitHub, so the frontend was built first against the contract below. Until the API serves an endpoint it answers 404, and the site treats that as "no entries yet" (`getOptional` in `src/lib/api.ts`): the build passes and each page shows an empty state.

- **New pages**, all static:
  - `/services`: offers ("what you get" bullets, optional "Starting from" price), the 4-step process (`PROCESS_STEPS` in `src/lib/site.ts`), FAQ as `<details>`, and a "Book a 20-minute call" button when the Cal.com link is set (otherwise "Email me"). Until services exist in the admin panel it shows the plan's three offers (`FALLBACK_SERVICES`), without prices.
  - `/about`: bio (paragraphs from the settings bio), photo (settings avatar, else `profile.webp`), experience and skills, "What I do", brands. It reuses the home sections, which now take an `eyebrow` prop.
  - `/uses`: items grouped by category, in admin order.
  - `/now`: the existing settings "Now" text, rendered as Markdown, with its updated date.
  - `/blog` and `/blog/[slug]`: dated list with reading time. Posts render Markdown with server-side code highlighting (`rehype-highlight`; colours in `globals.css`, both themes, no client JS). Each post has its own social image (`opengraph-image.tsx`), JSON-LD `BlogPosting`, an "Updated" date, and returns a real 404 for unknown slugs.
  - `/rss.xml`: RSS 2.0 with title, link, date, excerpt and tags. Linked from `<head>` (`alternates.types`), the blog page and the footer.
  - `/lab`: cards with an optional sandboxed, lazy iframe demo, or an image and link.
- **Home:** a "Latest note" tile replaces "Latest role" once a post exists.
- **Navigation:** navbar is now Work, Services, About, Blog, Contact. Lab, Uses and Now are in the command palette and the new footer links. The sitemap lists every page and post.
- **Checked:** `tsc`, ESLint, and `next build` twice against a mock API: once with the Phase E endpoints missing (every page renders its empty state or fallback) and once with sample data. Then a Playwright run (56 checks): every new page in both themes on desktop and phone (one h1, no overflow, no console errors), API offers replace the fallback, price, Cal.com button, FAQ Markdown, Uses grouping, post order and reading time, `ALL` tag hidden, highlighting and colours, the Markdown h1 shifted to h2, the per-post og:image, JSON-LD, the sandboxed Lab iframe, the "Latest note" tile, the palette reaching `/uses`, and a 404 for an unknown post.
- **Content caches:** these responses are cached like the others (`cacheLife("max")`). When the API ships an endpoint, a deploy or the revalidate call below refreshes it.

**API contract for Phase E** (to build on the API's `redesign` branch). All responses are `{ "data": … }`, published entries only, in sort order unless noted. The exact shapes are in `src/types/api.ts`.

| Endpoint | Table | Fields |
|---|---|---|
| `GET /api/v1/services` | `services` | `id`, `title`, `summary`, `features` (string array), `price` (display text such as "From $800", or null) |
| `GET /api/v1/faqs` | `faqs` | `id`, `question`, `answer` (Markdown) |
| `GET /api/v1/uses` | `uses_items` | `id`, `category`, `name`, `description`, `url` |
| `GET /api/v1/posts` | `posts` | newest first: `id`, `title`, `slug`, `excerpt`, `reading_minutes` (from the body, ~220 wpm, at least 1), `cover`, `tags`, `published_at`, `updated_at` (no `body`) |
| `GET /api/v1/posts/{slug}` | `posts` | the same plus `body` (Markdown); 404 if missing or unpublished |
| `GET /api/v1/lab` | `lab_items` | newest first: `id`, `title`, `description`, `demo_url`, `embed` (bool), `code_url`, `image`, `tags`, `published_at` |

- Each table gets a Filament resource with sort order and a published toggle (posts: a `published_at` date, so posts can be scheduled).
- Saving any of them must call the frontend's `/api/revalidate` with the table name as the tag (`services`, `faqs`, `uses_items`, `posts`, `lab_items`), the same way projects do now.
- Posts and lab items reuse the existing `tags` table.

- **Still open (E):** build the API side above. Write the services and prices, the Uses list, and the first posts. The navbar has no "Lab" link yet; add one once there are a few entries.

**Phase F ✅ done** (frontend branch `redesign`, 2026-12-17)

- **Test setup:** `tests/mock-api.mjs` is a dependency-free stand-in for the Laravel API with sample settings, projects (one with a full case study), skills (an SVG and a PNG icon), posts, services, FAQ, uses and lab items. `MOCK_EMPTY=1` turns the Phase E endpoints off. `playwright.config.ts` starts it plus a production build, on desktop (1280×900) and phone (Pixel 7), with reduced motion so reveals, the 3D orbit and the carousel hold still.
- **Accessibility:** axe (WCAG 2.1 A/AA plus best practices) on all 11 pages × both themes × desktop and phone: no violations. The one issue found, the search button's label not matching its visible text, is fixed: its name now comes from the visible "Search" (screen-reader-only on phones), and the shortcut is in `aria-keyshortcuts`. Keyboard tests cover the skip link and visible focus outlines.
- **Screenshots:** full-page screenshots of every page in both themes on desktop and phone (44, about 11 MB, CSS-pixel scale). The local clock is masked. Recorded on Linux; see the README for re-recording.
- **Smoke tests:** one h1, no horizontal scroll and no console errors on every page; 404 status; RSS items; post highlighting and social image; FAQ and the Cal.com link; Ctrl+K navigation; the Latest note tile; the SVG icon route and its refusal of other hosts; analytics events.
- **Lighthouse budget** (`lighthouserc.json`, mobile, median of 3 runs on 8 pages): performance, best practices and SEO at least 90, accessibility at least 95; LCP over 2.5s is a warning. Measured here: performance 93–99 (home is lowest at 93–94), best practices and SEO 100, accessibility 96–100. The 96s come from below-the-fold elements caught mid fade-in by the scroll reveal, which axe with reduced motion doesn't flag.
- **Speed fix:** the About portrait is capped at 20rem on phones (it was the slowest paint at full width): About went from 89–96 to 96–99.
- **Analytics:** `@vercel/analytics` (`src/components/Analytics.tsx`). Page views, plus click events from any element with `data-track`: "Hire me" (intro "Book a call", contact and services booking, services email) and "Resume" (navbar, recruiter intro), each with where it was clicked and the client/recruiter view. Loads only on Vercel builds (`VERCEL=1`, or `ANALYTICS=1` to force it), since the script 404s elsewhere and cost a best-practices point.
- **Now tile:** the Now text is Markdown (rendered on `/now`), so the home tile shows its first paragraph as plain text (`markdownPreview`) with a "More" link, instead of raw `*` and `-`.
- **CI** (`ci/github-actions.yml`, to be moved to `.github/workflows/ci.yml`): lint and types, Playwright, and Lighthouse on pushes to `main`/`redesign` and on pull requests. Run it by hand with "update snapshots" to re-record screenshots on GitHub's machines. New scripts: `typecheck`, `test:e2e`, `test:e2e:update`, `mock-api`.
- **Still open (F):** move `ci/github-actions.yml` to `.github/workflows/ci.yml` from your machine (the session's GitHub token can't write workflow files), then turn on Web Analytics in the Vercel project. Custom click events need the Pro plan; on Hobby only page views are counted. If the first CI run's screenshots differ slightly from these Linux ones (font rendering), re-record them from CI as above.

**Extras after F ✅ frontend done, API to do** (frontend branch `redesign`, 2026-12-17)

- **Search:** Ctrl+K also finds blog posts (to `/blog/{slug}`) and lab experiments (to `/lab#lab-{id}`, where each card now has an anchor). "Resume" joins the palette's pages.
- **`/resume`:** an HTML resume built from the admin data, so it can't go stale like a PDF: name, title, city (from the timezone), email, phone, site, GitHub/LinkedIn, summary (tagline plus the first bio paragraph), experience, selected projects (the case studies), skills and other projects. JSON-LD `ProfilePage`. "Print / save as PDF" uses print styles in `globals.css` (light palette even in dark mode, no navbar, footer or texture, A4 margins, sections kept together), with a "Latest version: …/resume" line at the bottom. "Download PDF" shows when a PDF is uploaded in settings. The navbar, phone menu and recruiter intro "Resume" buttons now open this page; the palette keeps "Download resume (PDF)".
- **Contact form brief:** "What's this about?" picks a project or a job, defaulting to the visitor's client or recruiter view. Projects add optional project type, budget and timeline (selects); jobs add company, role and job link. They're sent as their own keys (`kind`, `project_type`, `budget`, `timeline`, `company`, `role`, `job_url`) and, until the API stores them, also appended to the message after a `---` line, so they reach you today.
- **Testimonials where people decide:** `/services` shows up to 3 quotes, project-linked ones first. A case study shows the quotes whose `project_id` matches, as a numbered "What the client said" section.
- **Related content:** "Similar projects" (up to 3 sharing tags) above previous/next on case studies, and "More notes" (2 posts: shared tags first, then newest) under each post. Ranking is in `src/lib/related.ts`.
- **Checked:** `tsc`, ESLint and the full Playwright suite (147 passed, 5 desktop-only tests skipped on phone), with `/resume` added to the accessibility and screenshot runs. New tests cover search for posts and lab items, the resume's sections, print styles and its buttons, the contact form for recruiters and clients (payload and appended brief), case-study quotes and similar projects, Services quote order, and the "More notes" order. A dark-mode print to PDF came out clean and light, with selectable text.

**API contract for the extras** (with Phase E, on the API's `redesign` branch):

- **`POST /api/v1/contact`** also accepts, all optional: `kind` (`project` or `job`); for projects `project_type`, `budget` and `timeline` (strings; the frontend's choices are in `ContactForm.tsx`); for jobs `company`, `role` and `job_url` (URL). Store them on the message, and show them in the Filament inbox with a filter by `kind`. Once stored, the frontend can stop appending them to the message text.
- **Email notification** to the site owner for each new message, with the brief fields, and a reply-to set to the sender.
- **Automatic reply** to the sender ("Thanks, I'll reply within a day"), with a short summary of what they sent. Queue both emails so the request stays fast.
- **Testimonials:** a nullable `project_id` (foreign key to projects, null on delete), chosen in the Filament testimonial form and returned as `project_id` by `GET /testimonials`.

## Content needed from you

- [ ] A one-line pitch and a short bio
- [ ] The 3 projects that become full case studies, plus their screenshots or videos
- [ ] Your services, and whether to show prices
- [ ] A good photo
- [ ] Whether to use a Cal.com link

## Sources

- Web Design Trends 2026, DEV Community
- Bento Grid CSS tutorial 2026, DEV Community
- Web Design Trends 2026, Bubble
- Portfolio design trends, Colorlib
- Firefox 159 scroll animations, InfoQ
- `animation-timeline: scroll()`, Can I use
- Scroll-driven animations guide, WebKit
- Building efficient Three.js scenes, Codrops
- react-three-next starter, pmndrs
- Three.js page speed discussion
- Freelance case studies that win projects, 9am.works
- Freelance portfolio guide, Webflow
- Cooked-folio live-data portfolio, DEV Community
- Next.js 16 view transitions guide (`node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`)
