// Plain JavaScript, in the format the Hairline tools build and check.
import { HL } from "./engine";

/**
 * Segments: twelve customers, sorted onto three trays of different sizes. The
 * pointer picks a tray; it rises, and its people hop up after it, the nearest
 * to the pointer first. At rest the trays stand at uneven heights and a dot
 * marks the largest group. The slider is how high a chosen tray rises.
 */
const {
  Cam, circ, facing, fit, hull, poly, prism, proj, rings, unproj,
  tdone, tset, tval, tween, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const TH = 5, HOP = 6, STEP = 40;
// each tray: its footprint, its resting height, and where its people stand
const TRAYS = [
  { box: [0, 0, 56, 56], z: 7, men: [[15, 21], [37, 14], [21, 43], [43, 36]] },
  { box: [70, -2, 108, 54], z: 0, men: [[89, 13], [89, 39]] },
  { box: [4, 70, 108, 118], z: 3, men: [[22, 84], [47, 84], [72, 84], [34, 105], [59, 105], [84, 105]] },
];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let rise = value, act = -1;
  const C = Cam(45, 0.5, 1.68);
  fit(C, [[0, 0, 48], [0, 118, 0], [108, 118, 0], [108, -2, 48], [108, -2, 0]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const body = circ(7, 16), neck = circ(3.2, 16), skull = circ(5.4, 20);
  const trays = TRAYS.map((t) => {
    const [ring, inner] = rings(...t.box, 9, 1.8), grp = mk("g", {}, g), el = solid(grp);
    const men = t.men.map(([x, y]) => ({ x, y, up: tween(0), torso: mk("path", { class: "sil" }, grp), head: mk("path", { class: "sil" }, grp) }));
    return { ...t, ring, inner, el, men, up: tween(0), cx: (t.box[0] + t.box[2]) / 2, cy: (t.box[1] + t.box[3]) / 2 };
  });
  const big = trays[2], mark = flatDot(big.el.g, C, 2, "dot");

  function drawMan(m, z) {
    const at = (ring, h) => ring.map((q) => P(m.x + q.u, m.y + q.v, z + h));
    m.torso.setAttribute("d", poly(hull(at(body, 0).concat(at(body, 3), at(neck, 16)))));
    // the head is a ball: the same circle from every side
    const c = P(m.x, m.y, z + 20.5);
    m.head.setAttribute("d", poly(skull.map((q) => [c[0] + q.u * 1.68, c[1] + q.v * 1.68])));
  }
  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const t of trays) {
      const z = t.z + tval(t.up, now);
      put(t.el, prism(P, front, t.ring, t.inner, z, z + TH));
      if (t === big) place(mark, P(t.box[2] - 11, t.box[3] - 11, z + TH));
      for (const m of t.men) { drawMan(m, z + TH + tval(m.up, now)); if (!tdone(m.up, now)) moving = true; }
      if (!tdone(t.up, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  function pick(a, at) {
    if (a === act) return;
    act = a;
    const now = performance.now();
    trays.forEach((t, i) => {
      const on = i === a;
      tset(t.up, on ? rise : 0, now, 0);
      const order = [...t.men].sort((m, n) => (at ? Math.hypot(m.x - at[0], m.y - at[1]) - Math.hypot(n.x - at[0], n.y - at[1]) : 0));
      order.forEach((m, k) => { tset(m.up, on ? HOP : 0, now, k * STEP); m.head.classList.toggle("hi", on); m.torso.classList.toggle("hi", on); });
      t.el.sil.classList.toggle("hi", on);
    });
    mark.setAttribute("class", a < 0 || a === 2 ? "dot" : "dot m");
    read.textContent = a < 0 ? "rest" : `group ${a + 1} · ${trays[a].men.length}`;
    B.wake();
  }
  // the pick tests resting footprints at half a person's height, so a risen tray cannot drop the choice
  function hit(p) {
    const far = trays.map((t) => {
      const [x, y] = unproj(C, p[0], p[1], t.z + TH + 9), [x0, y0, x1, y1] = t.box;
      return { x, y, d: Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)) };
    });
    const a = far.reduce((best, f, i) => (f.d < far[best].d ? i : best), 0);
    pick(far[a].d < 26 ? a : -1, [far[a].x, far[a].y]);
  }
  bag.add(pointer(stage, { move: hit, leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { rise = v; const a = act; if (a >= 0) { act = -1; pick(a); } }, destroy: bag.dispose };
}

export const segments = {
  name: "segments",
  means: "Customers sorted onto three trays: the tray under the pointer rises, and its people hop up in turn.",
  rules: [1, 2, 4, 5],
  range: [6, 13, 20],
  tour: [[200, 90], [300, 140], [160, 215], null],
  mount,
};
