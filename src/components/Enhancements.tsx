"use client";

import { useEffect } from "react";

// Progressive enhancements for server-rendered markup. Renders nothing.
export function Enhancements() {
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 2. Highlight the nav link for the section in view.
    const links = new Map<string, HTMLAnchorElement>();
    document.querySelectorAll<HTMLAnchorElement>(".nav a[href^='#']").forEach((a) => {
      links.set(a.hash.slice(1), a);
    });
    const navIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          links.forEach((a, id) =>
            id === e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"),
          );
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    links.forEach((_, id) => {
      const el = document.getElementById(id);
      if (el) navIO.observe(el);
    });
    cleanups.push(() => navIO.disconnect());

    // 3. Pause diagram animations while they are offscreen.
    const svgIO = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const svg = e.target as SVGSVGElement;
        if (e.isIntersecting && motion) svg.unpauseAnimations();
        else svg.pauseAnimations();
      }
    });
    document.querySelectorAll<SVGSVGElement>("svg[data-flow]").forEach((s) => {
      if (!motion) s.pauseAnimations();
      svgIO.observe(s);
    });
    cleanups.push(() => svgIO.disconnect());

    // 4. Reveal on scroll where CSS scroll-driven animations are missing.
    if (motion && !CSS.supports("animation-timeline: view()")) {
      document.documentElement.classList.add("io-reveal");
      const revealIO = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              revealIO.unobserve(e.target);
            }
          }
        },
        { rootMargin: "0px 0px -10% 0px" },
      );
      document.querySelectorAll(".reveal").forEach((el) => revealIO.observe(el));
      cleanups.push(() => revealIO.disconnect());
    }

    // 5. Smooth, inertial scrolling (loaded after hydration, off the critical path).
    if (motion) {
      let alive = true;
      import("lenis").then(({ default: Lenis }) => {
        if (!alive) return;
        const lenis = new Lenis({ autoRaf: true, anchors: { offset: -24 }, lerp: 0.11 });
        cleanups.push(() => lenis.destroy());
      });
      cleanups.push(() => (alive = false));
    }

    // 6. Copy email.
    const onClick = async (e: MouseEvent) => {
      const btn = (e.target as Element | null)?.closest<HTMLButtonElement>("[data-copy]");
      if (!btn) return;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy ?? "");
        btn.textContent = "Copied";
      } catch {
        btn.textContent = "Couldn’t copy, select the address";
      }
      setTimeout(() => (btn.textContent = "Copy email"), 2000);
    };
    document.addEventListener("click", onClick);
    cleanups.push(() => document.removeEventListener("click", onClick));

    return () => cleanups.forEach((f) => f());
  }, []);

  return null;
}
