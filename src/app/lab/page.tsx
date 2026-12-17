import type { Metadata } from "next";
import Image from "next/image";
import { BsGithub } from "react-icons/bs";
import { HiOutlineExternalLink } from "react-icons/hi";

import EmptyState from "@/components/content/EmptyState";
import PageHeader, { PAGE_MAIN } from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import { getLabItems } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { visibleTags } from "@/lib/projects";
import type { LabItem } from "@/types/api";

export const metadata: Metadata = {
  title: "Lab",
  description: "Small experiments and demos: UI ideas, components and things I wanted to try.",
  alternates: { canonical: "/lab" },
};

export default async function LabPage() {
  const items = await getLabItems();

  return (
    <PageTransition>
      <main id="main" className={PAGE_MAIN}>
        <PageHeader eyebrow="Lab" title="Experiments">
          <p>Small things I built to try an idea. Most have a live demo you can play with.</p>
        </PageHeader>

        {items.length === 0 ? (
          <EmptyState>The first experiments are on the bench.</EmptyState>
        ) : (
          <ul className="mt-12 grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <LabCard key={item.id} item={item} />
            ))}
          </ul>
        )}
      </main>
    </PageTransition>
  );
}

function LabCard({ item }: { item: LabItem }) {
  const tags = visibleTags(item.tags);

  return (
    <li id={`lab-${item.id}`} className="reveal flex scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-border bg-surface">
      {item.embed && item.demo_url ? (
        // Sandboxed and lazy: a demo can't reach this page, and loads only near view.
        <iframe
          src={item.demo_url}
          title={`${item.title} demo`}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-pointer-lock"
          className="aspect-video w-full border-b border-border bg-bg"
        />
      ) : (
        item.image && (
          <Image
            src={item.image}
            alt=""
            width={1200}
            height={675}
            sizes="(min-width: 768px) 560px, 100vw"
            className="aspect-video w-full border-b border-border object-cover"
          />
        )
      )}

      <div className="flex flex-1 flex-col p-5">
        {item.published_at && (
          <time dateTime={item.published_at} className="font-mono text-xs text-muted">
            {formatDate(item.published_at)}
          </time>
        )}
        <h2 className="mt-1 text-lg font-semibold">{item.title}</h2>
        {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
        {tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag.id} className="rounded-md border border-border bg-bg px-2 py-0.5 font-mono text-xs text-muted">
                {tag.name}
              </li>
            ))}
          </ul>
        )}
        {(item.demo_url || item.code_url) && (
          <div className="mt-auto flex flex-wrap gap-4 pt-5 text-sm font-medium">
            {item.demo_url && (
              <a href={item.demo_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                <HiOutlineExternalLink aria-hidden className="size-4" /> {item.embed ? "Open full screen" : "Live demo"}
              </a>
            )}
            {item.code_url && (
              <a href={item.code_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-accent">
                <BsGithub aria-hidden className="size-4" /> Source
              </a>
            )}
          </div>
        )}
      </div>
    </li>
  );
}
