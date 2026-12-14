import { profile } from "@/content/profile";
import { card, section } from "./ui";

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"
    />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path
      fill="currentColor"
      d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"
    />
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z"
    />
  </svg>
);

export function Contact() {
  const social =
    "inline-flex h-10 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted";
  return (
    <section id="contact" aria-labelledby="contact-title" className={`${section} pb-[clamp(4rem,8vw,6rem)]`}>
      <div className={`${card} reveal md:p-12`}>
        <h2 id="contact-title" className="display-tight text-[clamp(1.9rem,4vw,2.75rem)] leading-tight font-semibold">
          Get in touch
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">
          Email is the fastest way to reach me.
        </p>

        <div className="my-8 flex flex-wrap items-center gap-x-4 gap-y-3">
          <a
            href={`mailto:${profile.email}`}
            className="display-tight text-[clamp(1.4rem,3.6vw,2.4rem)] leading-tight font-semibold [overflow-wrap:anywhere] text-foreground underline decoration-border decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-foreground"
          >
            {profile.email}
          </a>
          <button
            type="button"
            data-copy={profile.email}
            className="hidden h-9 cursor-pointer items-center rounded-md border border-border px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted [[data-js]_&]:inline-flex"
          >
            Copy email
          </button>
        </div>

        <ul className="flex flex-wrap gap-2.5">
          <li>
            <a className={social} href={profile.github} rel="me noopener">
              <GitHubIcon />
              <span>GitHub</span>
            </a>
          </li>
          <li>
            <a className={social} href={profile.linkedin} rel="me noopener">
              <LinkedInIcon />
              <span>LinkedIn</span>
            </a>
          </li>
          <li>
            <a className={social} href={profile.phoneHref}>
              <PhoneIcon />
              <span>{profile.phoneLabel}</span>
            </a>
          </li>
          <li>
            <a className={social} href={profile.resume} download>
              <span>Download résumé (PDF)</span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
