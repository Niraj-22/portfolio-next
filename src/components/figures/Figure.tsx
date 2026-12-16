"use client";

import { useEffect, useRef } from "react";
import type { FigureName } from "@/content/profile";
import { cn } from "@/lib/utils";
import type { Drawing } from "./hairline";

const DEMO_MS = 4500;

// An isometric drawing that answers the pointer. The drawing code loads when
// the figure nears the viewport; the first time it is in full view it plays briefly,
// so visitors can see that it moves, then waits for the pointer.
export function Figure({ name, label, className }: { name: FigureName; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true;
    let drawing: Drawing | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const demo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        demo.disconnect();
        drawing?.play();
        timer = setTimeout(() => drawing?.rest(), DEMO_MS);
      },
      { threshold: 0.8 },
    );

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        import("./hairline").then(({ draw }) => {
          if (!alive) return;
          drawing = draw(name, el);
          demo.observe(el);
        });
      },
      { rootMargin: "400px 0px" },
    );
    near.observe(el);

    return () => {
      alive = false;
      clearTimeout(timer);
      near.disconnect();
      demo.disconnect();
      drawing?.destroy();
    };
  }, [name]);

  return <div ref={ref} role="img" aria-label={label} className={cn("figure aspect-[5/4] w-full", className)} />;
}
