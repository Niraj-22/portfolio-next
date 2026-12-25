import { systems } from "@/content/profile";
import { FlowDiagram } from "@/components/diagrams/FlowDiagram";
import { Figure } from "@/components/figures/Figure";
import { SectionHead } from "./ui";

export function Systems() {
  return (
    <section id="work" aria-labelledby="work-title" className="wrap pt-[clamp(5rem,9vw,7.5rem)]">
      <SectionHead id="work-title" title="Selected work">
        Production voice AI, a multi-tenant learning platform and an analytics product, plus three
        projects I built on my own that you can try live.
      </SectionHead>

      {systems.map((s, i) => (
        <article
          key={s.id}
          id={s.id}
          aria-labelledby={`${s.id}-title`}
          className="border-t border-border py-10 md:py-14"
        >
          <div className="reveal grid items-center gap-x-16 gap-y-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            <div>
              <h3
                id={`${s.id}-title`}
                className="display-mid text-[clamp(1.6rem,2.8vw,2.1rem)] leading-tight font-semibold"
              >
                {s.name}
              </h3>
              <p className="mt-2 text-muted-foreground">{s.context}</p>
              <p className="mt-5 max-w-[46ch] text-lg text-soft">{s.summary}</p>

              <dl className="mt-8 grid grid-cols-3 gap-x-4 sm:flex sm:gap-x-10">
                {s.metrics.map((m) => (
                  <div key={m.label} className="flex flex-col-reverse justify-end">
                    <dt className="text-sm text-muted-foreground">{m.label}</dt>
                    <dd className="display-tight text-3xl leading-tight font-semibold tabular-nums">{m.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-8 text-sm text-muted-foreground">{s.stack}</p>
              {s.links ? (
                <div className="flex flex-wrap gap-x-6">
                  {s.links.map((l) => (
                    <a
                      key={l.href}
                      className="inline-flex min-h-11 items-center text-sm font-medium text-brand underline underline-offset-4"
                      href={l.href}
                      rel="noopener"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              ) : null}
            </div>

            <Figure
              name={s.figure.name}
              label={s.figure.label}
              className="max-w-[28rem] max-md:order-first max-md:mx-auto max-md:max-w-[19rem] md:justify-self-end"
            />
          </div>

          {/* The first project opens by default, so the diagrams are easy to find. */}
          <details className="more group mt-4" open={i === 0}>
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium text-foreground">
              How it works
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                className="size-3.5 transition-transform duration-300 group-open:rotate-180 motion-reduce:transition-none"
              >
                <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </summary>
            <div className="grid gap-x-16 gap-y-8 pt-5 pb-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <FlowDiagram id={s.id} flow={s.flow} />
              <div className="max-w-[60ch] space-y-3 text-base text-soft">
                {s.body.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </div>
          </details>
        </article>
      ))}
    </section>
  );
}
