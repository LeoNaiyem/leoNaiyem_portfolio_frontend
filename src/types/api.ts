// Shapes returned by the Laravel API (`/api/v1`). See the API repo's README.

export type SocialPlatform =
  | "github"
  | "linkedin"
  | "twitter"
  | "facebook"
  | "instagram"
  | "youtube"
  | "website";

export interface Social {
  platform: SocialPlatform;
  url: string;
}

export type AvailabilityStatus = "available" | "limited" | "unavailable";

export interface Settings {
  name: string | null;
  title: string | null;
  /** The hero one-liner. */
  tagline: string | null;
  bio: string | null;
  email: string | null;
  phone: string | null;
  /** IANA time zone, e.g. "Asia/Dhaka". */
  timezone: string;
  availability: {
    status: AvailabilityStatus;
    message: string | null;
  };
  now: {
    text: string | null;
    /** ISO 8601; set by the API whenever the text changes. */
    updated_at: string | null;
  };
  /** Booking link for "Book a call", e.g. a Cal.com event. */
  cal_url: string | null;
  avatar: string | null;
  resume: string | null;
  socials: Social[];
  seo: {
    title: string | null;
    description: string | null;
  };
}

export interface About {
  id: number;
  title: string;
  description: string | null;
  image: string | null;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  role: string | null;
  client: string | null;
  year: number | null;
  /** Case-study sections; only present on `GET /projects/{slug}`. */
  problem?: string | null;
  /** Markdown. */
  approach?: string | null;
  results?: ProjectResult[];
  gallery?: GalleryImage[];
  /** Markdown; only present on `GET /projects/{slug}`. */
  body?: string | null;
  image: string | null;
  /** Short muted loop (MP4/WebM); `image` is its poster. */
  video: string | null;
  project_url: string | null;
  code_url: string | null;
  is_featured: boolean;
  tags: Tag[];
  published_at: string | null;
  updated_at: string | null;
}

export interface ProjectResult {
  /** Short figure, e.g. "3×" or "40%". */
  value: string;
  label: string;
}

export interface GalleryImage {
  image: string;
  caption: string | null;
}

export interface Skill {
  id: number;
  name: string;
  icon: string | null;
  bg_color: string | null;
}

export interface Experience {
  id: number;
  role: string;
  company: string | null;
  description: string | null;
}

export interface ExperienceGroup {
  year: string;
  items: Experience[];
}

export interface Testimonial {
  id: number;
  name: string;
  company: string | null;
  feedback: string;
  image: string | null;
  /**
   * The project this client worked on, if any. Planned API field: until the API sends
   * it, case studies show no quote and /services shows the first testimonials.
   */
  project_id?: number | null;
}

export interface Brand {
  id: number;
  name: string;
  image: string | null;
  url: string | null;
}

/* ---------------------------------------------------------------- Phase E
 * New endpoints. Until the API ships them they answer 404, and the site treats that
 * as "no entries yet" (see `getOptional` in src/lib/api.ts).
 */

/** `GET /services`, in sort order. */
export interface Service {
  id: number;
  title: string;
  /** One or two sentences. */
  summary: string | null;
  /** "What you get": short bullet points. */
  features: string[];
  /** Display text, e.g. "From $800". Null hides the price. */
  price: string | null;
}

/** `GET /faqs`, in sort order. */
export interface Faq {
  id: number;
  question: string;
  /** Markdown. */
  answer: string;
}

/** `GET /uses`, in sort order. Grouped on the page by `category`. */
export interface UsesItem {
  id: number;
  /** e.g. "Editor & terminal", "Hardware". */
  category: string;
  name: string;
  description: string | null;
  url: string | null;
}

/** `GET /posts` (newest first, published only). The list leaves out `body`. */
export interface Post {
  id: number;
  title: string;
  slug: string;
  /** Short summary for lists, RSS and social previews. */
  excerpt: string | null;
  /** Markdown; only present on `GET /posts/{slug}`. */
  body?: string;
  /** Worked out by the API from the body (about 220 words a minute). */
  reading_minutes: number;
  cover: string | null;
  tags: Tag[];
  published_at: string;
  updated_at: string | null;
}

/** `GET /lab`, newest first. */
export interface LabItem {
  id: number;
  title: string;
  description: string | null;
  /** Live demo. Shown in an iframe when `embed` is true, else linked. */
  demo_url: string | null;
  embed: boolean;
  code_url: string | null;
  image: string | null;
  tags: Tag[];
  published_at: string | null;
}

/** Cache tags; each matches the table name Laravel sends to `/api/revalidate`. */
export const CACHE_TAGS = [
  "settings",
  "abouts",
  "projects",
  "tags",
  "skills",
  "experiences",
  "testimonials",
  "brands",
  "services",
  "faqs",
  "uses_items",
  "posts",
  "lab_items",
  /** Not a Laravel table: the GitHub contribution graph, refreshed daily. */
  "github",
] as const;

export type CacheTag = (typeof CACHE_TAGS)[number];
