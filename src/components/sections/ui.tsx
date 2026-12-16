import type { ReactNode } from "react";

export function SectionHead({ id, title, children }: { id: string; title: string; children?: ReactNode }) {
  return (
    <header className="reveal mb-12 max-w-[44rem] md:mb-16">
      <h2 id={id} className="display-tight text-[clamp(2rem,4.4vw,3.25rem)] leading-tight font-semibold">
        {title}
      </h2>
      {children ? <p className="mt-3 max-w-[56ch] text-lg text-muted-foreground">{children}</p> : null}
    </header>
  );
}
