import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page doesn’t exist. Head back to Niraj Chordia’s portfolio.",
};

const button = "inline-flex h-11 items-center rounded-md px-5 text-[0.9375rem] font-medium transition-colors";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-border/70">
        <div className="wrap flex h-16 items-center justify-between">
          <Link href="/" className="text-[0.95rem] font-semibold tracking-tight text-foreground">
            {profile.name}
          </Link>
          <ThemeToggle className="grid size-9 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" />
        </div>
      </header>

      <main id="main" className="wrap flex w-full flex-1 flex-col justify-center py-20">
        <p className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
          Error 404
        </p>
        <h1 className="display-tight mt-4 max-w-[18ch] text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.02] font-semibold">
          This page doesn’t exist
        </h1>
        <p className="mt-5 max-w-[46ch] text-lg text-muted-foreground">
          The link may be broken, or the page may have moved. Everything I’ve built is on the home
          page.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className={`${button} bg-foreground text-background hover:opacity-90`}>
            Back to home
          </Link>
          <Link
            href="/#work"
            className={`${button} border border-border bg-card text-foreground hover:bg-muted`}
          >
            See selected work
          </Link>
        </div>
        <p className="mt-10 text-sm text-muted-foreground">
          Looking for something specific? Email{" "}
          <a
            href={`mailto:${profile.email}`}
            className="font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
          >
            {profile.email}
          </a>
        </p>
      </main>

      <footer className="wrap w-full border-t border-border pt-6 pb-10 text-sm text-muted-foreground">
        © 2026 {profile.name}
      </footer>
    </div>
  );
}
