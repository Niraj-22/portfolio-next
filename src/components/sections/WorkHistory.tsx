import { roles } from "@/content/profile";
import { SectionHead } from "./ui";

export function WorkHistory() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="wrap pt-[clamp(4rem,7vw,6rem)] pb-[clamp(5rem,10vw,9rem)]"
    >
      <SectionHead id="experience-title" title="Experience">
        From intern to team lead in just over two years.
      </SectionHead>

      <ol className="space-y-14 md:space-y-20">
        {roles.map((r) => (
          <li key={r.company} className="reveal grid gap-x-16 gap-y-5 md:grid-cols-[17rem_minmax(0,1fr)]">
            <div>
              <h3 className="display-mid text-xl leading-snug font-semibold">{r.title}</h3>
              <p className="mt-1.5 text-soft">{r.company}</p>
              <p className="text-sm text-muted-foreground tabular-nums">
                <time dateTime={r.start}>{r.startLabel}</time> to{" "}
                {r.end ? <time dateTime={r.end}>{r.endLabel}</time> : r.endLabel}
              </p>
            </div>
            <div className="max-w-[68ch]">
              <ul className="list-disc space-y-2.5 pl-5 text-soft marker:text-muted-foreground">
                {r.points.map((p, j) => (
                  <li key={j}>{p}</li>
                ))}
              </ul>
              {r.stack ? <p className="mt-5 pl-5 text-sm text-muted-foreground">{r.stack}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
