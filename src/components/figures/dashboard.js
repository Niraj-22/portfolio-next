// Plain JavaScript, in the format the Hairline tools build and check.
import { HL } from "./engine";

/**
 * Dashboard: a monitor on a stand, its screen showing a bar chart beside a ring
 * chart and two rows of figures. The bars stand out of the glass; the pointer
 * brushes them and they grow, the nearest most. At rest the tallest bar is the
 * bright one. The slider is how many bars the brush reaches.
 */
const {
  Cam, clamp, facing, fit, hull, poly, proj, rings, prism, rrect, circ, seg,
  spring, stepS, mk, pointer, put, register, disposer, solid,
} = HL;

const W = 138, T = 7, Z0 = 24, Z1 = 112, BASE = Z0 + 14, OUT = 4;
const REST = [16, 25, 20, 34, 28, 44, 37], BX = 14, PITCH = 10.6, BW = 7;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value, over = null;
  const C = Cam(45, 0.5, 2.1);
  fit(C, [[0, 0, Z1], [0, T, Z0], [W, T, Z0], [W, 0, Z1], [W / 2 + 26, 28, 0], [W / 2 - 26, 28, 0]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const face = (ring, y) => ring.map((q) => P(q.u, y, q.v));

  // the stand: a foot, then a neck the screen hides the top of
  const [foot, footIn] = rings(W / 2 - 28, -20, W / 2 + 28, 26, 8, 1.8), [neck, neckIn] = rings(W / 2 - 9, -4, W / 2 + 9, 4, 3, 1.2);
  put(solid(g), prism(P, front, foot, footIn, 0, 3.5));
  put(solid(g), prism(P, front, neck, neckIn, 3.5, Z0 + 8));

  // the screen: one slab, its front edge, and the glass inside the bezel
  const slab = rrect(0, Z0, W, Z1, 6, 7), glass = rrect(5, Z0 + 5, W - 5, Z1 - 5, 3, 5);
  mk("path", { d: poly(hull(face(slab, 0).concat(face(slab, T)))), class: "sil" }, g);
  mk("path", { d: poly(face(slab, T)), class: "nf lo" }, g);
  mk("path", { d: poly(face(glass, T)), class: "nf" }, g);
  // a title, the chart's grid lines and its floor
  const line = (x0, x1, z) => seg(P(x0, T, z), P(x1, T, z));
  mk("path", { d: line(12, 40, Z1 - 13), class: "nf" }, g);
  mk("path", { d: [18, 36, 54].map((h) => line(11, 89, BASE + h)).join(""), class: "nf lo" }, g);
  mk("path", { d: line(11, 89, BASE), class: "nf" }, g);
  // the ring chart, cut into three shares, with two rows under it
  const ring = (r) => circ(r, 28).map((q) => ({ u: q.u + 112, v: q.v + Z0 + 60 }));
  mk("path", { d: poly(face(ring(14), T)) }, g);
  mk("path", { d: poly(face(ring(7.5), T)) }, g);
  mk("path", { d: [90, 215, 330].map((a) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return seg(P(112 + 7.5 * c, T, Z0 + 60 + 7.5 * s), P(112 + 14 * c, T, Z0 + 60 + 14 * s)); }).join(""), class: "nf" }, g);
  mk("path", { d: line(99, 125, Z0 + 33) + line(99, 118, Z0 + 25) + line(99, 122, Z0 + 17), class: "nf lo" }, g);

  // left to right is back to front, so appending in order paints them right
  const bars = REST.map((h, i) => ({ x: BX + i * PITCH, h, el: solid(g), sp: spring(h, { eps: 0.04 }), drawn: NaN }));
  const peak = REST.indexOf(Math.max(...REST));
  function drawBar(b) {
    if (b.sp.x === b.drawn) return;
    b.drawn = b.sp.x;
    const r = rrect(b.x, BASE, b.x + BW, BASE + Math.max(3, b.sp.x), 1.4, 3);
    put(b.el, { sil: poly(hull(face(r, T).concat(face(r, T + OUT)))), crease: poly(face(r, T + OUT)) });
      }
  const B = register(stage, (dt) => { let m = false; for (const b of bars) { if (stepS(b.sp, dt)) m = true; drawBar(b); } return m; });
  bag.add(B.unregister);

  // the pick reads the bars' resting screen x, which never moves
  const xs = bars.map((b) => P(b.x + BW / 2, T, BASE)[0]), gapX = xs[1] - xs[0];
  function aim(p) {
    over = p;
    let best = peak;
    if (p) best = xs.reduce((a, x, i) => (Math.abs(x - p[0]) < Math.abs(xs[a] - p[0]) ? i : a), 0);
    bars.forEach((b, i) => {
      const near = p ? clamp(1 - Math.abs(xs[i] - clamp(p[0], xs[0], xs[6])) / (gapX * reach), 0, 1) : 0;
      b.sp.t = p ? 10 + b.h * 0.3 + 44 * near * near : b.h;
      b.el.sil.classList.toggle("hi", i === best);
      b.el.cr.setAttribute("class", i === best ? "nf hi" : "nf");
    });
    read.textContent = p ? `bar ${best + 1}` : "rest";
    B.wake();
  }
  aim(null);
  bag.add(pointer(stage, { move: aim, leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = v; aim(over); }, destroy: bag.dispose };
}

export const dashboard = {
  name: "dashboard",
  means: "A monitor showing a bar chart: the pointer brushes the bars, and each grows, the nearest most.",
  rules: [1, 3, 4, 8],
  range: [2, 3.4, 5],
  tour: [[113, 147], [165, 173], [211, 196], null],
  mount,
};
