import type { Flow } from "@/content/profile";
import { cn } from "@/lib/utils";

const PAD = 4;
const GAP = 5;
const LINE = 16;

type Point = [number, number];
type Box = { w: number; h: number; col: number; row: number };

const r = (n: number) => Math.round(n * 10) / 10;

// Where the line from a node's centre towards (dx, dy) leaves its box.
function exit([cx, cy]: Point, dx: number, dy: number, { w, h }: Box): Point {
  const t = Math.min(dx ? w / 2 / Math.abs(dx) : Infinity, dy ? h / 2 / Math.abs(dy) : Infinity);
  return [cx + dx * t, cy + dy * t];
}

// Splits a label at the space nearest its middle when it is too long for its box.
function lines(label: string, width: number): string[] {
  if (label.length * 7.4 < width - 12 || !label.includes(" ")) return [label];
  const mid = label.length / 2;
  const cut = [...label.matchAll(/ /g)]
    .map((m) => m.index)
    .reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a));
  return [label.slice(0, cut), label.slice(cut + 1)];
}

function Drawing({ svgId, flow, box, className }: { svgId: string; flow: Flow; box: Box; className: string }) {
  const centre = new Map<string, Point>(
    flow.nodes.map((n) => [n.id, [PAD + n.col * box.col + box.w / 2, PAD + n.row * box.row + box.h / 2]]),
  );
  const width = PAD * 2 + Math.max(...flow.nodes.map((n) => n.col)) * box.col + box.w;
  const height = PAD * 2 + Math.max(...flow.nodes.map((n) => n.row)) * box.row + box.h;

  const edges = flow.edges.map(([from, to]) => {
    const a = centre.get(from)!;
    const b = centre.get(to)!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const [ux, uy] = [dx / len, dy / len];
    const s = exit(a, dx, dy, box);
    const e = exit(b, -dx, -dy, box);
    return {
      key: `${from}-${to}`,
      ends: `${from} ${to}`,
      d: `M${r(s[0] + ux * GAP)} ${r(s[1] + uy * GAP)}L${r(e[0] - ux * GAP)} ${r(e[1] - uy * GAP)}`,
    };
  });

  // Hovering a node lights up every edge that touches it.
  const css = flow.nodes
    .map(
      (n) =>
        `#${svgId}:has([data-node="${n.id}"]:hover) [data-edge~="${n.id}"]{stroke:var(--brand);opacity:1}`,
    )
    .join("");

  return (
    <svg
      id={svgId}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`${flow.title}. ${flow.caption}`}
      className={cn("h-auto w-full", className)}
      style={{ maxWidth: width * 1.15 }}
      data-flow
    >
      <style>{css}</style>
      <defs>
        <marker
          id={`${svgId}-arrow`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M1 1.5 9 5 1 8.5z" className="fill-muted-foreground" />
        </marker>
      </defs>
      {edges.map((e) => (
        <path
          key={e.key}
          className="edge fill-none stroke-tint/40 [stroke-width:1.5] transition-[opacity,stroke] duration-300"
          data-edge={e.ends}
          d={e.d}
          markerEnd={`url(#${svgId}-arrow)`}
        />
      ))}
      {edges.map((e, i) => (
        <circle key={`p-${e.key}`} r="2.5" className="packet fill-brand">
          <animateMotion
            dur="1.8s"
            begin={`-${((i * 0.45) % 1.8).toFixed(2)}s`}
            repeatCount="indefinite"
            path={e.d}
            keyPoints="0;1"
            keyTimes="0;1"
            calcMode="linear"
          />
        </circle>
      ))}
      {flow.nodes.map((n) => {
        const [cx, cy] = centre.get(n.id)!;
        const text = lines(n.label, box.w);
        return (
          <g key={n.id} data-node={n.id} className="node group">
            <rect
              x={cx - box.w / 2}
              y={cy - box.h / 2}
              width={box.w}
              height={box.h}
              rx="8"
              className="fill-card stroke-tint/25 [stroke-width:1.25] transition-[stroke] duration-300 group-hover:stroke-brand"
            />
            <text textAnchor="middle" className="fill-foreground font-sans text-[13px] font-medium">
              {text.map((t, i) => (
                <tspan key={t} x={cx} y={cy + (i - (text.length - 1) / 2) * LINE} dominantBaseline="central">
                  {t}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// Runs left to right on wide screens and top to bottom on phones, so labels
// stay readable and nothing has to scroll sideways.
export function FlowDiagram({ id, flow }: { id: string; flow: Flow }) {
  const down: Flow = { ...flow, nodes: flow.nodes.map((n) => ({ ...n, col: n.row, row: n.col })) };
  const narrow = Math.max(...down.nodes.map((n) => n.col)) > 1;

  return (
    <figure className="flow m-0">
      <Drawing
        svgId={`flow-${id}`}
        flow={flow}
        box={{ w: 122, h: 44, col: 166, row: 92 }}
        className="hidden sm:block"
      />
      <Drawing
        svgId={`flow-${id}-down`}
        flow={down}
        box={narrow ? { w: 86, h: 50, col: 114, row: 88 } : { w: 124, h: 46, col: 176, row: 84 }}
        className="sm:hidden"
      />
    </figure>
  );
}
