// Plain JavaScript, in the format the Hairline tools build and check.
import { HL } from "./engine";

/**
 * Graduate: three books in an uneven stack with a graduation cap on top. The
 * pointer's height picks a book, or the cap; everything above it lifts away,
 * staggered upwards from the pick. At rest the cap's button is the bright mark.
 * The slider is how far the stack opens.
 */
const {
  Cam, facing, fit, open, poly, hull, proj, prism, ringAt, rings, rrect, run, seg, circ,
  tdone, tset, tval, tween, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

// x0, y0, x1, y1, height: each book sits a little askew of the one below it
const BOOKS = [[0, 2, 92, 70, 15], [7, -3, 91, 61, 12], [1, 4, 80, 64, 14]];
const CX = 43, CY = 33, HALF = 41, STEP = 45;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gap = value, act = -1;
  const C = Cam(45, 0.5, 1.68);
  fit(C, [[0, 70, 0], [92, 2, 0], [92, 70, 0], [CX - HALF, CY - HALF, 96], [CX, CY, 90]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const items = [];
  let z = 0;
  for (const [x0, y0, x1, y1, h] of BOOKS) {
    const [ring, inner] = rings(x0, y0, x1, y1, 3, 1.8), el = solid(g);
    // the spine's two bands on the left face, and the pages between the covers on the right one
    items.push({ el, z0: z, h, ring, inner, x0, y0, x1, y1, pages: mk("path", { class: "nf lo" }, el.g), bands: mk("path", { class: "nf" }, el.g), up: tween(0) });
    z += h;
  }
  const capG = mk("g", {}, g);
  const band = solid(capG), board = solid(capG), cord = mk("path", { class: "nf" }, capG), tuft = mk("path", {}, capG), button = flatDot(capG, C, 2.2, "dot");
  const skull = circ(23, 24).map((q) => ({ ...q, u: q.u + CX, v: q.v + CY })), brow = circ(20, 24).map((q) => ({ ...q, u: q.u + CX, v: q.v + CY }));
  const lid = rrect(CX - HALF, CY - HALF, CX + HALF, CY + HALF, 2, 4), lidIn = rrect(CX - HALF + 2, CY - HALF + 2, CX + HALF - 2, CY + HALF - 2, 1, 4);
  const cap = { z0: z, h: 18, up: tween(0) };
  items.push(cap);

  function drawBook(b, dz) {
    const lo = b.z0 + dz, hi = lo + b.h;
    put(b.el, prism(P, front, b.ring, b.inner, lo, hi));
    b.pages.setAttribute("d", [0.2, 0.5, 0.8].map((t, k) => seg(P(b.x1, b.y0 + (k === 1 ? 7 : 4), lo + b.h * t), P(b.x1, b.y1 - 4, lo + b.h * t))).join(""));
    b.bands.setAttribute("d", [0.14, 0.2, 0.8, 0.86].map((t) => { const x = b.x0 + (b.x1 - b.x0) * t; return seg(P(x, b.y1, lo + 1.5), P(x, b.y1, hi - 1.5)); }).join(""));
  }
  function drawCap(dz) {
    const lo = cap.z0 + dz, top = lo + 13;
    put(band, { sil: poly(hull(ringAt(P, skull, lo).concat(ringAt(P, brow, top)))), crease: open(ringAt(P, run(skull, front), lo + 2.5)) });
    put(board, { sil: poly(hull(ringAt(P, lid, top).concat(ringAt(P, lid, top + 2.6)))), crease: open(ringAt(P, run(lidIn, front), top + 2.6)) });
    // the tassel runs from the button over the right edge and hangs
    const edge = P(CX + HALF, CY + 12, top + 2.6), end = P(CX + HALF + 0.6, CY + 12, top - 15);
    cord.setAttribute("d", open([P(CX, CY, top + 2.6), edge, end]));
    tuft.setAttribute("d", poly([[end[0] - 1.6, end[1]], [end[0] + 1.6, end[1]], [end[0] + 3.4, end[1] + 13], [end[0] - 3.4, end[1] + 13]]));
    place(button, P(CX, CY, top + 2.6));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    items.forEach((b, i) => { const v = tval(b.up, now); (i < 3 ? drawBook : (_b, d) => drawCap(d))(b, v); if (!tdone(b.up, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // the pick reads each item's resting middle, which never moves
  const mids = items.map((b) => P(CX, CY + 20, b.z0 + b.h / 2)[1]);
  function pick(a) {
    const now = performance.now(), from = a < 0 ? Math.max(act, 0) : a;
    act = a;
    // the cap has nothing above it, so picking it raises the cap itself
    items.forEach((b, i) => tset(b.up, a >= 0 && (i > a || (a === 3 && i === 3)) ? gap : 0, now, Math.abs(i - from) * STEP));
    items.forEach((b, i) => { if (i < 3) b.el.sil.classList.toggle("hi", i === a); });
    board.sil.classList.toggle("hi", a === 3);
    band.sil.classList.toggle("hi", a === 3);
    button.setAttribute("class", a < 0 || a === 3 ? "dot" : "dot m");
    read.textContent = a < 0 ? "rest" : a === 3 ? "cap" : `book ${a + 1}`;
    B.wake();
  }
  const hit = (y) => mids.reduce((best, m, i) => (Math.abs(m - y) < Math.abs(mids[best] - y) ? i : best), 0);
  bag.add(pointer(stage, { move: (p) => { const a = hit(p[1]); if (a !== act) pick(a); }, leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { gap = v; if (act >= 0) pick(act); }, destroy: bag.dispose };
}

export const graduate = {
  name: "graduate",
  means: "A graduation cap on a stack of books: the pointer picks a book, and everything above it lifts away.",
  rules: [1, 2, 5, 9],
  range: [10, 20, 28],
  tour: [[200, 240], [200, 205], [200, 110], null],
  mount,
};
