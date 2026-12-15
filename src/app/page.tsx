import type { CSSProperties } from "react";
import Image from "next/image";
import { Enhancements } from "@/components/Enhancements";
import { VoiceOrb } from "@/components/hero/VoiceOrb";
import Magnet from "@/components/Magnet";
import { ThemeToggle } from "@/components/theme";
import { Contact } from "@/components/sections/Contact";
import { Systems } from "@/components/sections/Systems";
import { Education, Marquee, Toolkit } from "@/components/sections/Toolkit";
import { WorkHistory } from "@/components/sections/WorkHistory";
import { award, education, knowsAbout, profile, roles, site, stats } from "@/content/profile";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: profile.name,
      inLanguage: "en",
    },
    {
      "@type": "ProfilePage",
      "@id": `${site.url}/#page`,
      url: site.url,
      name: site.title,
      description: site.description,
      isPartOf: { "@id": `${site.url}/#website` },
      mainEntity: { "@id": `${site.url}/#person` },
      dateModified: `${site.updated}T00:00:00+05:30`,
    },
    {
      "@type": "Person",
      "@id": `${site.url}/#person`,
      name: profile.name,
      alternateName: profile.fullName,
      jobTitle: profile.jobTitle,
      description: site.description,
      url: site.url,
      image: `${site.url}${profile.photo}`,
      email: `mailto:${profile.email}`,
      telephone: profile.phone,
      address: {
        "@type": "PostalAddress",
        addressLocality: profile.locality,
        addressCountry: profile.country,
      },
      worksFor: { "@type": "Organization", name: roles[0].company },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: education.school,
        address: { "@type": "PostalAddress", addressLocality: education.locality },
      },
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "degree",
        name: education.degree,
      },
      award,
      knowsAbout,
      sameAs: [profile.github, profile.linkedin],
    },
  ],
};

// Letters of the name, each with a stagger index for the rise animation.
const nameWords = (() => {
  let i = 0;
  return ["Niraj", "Chordia"].map((w) => ({ w, letters: w.split("").map((ch) => ({ ch, i: i++ })) }));
})();

const navLink =
  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current]:text-foreground";

const button =
  "inline-flex h-11 items-center rounded-md px-5 text-[0.9375rem] font-medium transition-colors";

export default function Home() {
  return (
    <>
      <a
        className="sr-only z-[100] rounded-md bg-foreground px-4 py-2.5 font-medium text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-4"
        href="#main"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="#top" className="text-[0.95rem] font-semibold tracking-tight text-foreground">
            Niraj Chordia
          </a>
          <nav aria-label="Sections" className="nav flex items-center gap-1">
            <ul className="flex items-center max-sm:hidden">
              <li>
                <a className={navLink} href="#work">
                  Work
                </a>
              </li>
              <li>
                <a className={navLink} href="#experience">
                  Experience
                </a>
              </li>
              <li>
                <a className={navLink} href="#skills">
                  Skills
                </a>
              </li>
            </ul>
            <ThemeToggle className="grid size-9 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground" />
            <a
              className="ml-1 inline-flex h-9 items-center rounded-md border border-border bg-card px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              href="#contact"
            >
              Contact
            </a>
          </nav>
        </div>
      </header>

      <main id="main">
        <section id="top" aria-labelledby="hero-title" className="relative isolate min-h-svh overflow-clip">
          <VoiceOrb />

          <div className="wrap relative flex min-h-svh flex-col justify-center pt-28 pb-16 max-[820px]:justify-end max-[820px]:pt-[46svh] max-[820px]:pb-12">
            <div className="mb-7 flex items-center gap-3.5 motion-safe:animate-fade-up">
              <Image
                src={profile.photo}
                alt={`Photo of ${profile.name}`}
                width={48}
                height={48}
                loading="eager"
                className="size-12 shrink-0 rounded-full object-cover ring-1 ring-border"
              />
              <p className="text-sm leading-snug">
                <span className="block font-medium text-foreground">
                  Full Stack Engineer at {profile.employer}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-muted-foreground">
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                  {profile.locality}, India
                </span>
              </p>
            </div>

            <h1
              id="hero-title"
              aria-label={profile.name}
              className="display-tight text-[clamp(3.25rem,8vw,6.75rem)] leading-[0.95] font-semibold max-[820px]:text-[clamp(3rem,15vw,5rem)]"
            >
              {nameWords.map(({ w, letters }) => (
                <span key={w} aria-hidden="true" className="-mb-[0.12em] block overflow-clip pb-[0.12em]">
                  {letters.map(({ ch, i }) => (
                    <span
                      key={i}
                      className="inline-block motion-safe:animate-rise"
                      style={{ animationDelay: `${120 + i * 35}ms` }}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
              ))}
            </h1>

            <p
              className="mt-6 max-w-[38ch] text-[clamp(1.125rem,1.8vw,1.35rem)] leading-relaxed text-muted-foreground motion-safe:animate-fade-up"
              style={{ animationDelay: "450ms" }}
            >
              I build voice AI agents, AI tutoring platforms and the systems behind them, and I lead
              a team of engineers in {profile.locality}.
            </p>

            <div
              className="mt-8 flex flex-wrap gap-3 motion-safe:animate-fade-up"
              style={{ animationDelay: "600ms" }}
            >
              <Magnet padding={40} magnetStrength={6}>
                <a
                  className={`${button} bg-foreground text-background hover:opacity-90`}
                  href={`mailto:${profile.email}`}
                >
                  Email me
                </a>
              </Magnet>
              <Magnet padding={40} magnetStrength={6}>
                <a
                  className={`${button} border border-border bg-card text-foreground hover:bg-muted`}
                  href={profile.resume}
                  download
                >
                  Download résumé (PDF)
                </a>
              </Magnet>
            </div>

            <ul
              aria-label="Highlights"
              className="mt-14 grid max-w-[720px] grid-cols-4 gap-6 border-t border-border pt-6 motion-safe:animate-fade-up max-[820px]:mt-10 max-[820px]:grid-cols-2"
              style={{ animationDelay: "750ms" }}
            >
              {stats.map((s) => (
                <li key={s.label}>
                  <span
                    className="num display-tight block text-[clamp(1.6rem,2.6vw,2.1rem)] leading-tight font-semibold tabular-nums"
                    style={{ "--to": s.to } as CSSProperties}
                  >
                    <span className="num-text">{s.to.toLocaleString("en-IN")}</span>
                    {s.suffix}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Marquee />
        <div className="wrap">
          <Systems />
          <WorkHistory />
          <Toolkit />
          <Education />
          <Contact />
        </div>
      </main>

      <footer className="wrap flex flex-wrap justify-between gap-4 border-t border-border pt-8 pb-12 text-sm text-muted-foreground">
        <p>© 2026 {profile.name}</p>
        <a href="#top" className="hover:text-foreground">
          Back to top
        </a>
      </footer>

      <Enhancements />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
