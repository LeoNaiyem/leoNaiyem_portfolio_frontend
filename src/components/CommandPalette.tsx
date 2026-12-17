"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
  HiOutlineBeaker,
  HiOutlineBriefcase,
  HiOutlineCalendar,
  HiOutlineChatAlt2,
  HiOutlineCheck,
  HiOutlineClipboardCopy,
  HiOutlineCollection,
  HiOutlineDesktopComputer,
  HiOutlineDocumentText,
  HiOutlineDownload,
  HiOutlineHome,
  HiOutlineLightningBolt,
  HiOutlineMail,
  HiOutlinePencilAlt,
  HiOutlineMoon,
  HiOutlineSearch,
  HiOutlineSparkles,
  HiOutlineSun,
  HiOutlineUser,
  HiOutlineUserGroup,
} from "react-icons/hi";

import { SOCIAL_ICONS } from "@/lib/socials";
import { setAudience, type Audience } from "@/lib/audience";
import { NAV_LINKS, PAGE_LINKS } from "@/lib/site";
import { setTheme, useTheme, type ThemePreference } from "@/lib/theme";
import { copyToClipboard } from "@/lib/toast";
import type { Social } from "@/types/api";

const OPEN_EVENT = "command-palette:open";

/** Opens the palette from anywhere, e.g. the navbar's search button. */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

interface Command {
  id: string;
  group: string;
  label: string;
  /** Extra words that should match, e.g. "dark mode" for the theme commands. */
  keywords?: string;
  icon: IconType;
  /** Shown on the right, e.g. a check mark for the current theme. */
  trailing?: React.ReactNode;
  run: () => void;
}

interface CommandPaletteProps {
  email: string;
  resumeUrl: string;
  calUrl: string | null;
  projects: { title: string; slug: string }[];
  posts: { title: string; slug: string }[];
  labItems: { id: number; title: string }[];
  socials: Social[];
}

const NAV_ICONS: Record<string, IconType> = {
  Work: HiOutlineBriefcase,
  Services: HiOutlineSparkles,
  About: HiOutlineUser,
  Blog: HiOutlinePencilAlt,
  Contact: HiOutlineChatAlt2,
  Lab: HiOutlineBeaker,
  Uses: HiOutlineDesktopComputer,
  Now: HiOutlineLightningBolt,
  Resume: HiOutlineDocumentText,
};

const AUDIENCES: { value: Audience; label: string }[] = [
  { value: "client", label: "View home as a client" },
  { value: "recruiter", label: "View home as a recruiter" },
];

const THEMES: { value: ThemePreference; label: string; icon: IconType }[] = [
  { value: "light", label: "Light theme", icon: HiOutlineSun },
  { value: "dark", label: "Dark theme", icon: HiOutlineMoon },
  { value: "system", label: "System theme", icon: HiOutlineDesktopComputer },
];

