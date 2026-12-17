import type { Metadata } from "next";

import EmptyState from "@/components/content/EmptyState";
import Prose from "@/components/content/Prose";
import PageHeader, { PAGE_MAIN } from "@/components/PageHeader";
import PageTransition from "@/components/PageTransition";
import { getSettings } from "@/lib/api";

export const metadata: Metadata = {
  title: "Now",
  description: "What I'm working on, learning and reading at the moment.",
  alternates: { canonical: "/now" },
};

export default async function NowPage() {
  const settings = await getSettings();
  const { text, updated_at: updatedAt } = settings.now;

  return (
    <PageTransition>
      <main id="main" className={PAGE_MAIN}>
        <PageHeader eyebrow="Now" title="What I'm doing now">
          <p>
            A{" "}
            <a href="https://nownownow.com/about" target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">
              now page
            </a>
            : what has my attention this month.
          </p>
        </PageHeader>

        {text ? (
          <article className="mt-12 max-w-3xl">
            {updatedAt && (
              <p className="font-mono text-sm text-muted">
                Updated{" "}
                <time dateTime={updatedAt}>
                  {new Date(updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
                </time>
              </p>
            )}
            <Prose className="mt-4 text-lg">{text}</Prose>
          </article>
        ) : (
          <EmptyState>Nothing here yet. Check back soon.</EmptyState>
        )}
      </main>
    </PageTransition>
  );
}
