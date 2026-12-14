import { roles } from "@/content/profile";
import { cn } from "@/lib/utils";
import { SectionHead, Tags, card, section } from "./ui";

export function WorkHistory() {
  return (
    <section id="experience" aria-labelledby="experience-title" className={section}>
      <SectionHead id="experience-title" title="Experience">
        From intern to team lead in just over two years.
      </SectionHead>

      <div className="timeline-wrap relative">
        <span
          aria-hidden="true"
          className="timeline-line absolute top-2 bottom-2 left-[5px] w-px overflow-hidden bg-border"
        />
        <ol className="space-y-5 pl-8 md:pl-10">
          {roles.map((r, i) => (
            <li key={r.company} className="reveal relative">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-8 -left-8 size-[11px] rounded-full border-2 md:-left-10",
                  i === 0 ? "border-brand bg-brand" : "border-border bg-background",
                )}
              />
              <div className={card}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="display-mid text-xl leading-snug font-semibold">
                    {r.title} <span className="font-normal text-muted-foreground">at {r.company}</span>
                  </h3>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    <time dateTime={r.start}>{r.startLabel}</time> to{" "}
                    {r.end ? <time dateTime={r.end}>{r.endLabel}</time> : r.endLabel}
                  </p>
                </div>
                <ul className="my-4 list-disc space-y-1.5 pl-5 text-soft marker:text-muted-foreground">
                  {r.points.map((p, j) => (
                    <li key={j} className="max-w-[75ch]">
                      {p}
                    </li>
                  ))}
                </ul>
                {r.stack ? (
                  <Tags
                    items={r.stack
                      .replace(/\.$/, "")
                      .split(/, | and /)
                      .map((t) => t.replace(/^the /, ""))
                      .filter(Boolean)}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