export default function CommandPalette({ email, resumeUrl, calUrl, projects, posts, labItems, socials }: CommandPaletteProps) {
  const router = useRouter();
  const { preference } = useTheme();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();

  // Ctrl+K / Cmd+K toggles the palette anywhere on the site.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.ctrlKey || event.metaKey) && !event.altKey) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    function onOpen() {
      setOpen(true);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  // Keep the <dialog> in sync with state. showModal() traps focus and handles Esc;
  // closing returns focus to whatever opened it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href);

    return [
      { id: "nav-home", group: "Pages", label: "Home", icon: HiOutlineHome, run: go("/") },
      ...[...NAV_LINKS, ...PAGE_LINKS].map((link) => ({
        id: `nav-${link.href}`,
        group: "Pages",
        label: link.label,
        icon: NAV_ICONS[link.label] ?? HiOutlineCollection,
        run: go(link.href),
      })),
      ...projects.map((project) => ({
        id: `project-${project.slug}`,
        group: "Projects",
        label: project.title,
        keywords: "project case study work",
        icon: HiOutlineCollection,
        run: go(`/projects/${project.slug}`),
      })),
      ...posts.map((post) => ({
        id: `post-${post.slug}`,
        group: "Blog",
        label: post.title,
        keywords: "blog post note article",
        icon: HiOutlinePencilAlt,
        run: go(`/blog/${post.slug}`),
      })),
      ...labItems.map((item) => ({
        id: `lab-${item.id}`,
        group: "Lab",
        label: item.title,
        keywords: "lab experiment demo",
        icon: HiOutlineBeaker,
        run: go(`/lab#lab-${item.id}`),
      })),
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        keywords: `contact mail ${email}`,
        icon: HiOutlineClipboardCopy,
        run: () => void copyToClipboard(email, "Email copied"),
      },
      {
        id: "send-email",
        group: "Actions",
        label: "Send an email",
        keywords: "contact mail hire",
        icon: HiOutlineMail,
        run: () => {
          window.location.href = `mailto:${email}`;
        },
      },
      ...(calUrl
        ? [
            {
              id: "book-call",
              group: "Actions",
              label: "Book a call",
              keywords: "meeting calendar cal.com hire schedule",
              icon: HiOutlineCalendar,
              run: () => void window.open(calUrl, "_blank", "noopener,noreferrer"),
            },
          ]
        : []),
      {
        id: "resume",
        group: "Actions",
        label: "Download resume (PDF)",
        keywords: "cv pdf",
        icon: HiOutlineDownload,
        run: () => downloadFile(resumeUrl),
      },
      ...AUDIENCES.map((audience) => ({
        id: `audience-${audience.value}`,
        group: "Actions",
        label: audience.label,
        keywords: "view audience home order switch",
        icon: HiOutlineUserGroup,
        run: () => {
          setAudience(audience.value);
          router.push("/");
        },
      })),
      ...THEMES.map((theme) => ({
        id: `theme-${theme.value}`,
        group: "Theme",
        label: theme.label,
        keywords: "theme mode appearance colour color",
        icon: theme.icon,
        trailing: preference === theme.value ? <HiOutlineCheck aria-label="Current" className="size-4" /> : null,
        run: () => setTheme(theme.value),
      })),
      ...socials.map((social) => {
        const { icon, label } = SOCIAL_ICONS[social.platform] ?? SOCIAL_ICONS.website;
        return {
          id: `social-${social.url}`,
          group: "Links",
          label,
          keywords: "social profile",
          icon,
          run: () => void window.open(social.url, "_blank", "noopener,noreferrer"),
        };
      }),
    ];
  }, [router, projects, posts, labItems, email, resumeUrl, calUrl, preference, socials]);

  const results = useMemo(() => filterCommands(commands, query), [commands, query]);
  const activeIndex = Math.min(active, Math.max(results.length - 1, 0));
  const optionId = (index: number) => `${listId}-option-${index}`;

  // Keep the highlighted option visible while moving with the arrow keys.
  useEffect(() => {
    if (open) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" });
    // optionId only depends on listId, which never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, open]);

  function close() {
    setOpen(false);
  }

  function onClosed() {
    setOpen(false);
    setQuery("");
    setActive(0);
  }

  function run(command: Command | undefined) {
    if (!command) return;
    close();
    command.run();
  }

  function onInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const last = results.length - 1;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive(activeIndex >= last ? 0 : activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive(activeIndex <= 0 ? last : activeIndex - 1);
        break;
      case "Home":
        if (event.ctrlKey) {
          event.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (event.ctrlKey) {
          event.preventDefault();
          setActive(last);
        }
        break;
      case "Enter":
        event.preventDefault();
        run(results[activeIndex]);
        break;
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command palette"
      onClose={onClosed}
      // A click on the backdrop lands on the <dialog> itself; clicks inside land on children.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="mx-auto mt-[12vh] mb-auto w-[min(640px,calc(100%-2rem))] overflow-hidden rounded-2xl border border-border bg-surface p-0 text-fg shadow-2xl shadow-black/20 transition-[opacity,translate] duration-150 backdrop:bg-black/40 backdrop:backdrop-blur-sm starting:-translate-y-2 starting:opacity-0"
    >
      {open && (
        <div>
          <div className="flex items-center gap-3 border-b border-border px-4">
            <HiOutlineSearch aria-hidden className="size-5 shrink-0 text-muted" />
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={results.length > 0 ? optionId(activeIndex) : undefined}
              aria-label="Search pages, projects and actions"
              placeholder="Search pages, projects, actions…"
              spellCheck={false}
              autoComplete="off"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onInputKeyDown}
              className="h-14 w-full bg-transparent text-base text-fg outline-none placeholder:text-muted"
            />
            <kbd className="hidden rounded-md border border-border px-1.5 py-0.5 font-mono text-xs text-muted sm:block">
              Esc
            </kbd>
          </div>

          <div id={listId} role="listbox" aria-label="Results" className="max-h-[min(420px,60vh)] overflow-y-auto p-2">
            {results.length === 0 ? (
              <p className="px-3 py-8 text-center text-sm text-muted">No results for “{query}”</p>
            ) : (
              groupResults(results).map((group) => (
                <div key={group.name} role="group" aria-labelledby={`${listId}-${group.name}`}>
                  <div
                    id={`${listId}-${group.name}`}
                    className="px-3 pt-3 pb-1 font-mono text-[11px] tracking-wider text-muted uppercase"
                  >
                    {group.name}
                  </div>
                  {group.items.map(({ command, index }) => {
                    const selected = index === activeIndex;
                    const Icon = command.icon;

                    return (
                      <div
                        key={command.id}
                        id={optionId(index)}
                        role="option"
                        aria-selected={selected}
                        onClick={() => run(command)}
                        onMouseMove={() => {
                          if (!selected) setActive(index);
                        }}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                          selected ? "bg-accent/12 text-fg" : "text-fg/90"
                        }`}
                      >
                        <Icon
                          aria-hidden
                          className={`size-[18px] shrink-0 ${selected ? "text-accent" : "text-muted"}`}
                        />
                        <span className="flex-1 truncate">{command.label}</span>
                        {command.trailing && <span className="text-accent">{command.trailing}</span>}
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          <div className="hidden items-center gap-4 border-t border-border px-4 py-2.5 font-mono text-[11px] text-muted sm:flex">
            <span>↑↓ move</span>
            <span>↵ open</span>
            <span>esc close</span>
          </div>
        </div>
      )}
    </dialog>
  );
}

/** Every word of the query must appear in the label or keywords. Label-prefix matches rank first. */
function filterCommands(commands: Command[], query: string): Command[] {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return commands;

  const matches = commands.filter((command) => {
    const haystack = `${command.label} ${command.group} ${command.keywords ?? ""}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });

  const groupOrder = [...new Set(commands.map((command) => command.group))];
  const rank = (command: Command) => (command.label.toLowerCase().startsWith(words[0]) ? 0 : 1);

  // Groups keep their order; within a group, prefix matches come first. sort() is stable.
  return matches.sort(
    (a, b) => groupOrder.indexOf(a.group) - groupOrder.indexOf(b.group) || rank(a) - rank(b),
  );
}

/** Splits the flat result list into groups, keeping each command's flat index for aria ids. */
function groupResults(results: Command[]) {
  const groups: { name: string; items: { command: Command; index: number }[] }[] = [];

  results.forEach((command, index) => {
    const last = groups.at(-1);
    if (last?.name === command.group) last.items.push({ command, index });
    else groups.push({ name: command.group, items: [{ command, index }] });
  });

  return groups;
}

function downloadFile(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = "";
  link.target = "_blank";
  link.rel = "noopener";
  link.click();
}
