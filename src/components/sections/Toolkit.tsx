import ScrollVelocity from "@/components/ScrollVelocity";
import { award, education, toolkit } from "@/content/profile";
import { cn } from "@/lib/utils";
import { SectionHead, Tags, card, section } from "./ui";

const stack =
  "React     Next.js     TypeScript     Node.js     Python     FastAPI     LiveKit     Twilio     PostgreSQL     Qdrant     AWS     Snowflake";

export function Marquee() {
  return (
    <div aria-hidden="true" className="border-y border-border py-5">
      <ScrollVelocity
        texts={[stack]}
        velocity={28}
        numCopies={3}
        fadeEdges
        className="px-6 text-[clamp(1.1rem,2vw,1.5rem)] font-medium whitespace-pre text-muted-foreground"
        scrollerClassName="scroller font-sans! leading-normal! tracking-normal! drop-shadow-none!"
      />
    </div>
  );
}

export function Toolkit() {
  return (
    <section id="skills" aria-labelledby="skills-title" className={section}>
      <SectionHead id="skills-title" title="Skills">
        The tools behind the work above, grouped by where they sit in the stack.
      </SectionHead>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {toolkit.map((g) => (
          <div key={g.group} className={cn(card, "reveal")}>
            <h3 className="mb-4 text-base font-semibold">{g.group}</h3>
            <Tags items={g.items} label={g.group} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className={section}>
      <SectionHead id="education-title" title="Education and awards" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className={cn(card, "reveal")}>
          <p className="mb-2 text-sm text-muted-foreground">{education.years}</p>
          <h3 className="display-mid text-xl leading-snug font-semibold">{education.degree}</h3>
          <p className="mt-1 text-soft">
            {education.school}, {education.locality}
          </p>
          <p className="mt-6 text-sm text-muted-foreground">
            <span className="display-tight mr-2 text-4xl font-semibold text-foreground">9.05</span>
            CGPA out of 10
          </p>
        </div>
        <div className={cn(card, "reveal")}>
          <p className="mb-2 text-sm text-muted-foreground">Hackathon</p>
          <h3 className="display-mid text-xl leading-snug font-semibold">{award}</h3>
        </div>
      </div>
    </section>
  );
}
