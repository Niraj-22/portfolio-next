import { award, education, toolkit } from "@/content/profile";
import { SectionHead } from "./ui";

export function Toolkit() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="border-y border-border bg-card py-[clamp(4.5rem,8vw,7rem)]"
    >
      <div className="wrap">
        <SectionHead id="skills-title" title="Skills">
          The tools behind the work above, grouped by where they sit in the stack.
        </SectionHead>
        <div className="grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {toolkit.map((g) => (
            <div key={g.group} className="reveal">
              <h3 className="mb-3 text-sm font-medium text-muted-foreground">{g.group}</h3>
              <ul aria-label={g.group} className="space-y-1 text-lg leading-snug font-medium">
                {g.core.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="mt-4 max-w-[40ch] text-sm text-muted-foreground">Also {g.also.join(", ")}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className="wrap pt-[clamp(5rem,9vw,7.5rem)]">
      <SectionHead id="education-title" title="Education and awards" />
      <div className="reveal grid gap-x-16 gap-y-12 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <h3 className="display-mid text-2xl leading-snug font-semibold">{education.degree}</h3>
          <p className="mt-1.5 text-soft">
            {education.school}, {education.locality}
          </p>
          <p className="text-sm text-muted-foreground">
            {education.years}, {education.grade}
          </p>
        </div>
        <h3 className="display-mid max-w-[24ch] text-2xl leading-snug font-semibold">{award}</h3>
      </div>
    </section>
  );
}
