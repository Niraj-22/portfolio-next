// Plain JavaScript, in the format the Hairline tools build and check.
import { HL } from "./engine";

/**
 * Paddle: a bidder's paddle leaning back, low, on a stack of ledgers. As the
 * pointer nears it rises and tips toward you, the way a bid is raised; its rim
 * goes bright. At rest the marker on the top ledger is the bright mark. The
 * slider is how far it rises.
 */
const {
  Cam, clamp, facing, fillet, fit, poly, proj, prism, rad, rings, circ, seg,
  spring, stepS, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

// x0, y0, x1, y1, height: each ledger sits a little askew of the one below it
const LEDGERS = [[0, 0, 74, 52, 10], [4, 3, 73, 50, 9], [1, 1, 70, 51, 10]];
const TOP = 29, PX = 36, PY = 40, REST = -64, R = 26, HB = 20, T = 2.4, K = Math.SQRT1_2;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value, near = 0;
  const C = Cam(45, 0.5, 2.3);
  // the paddle's blade centre in the lowest and the highest pose, so the camera fits both
  const wp = (a, b, th, lift) => [PX + K * (a + b * Math.sin(rad(th))), PY + K * (-a + b * Math.sin(rad(th))), TOP + lift + b * Math.cos(rad(th))];
  fit(C, [[0, 0, 0], [74, 0, 0], [0, 52, 0], [74, 52, 0], wp(-R, HB + R, REST, 0), wp(R, HB + 2 * R, REST, 0), wp(-R, HB + R, 20, 22), wp(R, HB + 2 * R, 20, 22)], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  let z = 0;
  LEDGERS.forEach(([x0, y0, x1, y1, h]) => {
    const [ring, inner] = rings(x0, y0, x1, y1, 3, 1.8), el = solid(g), b = { el, z0: z, h, ring, inner, x0, y0, x1, y1 };
    put(el, prism(P, front, ring, inner, z, z + h));
    // the pages between the covers, on the right face, and the spine's two bands on the left one
    mk("path", { d: [0.25, 0.5, 0.75].map((t) => seg(P(x1, y0 + 4, z + h * t), P(x1, y1 - 4, z + h * t))).join(""), class: "nf lo" }, el.g);
    mk("path", { d: [0.16, 0.24, 0.76, 0.84].map((t) => { const x = x0 + (x1 - x0) * t; return seg(P(x, y1, z + 1.5), P(x, y1, z + h - 1.5)); }).join(""), class: "nf" }, el.g);
    z += h;
  });
  const marker = flatDot(g, C, 2, "dot");
  place(marker, P(60, 44, TOP));

  // the paddle: a plate in a plane that faces the viewer; a is across, b along the handle
  const grip = fillet([[-5.4, -2], [5.4, -2], [3.6, HB + 8], [-3.6, HB + 8]], [2.4, 2.4, 1, 1], 3);
  const blade = circ(R, 32).map((q) => [q.u, q.v + HB + R]), rim = circ(R - 3.4, 32).map((q) => [q.u, q.v + HB + R]);
  const handleBack = mk("path", { class: "lo" }, g), handle = mk("path", {}, g), bands = mk("path", { class: "nf lo" }, g);
  const bladeBack = mk("path", { class: "lo" }, g), face = mk("path", { class: "sil" }, g), inner = mk("path", { class: "nf lo" }, g);
  const rise = spring(0, { eps: 0.03 });

  function draw() {
    const th = REST + rise.x, lift = rise.x * 0.22, s = Math.sin(rad(th)), c = Math.cos(rad(th));
    const w = (a, b, n) => P(PX + K * (a + b * s + n * c), PY + K * (-a + b * s + n * c), TOP + lift + b * c - n * s);
    const plate = (pts, n) => pts.map((p) => w(p[0], p[1], n));
    handleBack.setAttribute("d", poly(plate(grip, -T)));
    handle.setAttribute("d", poly(plate(grip, 0)));
    bands.setAttribute("d", [7, 11].map((b) => seg(w(-4.4, b, 0), w(4.4, b, 0))).join(""));
    bladeBack.setAttribute("d", poly(plate(blade, -T)));
    face.setAttribute("d", poly(plate(blade, 0)));
    inner.setAttribute("d", poly(plate(rim, 0)));
  }
  draw();

  const B = register(stage, (dt) => { const m = stepS(rise, dt); draw(); return m; });
  bag.add(B.unregister);

  // the pointer's nearness reads the paddle's resting middle, which never moves
  const home = P(PX - 8, PY - 16, TOP + 20);
  function aim(p) {
    near = p ? clamp(1.25 - Math.hypot(p[0] - home[0], p[1] - home[1]) / 175, 0, 1) : 0;
    rise.t = reach * near;
    const up = near > 0.35;
    face.classList.toggle("hi", up);
    marker.setAttribute("class", up ? "dot m" : "dot");
    read.textContent = !p ? "rest" : up ? "bid" : "paddle";
    B.wake();
  }
  bag.add(pointer(stage, { move: aim, leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = v; rise.t = reach * near; B.wake(); }, destroy: bag.dispose };
}

export const paddle = {
  name: "paddle",
  means: "A bidder's paddle on a stack of ledgers: as the pointer nears, it rises and tips toward you, a bid raised.",
  rules: [1, 3, 5, 8],
  range: [48, 62, 72],
  tour: [[90, 270], [200, 120], [290, 215], null],
  mount,
};
