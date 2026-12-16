import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto grid min-h-dvh max-w-6xl place-content-center px-6 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">Page not found</h1>
      <p className="mt-4 text-muted">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <p className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm">
        <Link
          href="/"
          className="rounded-full bg-accent px-5 py-2.5 font-medium text-accent-fg transition-[filter] duration-150 hover:brightness-110"
        >
          Back to the homepage
        </Link>
        <span className="text-muted">
          or press <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-xs">Ctrl K</kbd> to search
        </span>
      </p>
    </main>
  );
}
