import { systems } from "@/content/profile";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { cn } from "@/lib/utils";
import { SectionHead, Tags, card, section } from "./ui";

export function Systems() {
  return (
    <section id="work" aria-labelledby="work-title" className={section}>
      <SectionHead id="work-title" title="Selected work">
        Production voice AI, a multi-tenant learning platform, an analytics product and a
        machine-learning side project.
      </SectionHead>

      <div className="grid grid-cols-1 gap-5 min-[1000px]:grid-cols-2">
        {systems.map((s, i) => {
          const wide = i === 0 || i === 3;
          return (
            <article
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className={cn(
                card,
                "reveal flex flex-col gap-8",
                wide &&
                  "min-[1000px]:col-span-2 min-[1000px]:grid min-[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] min-[1000px]:items-center min-[1000px]:gap-12",
              )}
            >
              <div>
                <p className="mb-2 text-sm text-muted-foreground">{s.context}</p>
                <h3 id={`${s.id}-title`} className="display-mid text-2xl leading-snug font-semibold">
                  {s.name}
                </h3>
                <p className="mt-2 text-soft">{s.summary}</p>

                <dl className="my-6 flex flex-wrap gap-x-8 gap-y-4 border-y border-border py-4">
                  {s.metrics.map((m) => (
                    <div key={m.label}>
                      <dt className="sr-only">{m.label}</dt>
                      <dd className="display-tight text-2xl leading-tight font-semibold">{m.value}</dd>
                      <dd className="text-sm text-muted-foreground">{m.label}</dd>
                    </div>
                  ))}
                </dl>

                <Tags items={s.tags} />

                <details className="more group mt-5">
                  <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-2 text-sm font-medium text-foreground">
                    How it works
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      className="size-3.5 transition-transform duration-300 group-open:rotate-180"
                    >
                      <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    </svg>
                  </summary>
                  <div className="pt-2">
                    {s.body.map((p, j) => (
                      <p key={j} className="mb-3 text-[0.9375rem] text-soft">
                        {p}
                      </p>
                    ))}
                    <p className="text-[0.9375rem] text-muted-foreground">{s.flow.caption}</p>
                  </div>
                </details>

                {s.link ? (
                  <a
                    className="mt-3 inline-block text-sm font-medium text-brand underline underline-offset-4"
                    href={s.link.href}
                    rel="noopener"
                  >
                    {s.link.label}
                  </a>
                ) : null}
              </div>
              <FlowDiagram id={s.id} flow={s.flow} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
