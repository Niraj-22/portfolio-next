import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const card =
  "rounded-xl border border-border bg-card p-6 shadow-[var(--card-shadow)] transition-colors hover:border-tint/20 md:p-8";

export const section = "pt-[clamp(5rem,9vw,7.5rem)]";

export function SectionHead({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <header className="reveal mb-10 max-w-[44rem] md:mb-12">
      <h2 id={id} className="display-tight text-[clamp(1.9rem,4vw,2.75rem)] leading-tight font-semibold">
        {title}
      </h2>
      {children ? <p className="mt-3 max-w-[56ch] text-lg text-muted-foreground">{children}</p> : null}
    </header>
  );
}

export function Tags({ items, label = "Stack", className }: { items: string[]; label?: string; className?: string }) {
  return (
    <ul aria-label={label} className={cn("flex flex-wrap gap-1.5", className)}>
      {items.map((t) => (
        <li
          key={t}
          className="rounded-md border border-border bg-muted px-2 py-0.5 text-[0.8125rem] font-medium text-soft"
        >
          {t}
        </li>
      ))}
    </ul>
  );
}
