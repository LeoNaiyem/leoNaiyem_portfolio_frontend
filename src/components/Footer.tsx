import { cacheLife } from "next/cache";

import { socialIcon } from "@/lib/socials";
import type { Social } from "@/types/api";

export default function Footer({ name, socials }: { name: string; socials: Social[] }) {
  return (
    <footer className="mt-10 border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-muted sm:flex-row sm:px-6">
        <Copyright name={name} />

        <p className="hidden font-mono text-xs sm:block">
          Press <kbd className="rounded border border-border px-1.5 py-0.5">Ctrl K</kbd> to search
        </p>

        {socials.length > 0 && (
          <ul className="flex items-center gap-1">
            {socials.map(({ platform, url }) => {
              const { icon: Icon, label } = socialIcon(platform);
              return (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={label}
                    className="grid size-9 place-items-center rounded-full transition-colors duration-150 hover:bg-border/60 hover:text-fg"
                  >
                    <Icon aria-hidden className="size-4" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </footer>
  );
}

// The year changes once a year, so the cached footer refreshes daily.
async function Copyright({ name }: { name: string }) {
  "use cache";
  cacheLife("days");

  return (
    <p>
      © {new Date().getFullYear()} {name}
    </p>
  );
}
