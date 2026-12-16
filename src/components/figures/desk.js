// Plain JavaScript, in the format the Hairline tools build and check.
import { HL } from "./engine";

/**
 * Desk: a laptop open on a mat with code on its screen, a headset standing
 * beside it and a mug in front. Over the laptop, the line of code under the
 * pointer comes off the glass and its neighbours follow, less the further away.
 * Over the headset or the mug, that thing lifts. At rest one line of code is
 * the bright mark. The slider is how far things come away.
 */
const {
  Cam, circ, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run,
  spring, stepS, tdone, tset, tval, tween, mk, pointer, put, register, disposer, solid,
} = HL;

const MAT = [0, 0, 182, 116], LX = 14, LW = 98, HINGE = 40, DEEP = 62, THICK = 4, LID = 66, LEAN = 14;
const HEAD = { x: 146, y: 34, half: 17, cup: 10.5, arch: 36 }, MUG = { x: 150, y: 88, r: 10.5, h: 21 };
// each line of code: its indent, then the widths of its words
const CODE = [[0, 12, 20], [5, 9, 14, 10], [5, 24, 7], [10, 8, 18, 13], [10, 30], [5, 11, 8], [0, 7], [0, 16, 11, 9]];
const ROW = 6.1, FIRST = 52, LIT = 3, FALL = [1, 0.45, 0.16];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let out = value, pick = "", line = -1;
  const C = Cam(45, 0.5, 1.74);
  fit(C, [[0, 0, 0], [0, 116, -4], [182, 116, -4], [182, 0, 0], [LX, 24, 70], [HEAD.x, HEAD.y, 66]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const [mat, matIn] = rings(...MAT, 12, 1.8);
  put(solid(g), prism(P, front, mat, matIn, -4, 0));

  // the lid leans back from the hinge: u runs across it, v up it, o out of the glass
  const s = Math.sin(rad(LEAN)), c = Math.cos(rad(LEAN));
  const lid = (u, v, o) => P(LX + u, HINGE - v * s + o * c, THICK + v * c + o * s);
  const onLid = (ring, o) => ring.map((q) => lid(q.u, q.v, o));
  const shell = rrect(0, 0, LW, LID, 5, 6), glass = rrect(4, 5, LW - 4, LID - 4, 2.4, 5);
  mk("path", { d: poly(hull(onLid(shell, -2.6).concat(onLid(shell, 0)))), class: "sil" }, g);
  mk("path", { d: poly(onLid(glass, 0)), class: "nf" }, g);

  // the deck: keys in four rows, a space bar and a trackpad
  const [deck, deckIn] = rings(LX, HINGE, LX + LW, HINGE + DEEP, 5, 1.6);
  put(solid(g), prism(P, front, deck, deckIn, 0, THICK));
  const flat = (x0, y0, x1, y1, r) => poly(ringAt(P, rrect(x0, y0, x1, y1, r, 3), THICK));
  let keys = "";
  for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) keys += flat(LX + 8 + k * 7.5, HINGE + 6 + r * 6.6, LX + 14 + k * 7.5, HINGE + 11 + r * 6.6, 1.2);
  mk("path", { d: keys + flat(LX + 30.5, HINGE + 32.4, LX + 66.5, HINGE + 37.4, 1.2), class: "lo" }, g);
  mk("path", { d: flat(LX + 34, HINGE + 41.5, LX + 64, HINGE + 57, 2.4) }, g);

  // the code, on springs; it hangs in front of the glass, so it is painted after the deck
  const rows = CODE.map(([pad, ...words], i) => {
    const v = FIRST - i * ROW;
    let u = 11 + pad * 1.4;
    const bars = words.map((w) => { const bar = rrect(u, v, u + w, v + 2.7, 1.3, 3); u += w + 3.4; return bar; });
    return { bars, el: mk("path", {}, g), sp: spring(0, { eps: 0.03 }), drawn: NaN };
  });

  // the headset: a band arching over two cups, and a boom out to its microphone
  const headG = mk("g", {}, g), headUp = tween(0);
  const back = mk("path", { class: "sil" }, headG), fill = mk("path", { class: "fo" }, headG), edges = mk("path", { class: "nf sil" }, headG), face = mk("path", { class: "sil" }, headG);
  const cups = [solid(headG), solid(headG)], boom = mk("path", { class: "nf sil" }, headG), mic = mk("path", { class: "sil" }, headG);
  const arc = (r, n = 30) => Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return { x: Math.cos(a) * r, z: Math.sin(a) * (r + HEAD.arch - HEAD.half - 4), see: Math.cos(a) * 0.61 + Math.sin(a) * 0.5 > 0 };
  });
  const outer = arc(HEAD.half + 2.4), inner = arc(HEAD.half - 1.6);
  function drawHead(z) {
    const at = (p, y) => P(HEAD.x + p.x, HEAD.y + y, z + 14 + p.z);
    const loop = (y) => poly([...outer.map((p) => at(p, y)), ...inner.slice().reverse().map((p) => at(p, y))]);
    const quads = (a) => a.slice(1).map((p, i) => poly([at(a[i], -4), at(p, -4), at(p, 4), at(a[i], 4)])).join("");
    back.setAttribute("d", loop(-4));
    fill.setAttribute("d", quads(outer) + quads(inner));
    edges.setAttribute("d", open(outer.filter((p) => p.see).map((p) => at(p, -4))) + open(inner.filter((p) => !p.see).map((p) => at(p, -4))));
    face.setAttribute("d", loop(4));
    // a cup is a disc on its side: it turns about x, so its ring lies in y and z
    const disc = (x, r) => circ(r, 28).map((q) => P(HEAD.x + x, HEAD.y + q.u, z + HEAD.cup + 0.5 + q.v));
    [-HEAD.half, HEAD.half - 4].forEach((x, i) => put(cups[i], { sil: poly(hull(disc(x, HEAD.cup).concat(disc(x + 7.5, HEAD.cup)))), crease: poly(disc(x + 7.5, HEAD.cup - 2.6)) }));
    const tip = [HEAD.x + HEAD.half + 2, HEAD.y + 31, z + 5], path = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14; path.push(P(HEAD.x + HEAD.half + 4 - 2 * t, HEAD.y + 5 + 25 * t, z + 9 - 4 * t * t)); }
    boom.setAttribute("d", open(path));
    mic.setAttribute("d", poly(hull(circ(2.8, 14).flatMap((q) => [P(tip[0] + q.u, tip[1] - 3 + q.v * 0.6, tip[2]), P(tip[0] + q.u, tip[1] + 4 + q.v * 0.6, tip[2])]))));
  }

  // the mug: its handle first, so the body covers where it joins
  const mugG = mk("g", {}, g), mugUp = tween(0), handle = mk("path", { class: "sil" }, mugG), hole = mk("path", {}, mugG), mug = solid(mugG), rim = mk("path", { class: "nf" }, mugG);
  const wall = circ(MUG.r, 30).map((q) => ({ ...q, u: q.u + MUG.x, v: q.v + MUG.y })), lip = circ(MUG.r - 1.8, 30).map((q) => ({ ...q, u: q.u + MUG.x, v: q.v + MUG.y }));
  function drawMug(z) {
    const ear = (r, h) => Array.from({ length: 19 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 18, d = (MUG.r - 1 + r * Math.cos(a)) * 0.707; return P(MUG.x + d, MUG.y - d, z + MUG.h / 2 + h * Math.sin(a)); });
    handle.setAttribute("d", poly(ear(9, 7.5)));
    hole.setAttribute("d", poly(ear(5.8, 4.6)));
    put(mug, { sil: poly(hull(ringAt(P, wall, z).concat(ringAt(P, wall, z + MUG.h)))), crease: open(ringAt(P, run(wall, front), z + 2.4)) });
    rim.setAttribute("d", poly(ringAt(P, wall, z + MUG.h)) + poly(ringAt(P, lip, z + MUG.h)));
  }

  const B = register(stage, (dt, now) => {
    let moving = !tdone(headUp, now) || !tdone(mugUp, now);
    for (const r of rows) {
      if (stepS(r.sp, dt)) moving = true;
      if (r.sp.x === r.drawn) continue;
      r.drawn = r.sp.x;
      r.el.setAttribute("d", r.bars.map((b) => poly(onLid(b, r.sp.x))).join(""));
    }
    drawHead(tval(headUp, now));
    drawMug(tval(mugUp, now));
    return moving;
  });
  bag.add(B.unregister);

  // the pick reads resting places only: the lid's plane for a line, a fixed middle for the rest
  const o = lid(0, 0, 0), eu = lid(1, 0, 0).map((v, i) => v - o[i]), ev = lid(0, 1, 0).map((v, i) => v - o[i]), det = eu[0] * ev[1] - eu[1] * ev[0];
  const spots = { headset: P(HEAD.x, HEAD.y, 24), mug: P(MUG.x, MUG.y, MUG.h / 2) };
  const near = (k, p) => Math.hypot(p[0] - spots[k][0], p[1] - spots[k][1]);
  function aim(p) {
    pick = !p ? "" : near("headset", p) < 56 ? "headset" : near("mug", p) < 42 ? "mug" : "code";
    if (pick === "code") {
      const x = p[0] - o[0], y = p[1] - o[1], v = (eu[0] * y - eu[1] * x) / det;
      line = Math.min(CODE.length - 1, Math.max(0, Math.round((FIRST + 1.3 - v) / ROW)));
    } else line = -1;
    const now = performance.now(), lit = pick ? line : LIT;
    rows.forEach((r, i) => {
      r.sp.t = line < 0 ? 0 : out * 1.35 * (FALL[Math.abs(i - line)] || 0);
      r.el.setAttribute("class", i === lit ? "hi" : "");
    });
    tset(headUp, pick === "headset" ? out : 0, now, 0);
    tset(mugUp, pick === "mug" ? out : 0, now, 0);
    for (const e of [edges, face, boom, mic, ...cups.map((k) => k.sil)]) e.classList.toggle("hi", pick === "headset");
    for (const e of [handle, mug.sil]) e.classList.toggle("hi", pick === "mug");
    read.textContent = !pick ? "rest" : pick === "code" ? `line ${line + 1}` : pick;
    B.wake();
  }
  aim(null);
  bag.add(pointer(stage, { move: aim, leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { out = v; B.wake(); }, destroy: bag.dispose };
}

export const desk = {
  name: "desk",
  means: "A desk with a laptop, a headset and a mug: lines of code come off the screen, and what you reach for lifts.",
  rules: [1, 3, 4, 8],
  range: [6, 11, 16],
  tour: [[150, 90], [160, 125], [300, 178], null],
  mount,
};
