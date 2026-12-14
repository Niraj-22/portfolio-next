import type { Flow } from "@/content/profile";

const COL = 156;
const ROW = 96;
const NW = 112;
const NH = 40;
const PAD = 10;
const GAP = 5;

type Point = [number, number];

// Where the line from a node's centre towards (dx, dy) leaves its box.
function exit([cx, cy]: Point, dx: number, dy: number): Point {
  const t = Math.min(
    dx ? NW / 2 / Math.abs(dx) : Infinity,
    dy ? NH / 2 / Math.abs(dy) : Infinity,
  );
  return [cx + dx * t, cy + dy * t];
}

const r = (n: number) => Math.round(n * 10) / 10;

export function FlowDiagram({ id, flow }: { id: string; flow: Flow }) {
  const svgId = `flow-${id}`;
  const centre = new Map<string, Point>(
    flow.nodes.map((n) => [n.id, [PAD + n.col * COL + NW / 2, PAD + n.row * ROW + NH / 2]]),
  );
  const width = PAD * 2 + Math.max(...flow.nodes.map((n) => n.col)) * COL + NW;
  const height = PAD * 2 + Math.max(...flow.nodes.map((n) => n.row)) * ROW + NH;

  const edges = flow.edges.map(([from, to]) => {
    const a = centre.get(from)!;
    const b = centre.get(to)!;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    const [ux, uy] = [dx / len, dy / len];
    const s = exit(a, dx, dy);
    const e = exit(b, -dx, -dy);
    const start: Point = [r(s[0] + ux * GAP), r(s[1] + uy * GAP)];
    const end: Point = [r(e[0] - ux * GAP), r(e[1] - uy * GAP)];
    return {
      key: `${from}-${to}`,
      ends: `${from} ${to}`,
      d: `M${start[0]} ${start[1]}L${end[0]} ${end[1]}`,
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
    <figure className="flow m-0">
      <div
        className="overflow-x-auto rounded-[18px] border border-border bg-[var(--diagram-bg)] bg-[radial-gradient(circle_at_1px_1px,var(--diagram-dot)_1px,transparent_0)] bg-size-[18px_18px] p-3.5"
        tabIndex={0}
        role="region"
        aria-label={flow.title}
      >
        <svg
          id={svgId}
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          role="img"
          aria-label={`${flow.title}. ${flow.caption}`}
          className="block h-auto w-full max-[560px]:min-w-120"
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
              <path d="M1 1.5 9 5 1 8.5z" className="fill-tint/50" />
            </marker>
          </defs>
          {edges.map((e) => (
            <path
              key={e.key}
              className="edge fill-none stroke-tint/28 [stroke-width:1.5] transition-[opacity,stroke] duration-300"
              data-edge={e.ends}
              d={e.d}
              markerEnd={`url(#${svgId}-arrow)`}
            />
          ))}
          {edges.map((e, i) => (
            <circle
              key={`p-${e.key}`}
              r="2.5"
              className="packet fill-brand"
            >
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
            return (
              <g key={n.id} data-node={n.id} className="node group">
                <rect x={cx - NW / 2} y={cy - NH / 2} width={NW} height={NH} rx="8"
                  className="fill-card stroke-tint/16 [stroke-width:1.25] transition-[stroke] duration-300 group-hover:stroke-brand"
                />
                <text
                  x={cx}
                  y={cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="fill-foreground font-sans text-[12.5px] font-bold"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </figure>
  );
}
