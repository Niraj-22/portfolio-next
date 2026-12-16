// Plain JavaScript, in the format the Hairline tools build and check.
import { HL } from "./engine";

/**
 * Phone: a desk telephone with a keypad on its sloping front and a handset
 * lying across its cradle on a coiled cord. As the pointer nears, the handset
 * comes up off the cradle and tips, the way it does when a call is answered.
 * At rest the message lamp is the bright mark. The slider is how far it lifts.
 */
const {
  Cam, clamp, facing, fit, hull, lerp, open, poly, proj, ringAt, rrect, run, circ,
  spring, stepS, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const W = 92, D = 78, TOP = 26, REST = 3;
const HX = [-5, W + 5], HY = 19, CUP = 10.5, GRIP = 6;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value, near = 0;
  const C = Cam(45, 0.5, 2.4);
  fit(C, [[0, 0, 0], [W, 0, 0], [0, D, 0], [W, D, 0], [HX[0], HY, TOP + 58], [HX[1], HY, TOP + 46]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // the body: a wide foot, a narrower deck, and a slope between them at the front
  const foot = rrect(0, 0, W, D, 9, 7), deck = rrect(5, 3, W - 5, 38, 7, 7), crease = rrect(6.6, 4.6, W - 6.6, 36.4, 5.6, 7);
  const low = rings0(foot);
  put(solid(g), {
    sil: poly(hull(ringAt(P, foot, 0).concat(ringAt(P, foot, 7), ringAt(P, deck, TOP)))),
    crease: open(ringAt(P, run(crease, front), TOP)),
  });
  mk("path", { d: open(ringAt(P, run(low, front), 7)), class: "nf lo" }, g);

  // the slope: u runs across it, v from the deck's lip down to the foot
  const slope = (u, v) => P(u, lerp(39, D - 3, v), lerp(TOP - 1, 8.5, v));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const u = 31 + c * 15, v = 0.13 + r * 0.215;
    mk("path", { d: poly(rrect(u, v, u + 11, v + 0.145, 0.06, 4).map((q) => slope(q.u, q.v))) }, g);
  }
  const lamp = flatDot(g, C, 2, "dot");
  place(lamp, slope(17, 0.2));

  // the cradle: two low posts the handset lies between
  for (const x of [20, W - 20]) {
    const post = circ(5, 20).map((q) => ({ ...q, u: q.u + x, v: q.v + HY }));
    mk("path", { d: poly(hull(ringAt(P, post, TOP).concat(ringAt(P, post, TOP + 4)))) }, g);
  }

  const cord = mk("path", { class: "nf" }, g);
  const cups = HX.map(() => solid(g)), grip = solid(g);
  const round = (x, r) => circ(r, 32).map((q) => ({ ...q, u: q.u + x, v: q.v + HY }));
  const ends = [round(HX[0] + CUP, CUP), round(HX[1] - CUP, CUP)], lips = [round(HX[0] + CUP, CUP - 1.8), round(HX[1] - CUP, CUP - 1.8)];
  const bar = rrect(HX[0] + 3, HY - GRIP, HX[1] - 3, HY + GRIP, GRIP, 9), barIn = rrect(HX[0] + 4.8, HY - GRIP + 1.8, HX[1] - 4.8, HY + GRIP - 1.8, GRIP - 1.8, 9);
  const lift = spring(REST, { eps: 0.03 });

  function draw() {
    const h = lift.x, tip = (h - REST) * 0.0045;
    const at = (ring, z) => ring.map((q) => P(q.u, q.v, TOP + h + z - (q.u - W / 2) * tip));
    cups.forEach((s, i) => put(s, { sil: poly(hull(at(ends[i], 0).concat(at(ends[i], 8)))), crease: open(at(run(lips[i], front), 8)) }));
    put(grip, { sil: poly(hull(at(bar, 8).concat(at(bar, 15)))), crease: open(at(run(barIn, front), 15)) });
    // the cord: coils along a sagging line from the mouthpiece to the foot
    const a = [HX[0] + CUP, HY + 6, TOP + h + 2 + (W / 2) * tip], b = [0, D - 22, 4], pts = [];
    for (let k = 0; k <= 168; k++) {
      const t = k / 168, w = t * Math.PI * 2 * 12, r = 2.6 * Math.min(1, t * 8, (1 - t) * 8);
      const p = P(lerp(a[0], b[0], t) - 15 * Math.sin(Math.PI * t), lerp(a[1], b[1], t), lerp(a[2], b[2], t) - 12 * Math.sin(Math.PI * t));
      pts.push([p[0] + r * Math.cos(w), p[1] + r * Math.sin(w)]);
    }
    cord.setAttribute("d", open(pts));
  }
  draw();

  const B = register(stage, (dt) => { const m = stepS(lift, dt); draw(); return m; });
  bag.add(B.unregister);

  const home = P(W / 2, HY, TOP + REST + 10);
  function aim(p) {
    near = p ? clamp(1.25 - Math.hypot(p[0] - home[0], p[1] - home[1]) / 175, 0, 1) : 0;
    lift.t = REST + reach * near;
    const up = near > 0.35;
    for (const s of [...cups, grip]) s.sil.classList.toggle("hi", up);
    lamp.setAttribute("class", up ? "dot m" : "dot");
    read.textContent = !p ? "rest" : up ? "answered" : "on hook";
    B.wake();
  }
  bag.add(pointer(stage, { move: aim, leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = v; lift.t = REST + reach * near; B.wake(); }, destroy: bag.dispose };
}

/** The foot's crease, a step inside its silhouette. */
function rings0() { return rrect(1.6, 1.6, W - 1.6, D - 1.6, 7.4, 7); }

export const phone = {
  name: "phone",
  means: "A desk telephone: as the pointer nears, the handset lifts off its cradle to answer.",
  rules: [1, 3, 8, 9],
  range: [14, 26, 36],
  tour: [[110, 250], [200, 130], [250, 160], null],
  mount,
};
