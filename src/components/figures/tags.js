// Plain JavaScript, in the format the Hairline tools build and check.
import { HL } from "./engine";

/**
 * Tags: four name tags on lanyards, hanging from a rail. As the pointer passes,
 * the tags sway like pendulums, the one nearest swinging furthest round to
 * face you, its rim bright: unmasked. At rest they hang almost alike, but one
 * hangs a little off the line. The slider is how far they swing, in degrees.
 */
const {
  Cam, facing, fit, open, poly, proj, prism, rings, rrect, seg, spring, stepS,
  mk, place, pointer, put, register, disposer, solid,
} = HL;

const N = 4, PITCH = 36, TW = 27, TH = 38, SL = 11, ZR = 58, TK = 1.6, HUMAN = 2;
const L = (N - 1) * PITCH + TW, YP = 2.2;
const REST = 3, REST_H = 9, DROP_H = 3;

const tag = rrect(0, 0, TW, TH, 6, 5), inset = rrect(2.4, 2.4, TW - 2.4, TH - 2.4, 3.8, 5);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let swing = value, last = null, act = -1;
  const C = Cam(45, 0.5, 1.85);
  const far = (SL + TH) * Math.sin((REST_H + 40) / 57.3);
  fit(C, [[-20, -9, 0], [L + 20, 9, 0], [-20, 9, ZR], [L + 20, YP + far, ZR - 30], [0, YP + far, ZR - 50]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // the stand: two posts on feet, a rail across them
  for (const x of [-20, L + 2]) put(solid(g), prism(P, front, ...rings(x, -9, x + 18, 9, 4, 1.2), 0, 3));
  for (const x of [-14, L + 8]) put(solid(g), prism(P, front, ...rings(x, -3, x + 6, 3, 2.4, 0.9), 3, ZR - 2));
  put(solid(g), prism(P, front, ...rings(-14, -YP, L + 14, YP, 2.2, 0.8), ZR - 2, ZR + 2));

  const tags = [];
  for (let i = 0; i < N; i++) {
    const x = i * PITCH, base = i === HUMAN ? REST_H : REST, sl = SL + (i === HUMAN ? DROP_H : 0), grp = mk("g", {}, g);
    const strap = mk("path", { class: "nf" }, grp), back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    const line = mk("path", { class: "nf lo" }, grp), eye = mk("circle", { r: 1.7, class: "dot " + (i === HUMAN ? "" : "off") }, grp);
    tags.push({ x, base, sl, strap, back, face, line, eye, a: spring(base, { eps: 0.03 }), cx: P(x + TW / 2, YP, ZR - sl - TH / 2)[0] });
  }
  const pitchPx = tags[1].cx - tags[0].cx;

  function draw(t) {
    const th = t.a.x / 57.3, s = Math.sin(th), c = Math.cos(th);
    const w = (u, v, o = 0) => P(t.x + u, YP + (t.sl + v) * s - o * c, ZR - (t.sl + v) * c - o * s);
    const eye = w(TW / 2, 5);
    t.strap.setAttribute("d", seg(P(t.x + TW / 2 - 5, YP, ZR - 1), eye) + seg(P(t.x + TW / 2 + 5, YP, ZR - 1), eye));
    t.back.setAttribute("d", poly(tag.map((q) => w(q.u, q.v, TK))));
    t.face.setAttribute("d", poly(tag.map((q) => w(q.u, q.v))));
    t.line.setAttribute("d", open(inset.map((q) => w(q.u, q.v)).concat([w(inset[0].u, inset[0].v)])));
    place(t.eye, eye);
  }
  tags.forEach(draw);

  const B = register(stage, (dt) => { let m = false; for (const t of tags) { if (stepS(t.a, dt)) m = true; draw(t); } return m; });
  bag.add(B.unregister);

  // the pick reads each tag's resting centre, which never moves
  function aim(p) {
    last = p;
    const a = p ? tags.reduce((b, t, i) => (Math.abs(t.cx - p[0]) < Math.abs(tags[b].cx - p[0]) ? i : b), 0) : -1;
    tags.forEach((t, i) => {
      const d = p ? (p[0] - t.cx) / pitchPx : 9;
      t.a.t = t.base + swing * Math.exp(-(d * d) / (2 * 0.7 * 0.7));
      t.face.classList.toggle("hi", i === a);
      t.eye.setAttribute("class", a < 0 ? "dot" + (i === HUMAN ? "" : " off") : i === a ? "dot" : "dot off");
    });
    if (a !== act) read.textContent = a < 0 ? "rest" : `tag ${a + 1}`;
    act = a;
    B.wake();
  }
  bag.add(pointer(stage, { move: aim, leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { swing = v; aim(last); }, destroy: bag.dispose };
}

export const tags = {
  name: "tags",
  means: "Four name tags on lanyards: they sway as the pointer passes, and the one nearest swings round to face you.",
  rules: [1, 3, 5, 8],
  range: [14, 26, 38],
  tour: [[142, 130], [236, 177], [283, 200], null],
  mount,
};
