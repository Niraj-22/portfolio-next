import type { FigureName } from "@/content/profile";
import { dashboard } from "./dashboard";
import { desk } from "./desk";
import { HL } from "./engine";
import { gavel } from "./gavel";
import { graduate } from "./graduate";
import { paddle } from "./paddle";
import { phone } from "./phone";
import { tags } from "./tags";

type Point = [number, number] | null;
type Definition = {
  name: string;
  range: number[];
  tour: Point[];
  mount: (host: { stage: HTMLElement; svg: SVGSVGElement; read: { textContent: string } }, value: number) => {
    destroy: () => void;
  };
};

export type Drawing = { play: () => void; rest: () => void; destroy: () => void };

const figures = { desk, phone, graduate, dashboard, gavel, paddle, tags } as unknown as Record<FigureName, Definition>;
const engine = HL as unknown as {
  inject: (root: Document) => void;
  mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement;
  tour: (stage: HTMLElement, stops: Point[]) => { stop: () => void };
};

// Draws a figure into an element. `play` walks it through its own short tour.
export function draw(name: FigureName, stage: HTMLElement): Drawing {
  const figure = figures[name];
  engine.inject(document);
  stage.dataset.hairline = name;
  const svg = engine.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
  const handle = figure.mount({ stage, svg, read: { textContent: "" } }, figure.range[1]);
  let tour: { stop: () => void } | undefined;
  const rest = () => {
    tour?.stop();
    tour = undefined;
  };
  return {
    play: () => {
      tour ??= engine.tour(stage, figure.tour);
    },
    rest,
    destroy: () => {
      rest();
      handle.destroy();
      svg.remove();
    },
  };
}
