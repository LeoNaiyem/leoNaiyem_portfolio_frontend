import type { Metadata } from "next";
import { HiOutlineExternalLink } from "react-icons/hi";

import EmptyState from "@/components/content/EmptyState";
import PageHeader, { PAGE_MAIN } from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import { getUses } from "@/lib/api";
import type { UsesItem } from "@/types/api";

export const metadata: Metadata = {
  title: "Uses",
  description: "The editor, tools, apps and hardware I use every day.",
  alternates: { canonical: "/uses" },
};

export default async function UsesPage() {
  const items = await getUses();

  // Keeps the admin panel's order: categories appear in the order of their first item.
  const groups = new Map<string, UsesItem[]>();
  for (const item of items) {
    groups.set(item.category, [...(groups.get(item.category) ?? []), item]);
  }

  return (
    <PageTransition>
      <main id="main" className={PAGE_MAIN}>
        <PageHeader eyebrow="Uses" title="What I use">
          <p>The software and hardware behind my work. People ask, so here it is.</p>
        </PageHeader>

        {groups.size === 0 ? (
          <EmptyState>The list is on its way.</EmptyState>
        ) : (
          <div className="mt-12 grid gap-12 md:grid-cols-2">
            {[...groups].map(([category, entries]) => (
              <section key={category} aria-labelledby={`uses-${slug(category)}`}>
                <h2 id={`uses-${slug(category)}`} className="font-mono text-xs tracking-wider text-muted uppercase">
                  {category}
                </h2>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {entries.map((item) => (
                    <li key={item.id} className="py-3">
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium hover:text-accent"
                        >
                          {item.name}
                          <HiOutlineExternalLink aria-hidden className="size-3.5 text-muted" />
                        </a>
                      ) : (
                        <span className="font-medium">{item.name}</span>
                      )}
                      {item.description && <p className="mt-0.5 text-sm text-muted">{item.description}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </main>
    </PageTransition>
  );
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
