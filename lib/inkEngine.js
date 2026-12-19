/* Client-side "ink" engine: the pen, the hand-written canvas word and the scroll-driven drawing.
   It only attaches to markup rendered by the React components (ids such as #hi, #word, #ink, #pen). */
import { ICONS, INKS } from '../data/content';

export function startInk() {
  let stopped = false, raf = 0;
  const ac = new AbortController();
  const listen = (t, ev, fn, opt) => t.addEventListener(ev, fn, { ...(opt || {}), signal: ac.signal });

/* ============================ HELPERS ============================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const RM = document.documentElement.classList.contains('rm');
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

let inkIdx = 0;
try { const s = parseInt(localStorage.getItem('inkIdx'), 10); if (s >= 0 && s < INKS.length) inkIdx = s; } catch (e) {}
let INK = INKS[inkIdx];
document.documentElement.style.setProperty('--ink-now', INK);

/* ============================ HAND-DRAWN NIB STROKES (canvas) ============================ */
function crSample(pts, step) {
  const out = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  out.push(pts[n - 1]);
  return out;
}
function parsePts(s) { return s.trim().split(/\s+/).map(p => p.split(',').map(Number)); }
function makeStroke(pts) {
  const S = crSample(pts, 1), cum = [0];
  for (let i = 1; i < S.length; i++) {
    const l = Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]);
    const a = S[Math.max(0, i - 3)], b = S[i], c = S[Math.min(S.length - 1, i + 3)];
    let t = Math.abs(Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]));
    if (t > Math.PI) t = 2 * Math.PI - t;
    cum.push(cum[i - 1] + l * (1 + t * 9));
  }
  return { S, cum, total: cum[cum.length - 1] };
}
function strokeAt(st, p) {
  const c = clamp(p) * st.total; let lo = 0, hi = st.cum.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (st.cum[m] <= c) lo = m; else hi = m - 1; }
  const i = lo; if (i >= st.S.length - 1) return { i, pt: st.S[st.S.length - 1] };
  const f = (c - st.cum[i]) / ((st.cum[i + 1] - st.cum[i]) || 1);
  return { i, pt: [lerp(st.S[i][0], st.S[i + 1][0], f), lerp(st.S[i][1], st.S[i + 1][1], f)] };
}
function nibDraw(ctx, S, nib, color, blobs) {
  if (S.length < 1) return;
  const hx = nib / 2 * Math.cos(-Math.PI / 4), hy = nib / 2 * Math.sin(-Math.PI / 4);
  const path = new Path2D();
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], b = S[i], cr = (b[0] - a[0]) * hy - (b[1] - a[1]) * hx;
    const A1 = [a[0] + hx, a[1] + hy], B1 = [b[0] + hx, b[1] + hy], B2 = [b[0] - hx, b[1] - hy], A2 = [a[0] - hx, a[1] - hy];
    const q = cr > 0 ? [A2, B2, B1, A1] : [A1, B1, B2, A2];
    path.moveTo(q[0][0], q[0][1]); path.lineTo(q[1][0], q[1][1]); path.lineTo(q[2][0], q[2][1]); path.lineTo(q[3][0], q[3][1]); path.closePath();
  }
  ctx.fillStyle = color; ctx.strokeStyle = color;
  ctx.fill(path, 'nonzero');
  ctx.lineWidth = 1.6 * (nib > 6 ? 1 : .6); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(S[0][0], S[0][1]); for (let i = 1; i < S.length; i++) ctx.lineTo(S[i][0], S[i][1]); ctx.stroke();
  if (blobs) {
    ctx.beginPath(); ctx.arc(S[0][0], S[0][1], .32 * nib, 0, 7); ctx.fill();
    const e = S[S.length - 1]; ctx.beginPath(); ctx.arc(e[0], e[1], .2 * nib, 0, 7); ctx.fill();
  }
}

/* "portfolio" geometry (760 x 300 box) */
const WORD = {
  main: makeStroke(parsePts('14,212 40,190 62,140 72,116 69,170 64,232 59,284 66,236 71,176 76,146 96,122 122,119 137,142 131,176 107,197 80,192 98,202 130,200 160,178 180,126 160,121 148,150 154,189 178,203 202,189 208,152 196,124 181,122 195,131 222,124 240,106 246,126 263,117 268,146 266,200 284,196 302,166 316,96 322,44 316,108 313,170 319,198 340,202 358,182 376,128 394,62 392,38 378,42 371,84 369,152 366,222 360,282 374,270 381,236 386,206 404,199 426,182 446,124 426,122 414,150 419,189 442,203 465,189 470,152 459,124 445,122 459,131 486,124 506,96 526,56 528,36 515,36 505,66 502,126 502,182 510,200 530,200 548,180 560,148 566,120 564,162 566,196 584,203 604,186 622,124 602,121 590,150 595,189 618,203 641,189 646,152 635,124 621,122 636,130 668,124 700,112')),
  cross: makeStroke(parsePts('296,96 318,92 343,90')),
  dot: makeStroke(parsePts('563,85 566,90 569,95')),
  swoosh: makeStroke(parsePts('700,112 726,140 724,180 706,224 640,248 480,258 300,256 150,250 70,244'))
};
const hp = { main: 0, cross: 0, dot: 0, swoosh: 0 };
let heroInk = INK;
const wordCv = $('#word'), wctx = wordCv.getContext('2d');
function sizeWord() {
  const dpr = Math.min(2, devicePixelRatio || 1), w = wordCv.clientWidth, h = wordCv.clientHeight;
  wordCv.width = Math.round(w * dpr); wordCv.height = Math.round(h * dpr);
  wctx.setTransform(dpr * w / 760, 0, 0, dpr * w / 760, 0, 0);
}
function renderWord() {
  wctx.clearRect(0, 0, 760, 300);
  const part = (st, p, nib, blobs) => { if (p <= 0) return; const r = strokeAt(st, p); const S = st.S.slice(0, r.i + 1); S.push(r.pt); nibDraw(wctx, S, nib, heroInk, blobs); };
  part(WORD.main, hp.main, 13, true); part(WORD.cross, hp.cross, 13, true); part(WORD.dot, hp.dot, 13, false); part(WORD.swoosh, hp.swoosh, 5, true);
}
function wordPt(x, y) { const r = wordCv.getBoundingClientRect(), s = r.width / 760; return { x: r.left + scrollX + x * s, y: r.top + scrollY + y * s }; }
function strokeTip(st, p) { const r = strokeAt(st, p); const q = wordPt(r.pt[0], r.pt[1]); return { x: q.x, y: q.y, l: 0 }; }

/* ============================ SMOOTH PATH HELPERS (SVG) ============================ */
const f1 = n => Math.round(n * 10) / 10;
function crPath(pts) {
  let d = 'M' + f1(pts[0][0]) + ' ' + f1(pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += 'C' + f1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f1(p2[0]) + ' ' + f1(p2[1]);
  }
  return d;
}
function threadPath(from, to, seed, docW) {
  const r = rng(seed), dy = to.y - from.y, L = Math.hypot(to.x - from.x, dy);
  const n = Math.max(2, Math.round(dy / 170)), mid = Math.floor(n / 2), pts = [[from.x, from.y]];
  for (let k = 1; k < n; k++) {
    const t = k / n, sway = (k % 2 ? 1 : -1) * (36 + r() * 34) * Math.sin(Math.PI * t);
    const M = [lerp(from.x, to.x, t) + sway, lerp(from.y, to.y, t) + (r() - .5) * 24];
    pts.push(M);
    if (k === mid && L > 520) { // one little loop-de-loop
      const R = 22, dir = sway > 0 ? -1 : 1;
      for (let j = 1; j <= 8; j++) { const ph = j * Math.PI / 4; pts.push([M[0] + dir * R * Math.sin(ph), M[1] + R * (1 - Math.cos(ph)) + 6 * ph]); }
    }
  }
  if (dy > 90) pts.push([to.x - 58, to.y - 36]);
  pts.push([to.x, to.y]);
  pts.forEach(p => { p[0] = clamp(p[0], 8, docW - 8); });
  return crPath(pts);
}
function circlePts(cx, cy, rx, ry, seed, turns) {
  const r = rng(seed), ph = r() * 6.28, N = Math.round(40 * turns), pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, th = Math.PI + t * turns * Math.PI * 2, w = 1 + .04 * Math.sin(2.7 * th + ph) * Math.min(1, t * 7) + .07 * t;
    pts.push([cx + Math.cos(th) * rx * w, cy + Math.sin(th) * ry * w]);
  }
  return pts;
}
function heartPts(cx, cy, s) {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const t = Math.PI + i / 40 * Math.PI * 2; pts.push([cx + 16 * Math.pow(Math.sin(t), 3) * s, cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s + 2 * s]); }
  return pts;
}

/* ============================ PIECES ============================ */
const inkSvg = $('#ink'), NS = 'http://www.w3.org/2000/svg';
let pieces = [], lastEnd = 0, docW = 0, docH = 0, heroEnd = { x: 0, y: 0 }, curY = 0;

function rect(el) { const r = el.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height, cx: r.left + scrollX + r.width / 2, cy: r.top + scrollY + r.height / 2 }; }

function withReveals(piece, rev) {
  piece.rev = (rev || []).map(([at, ...els]) => ({ at, els, on: null }));
  return piece;
}
function applyReveals(piece, p) {
  piece.rev.forEach(r => { const on = p >= r.at; if (on !== r.on) { r.on = on; r.els.forEach(e => e.classList.toggle('in', on)); } });
}

function makeInk(d, opts = {}) {
  const el = document.createElementNS(NS, 'path');
  const s = opts.s || 1, ox = opts.ox || 0, oy = opts.oy || 0;
  el.setAttribute('d', d);
  if (s !== 1 || ox || oy) el.setAttribute('transform', 'translate(' + ox + ' ' + oy + ') scale(' + s + ')');
  el.setAttribute('stroke-width', 2.6 / s);
  el.style.visibility = 'hidden';
  inkSvg.appendChild(el);
  const len = el.getTotalLength();
  el.style.strokeDasharray = len + ' ' + (len + 1);
  const at = u => { const q = el.getPointAtLength(clamp(u) * len); return { x: q.x * s + ox, y: q.y * s + oy }; };
  const a = at(0), b = at(1);
  const piece = {
    k: 'ink', start: a, end: b, len: len * s, col: false,
    tip: p => { const q = at(p); return { x: q.x, y: q.y, l: 0 }; },
    set(p) {
      if (p > 0 && !this.col) { this.col = true; el.setAttribute('stroke', INK); }
      if (p <= 0) { this.col = false; el.style.visibility = 'hidden'; return; }
      el.style.visibility = 'visible'; el.style.strokeDashoffset = len * (1 - clamp(p));
    }
  };
  const down = Math.max(0, b.y - a.y);
  piece.budget = (down > piece.len * .5) ? down * .88 + 10 : piece.len * .08 + down * .6;
  return withReveals(piece, opts.rev);
}

function makeMove(a, b) {
  const len = dist(a, b);
  return withReveals({ k: 'move', start: a, end: b, len, budget: Math.min(12, len * .06),
    tip: p => { const e = ease(p); return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) - 14 * Math.sin(Math.PI * e), l: 1 }; },
    set() {} });
}

function makeWrite(el, rev) {
  const GAP = 60;
  document.body.classList.add('measure');
  const items = $$('.c', el).map(s => { const r = s.getBoundingClientRect(); return { s, l: r.left + scrollX, r: r.right + scrollX, cx: r.left + r.width / 2 + scrollX, cy: r.top + r.height / 2 + scrollY, h: r.height, on: false }; });
  document.body.classList.remove('measure');
  const lines = [];
  items.forEach(it => { const L = lines[lines.length - 1]; if (L && Math.abs(it.cy - L.cy) < it.h * .5) { L.items.push(it); L.r = Math.max(L.r, it.r); } else lines.push({ items: [it], l: it.l, r: it.r, cy: it.cy, h: it.h }); });
  lines.forEach(L => { L.len = L.r - L.l; L.rad = .13 * L.h; });
  const total = lines.reduce((s, L) => s + L.len, 0) + GAP * (lines.length - 1);
  const pos = (L, d) => { const r = L.rad, th = d / (1.15 * r); return { x: L.l + d - .45 * r * Math.sin(th), y: L.cy + r * Math.cos(th) - .3 * r }; };
  const first = pos(lines[0], 0), lastL = lines[lines.length - 1], last = pos(lastL, lastL.len);
  const piece = {
    k: 'write', start: first, end: last, len: total, budget: total * .17, col: false, lines,
    tip(p) {
      let D = clamp(p) * total;
      for (let i = 0; i < lines.length; i++) {
        const L = lines[i];
        if (D <= L.len) { const q = pos(L, D); return { x: q.x, y: q.y, l: 0 }; }
        D -= L.len;
        if (i < lines.length - 1) {
          if (D <= GAP) { const a = pos(L, L.len), b = pos(lines[i + 1], 0), e = ease(D / GAP); return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) - 12 * Math.sin(Math.PI * e), l: 1 }; }
          D -= GAP;
        }
      }
      return { x: last.x, y: last.y, l: 0 };
    },
    set(p) {
      if (p > 0 && !this.col) { this.col = true; el.style.color = INK; }
      if (p <= 0) this.col = false;
      let D = clamp(p) * total, off = 0;
      lines.forEach(L => {
        const rel = D - off;
        L.items.forEach(it => { const on = p >= 1 || (p > 0 && (rel >= L.len || (rel > 0 && it.cx - L.l <= rel))); if (on !== it.on) { it.on = on; it.s.classList.toggle('on', on); } });
        off += L.len + GAP;
      });
    }
  };
  return withReveals(piece, rev);
}

function build() {
  inkSvg.innerHTML = ''; inkSvg.setAttribute('height', 0); inkSvg.style.height = '0';
  docW = document.documentElement.clientWidth; docH = document.documentElement.scrollHeight;
  inkSvg.setAttribute('width', docW); inkSvg.setAttribute('height', docH); inkSvg.style.width = docW + 'px'; inkSvg.style.height = docH + 'px';
  inkSvg.setAttribute('viewBox', '0 0 ' + docW + ' ' + docH);
  pieces = [];
  heroEnd = wordPt(70, 244);
  let cur = { x: heroEnd.x, y: heroEnd.y };
  const add = pc => {
    if (pc.k !== 'move' && dist(cur, pc.start) > 3) pieces.push(makeMove(cur, pc.start));
    pieces.push(pc); cur = pc.end;
  };
  let seed = 11;
  const toHeading = h => { const L = h.lines[0]; return { x: L.l - 16, y: L.cy }; };
  const thread = (to, rev) => add(makeInk(threadPath(cur, to, seed++, docW), { rev }));

  // ABOUT
  const wAbout = makeWrite($('#h-about'), [[.35, $('#k-about'), $('#about-body')]]);
  thread(toHeading(wAbout)); add(wAbout);
  // PROCESS
  const wProc = makeWrite($('#h-process'), [[.35, $('#k-process')]]);
  thread(toHeading(wProc)); add(wProc);
  $$('.step').forEach((st, i) => {
    const num = $('.num', st), nr = rect(num), cxn = nr.cx, cyn = nr.cy, rx = nr.w / 2 + 6, ry = nr.h / 2 - 8;
    const pts = circlePts(cxn, cyn, rx, ry, 100 + i, 1.12);
    thread({ x: pts[0][0], y: pts[0][1] });
    add(makeInk(crPath(pts)));
    add(makeWrite($('.sname', st), [[.7, $('.sline', st)]]));
    const box = rect($('.iconbox', st));
    ICONS[$('.iconbox', st).dataset.icon].forEach(d => add(makeInk(d, { s: 2, ox: box.l, oy: box.t })));
  });
  // WORK
  const wWork = makeWrite($('#h-work'), [[.35, $('#k-work')]]);
  thread(toHeading(wWork)); add(wWork);
  const wl = wWork.lines[wWork.lines.length - 1], uy = wl.cy + wl.h * .46;
  add(makeInk(crPath([[wl.l - 4, uy], [wl.l + wl.len * .25, uy + 4], [wl.l + wl.len * .55, uy - 2], [wl.r - 20, uy + 3], [wl.r + 6, uy - 1]])));
  $$('.card').forEach(c => {
    const r = rect(c), x = r.r - 66, y = r.t - 34;
    add(makeInk(crPath([[x, y], [x + 12, y + 14], [x + 40, y - 20]]), { rev: [[.3, c]] }));
  });
  // CONTACT
  const wCon = makeWrite($('#h-contact'), [[.35, $('#k-contact')]]);
  thread(toHeading(wCon)); add(wCon);
  const btn = rect($('#mailBtn')), cl = wCon.lines[wCon.lines.length - 1];
  const S = [Math.min(cl.r + 14, docW - 40), cl.cy + 10], E = [btn.l + btn.w * .78, btn.t - 16];
  const arrow = makeInk(crPath([S, [S[0] + 34, S[1] + 40], [lerp(S[0], E[0], .6) + 26, lerp(S[1], E[1], .55)], E]));
  add(arrow);
  const ap = arrow.tip(.97), ang = Math.atan2(E[1] - ap.y, E[0] - ap.x);
  const hd = a => [E[0] - 17 * Math.cos(ang + a), E[1] - 17 * Math.sin(ang + a)];
  add(makeInk('M' + f1(hd(.5)[0]) + ' ' + f1(hd(.5)[1]) + 'L' + f1(E[0]) + ' ' + f1(E[1]) + 'L' + f1(hd(-.5)[0]) + ' ' + f1(hd(-.5)[1])));
  const cp = circlePts(btn.cx, btn.cy, btn.w / 2 + 18, btn.h / 2 + 14, 77, 1.12);
  add(makeInk(crPath(cp)));
  const hs = rect($('#heartSlot'));
  add(makeInk(crPath(heartPts(hs.cx, hs.cy, 1.6)), { rev: [[.2, $('#contactLinks')]] }));
  // seal
  const sr = rect($('#sealSlot')), sealEl = $('#seal');
  const seal = { k: 'seal', start: { x: sr.cx, y: sr.cy }, end: { x: sr.cx, y: sr.cy }, len: 40, budget: 40,
    tip: () => ({ x: sr.cx + 40, y: sr.cy - 20, l: 1 }),
    set(p) {
      if (p <= 0) { sealEl.style.opacity = 0; return; }
      const q = clamp(p / .8), bounce = p < .8 ? 0 : Math.sin((p - .8) / .2 * Math.PI) * .05;
      const sc = 1 + .3 * (1 - ease(q)) + bounce;
      sealEl.style.opacity = clamp(q * 2); sealEl.style.transform = 'scale(' + sc.toFixed(3) + ') rotate(-9deg)';
    } };
  add(withReveals(seal, []));

  // virtual line
  let prev = -1e9;
  pieces.forEach((p, i) => {
    p.vs = Math.max(prev, p.start.y - 60);
    // a lifted move travels across the whole gap to the next piece, so the pen is never parked far off-screen
    if (p.k === 'move' && pieces[i + 1]) p.budget = Math.max(p.budget, pieces[i + 1].start.y - 60 - p.vs);
    p.ve = p.vs + p.budget; prev = p.ve; p.p = -1;
  });
  lastEnd = prev;
}

/* ============================ PEN ============================ */
const penEl = $('#pen');
const pen = { x: innerWidth + 200, y: 140, lift: 1, tilt: 0, vx: 0 };
function movePen(t) {
  if (!t) return;
  const tx = t.x - scrollX, ty = t.y - scrollY, px = pen.x;
  pen.x += (tx - pen.x) * .55; pen.y += (ty - pen.y) * .55;
  pen.vx += ((pen.x - px) - pen.vx) * .3;
  pen.tilt += (clamp(pen.vx * .55, -9, 9) - pen.tilt) * .3;
  pen.lift += (t.l - pen.lift) * .25;
  const w = penEl.offsetWidth, h = penEl.offsetHeight, L = pen.lift;
  penEl.style.transform = 'translate(' + (pen.x - w / 2).toFixed(1) + 'px,' + (pen.y - h - 12 * L).toFixed(1) + 'px) rotate(' + (32 + pen.tilt).toFixed(2) + 'deg)';
  penEl.style.filter = 'drop-shadow(' + (2 + 10 * L).toFixed(1) + 'px ' + (3 + 16 * L).toFixed(1) + 'px ' + (3 + 9 * L).toFixed(1) + 'px rgba(20,20,40,' + (.36 - .18 * L).toFixed(2) + '))';
}

/* scroll -> pen */
function updateScroll() {
  const sy = scrollY, vh = innerHeight, max = docH - vh;
  if (sy < 2) curY = sy;
  else { const tail = lastEnd - (max - 20 - sy) * 2.5, T = Math.max(sy + .62 * vh, tail); curY += (T - curY) * .22; }
  for (const pc of pieces) {
    const p = clamp((curY - pc.vs) / pc.budget);
    if (p !== pc.p) { pc.p = p; pc.set(p); applyReveals(pc, p); }
  }
  let i = pieces.findIndex(pc => pc.p < 1);
  if (i === -1) { const l = pieces[pieces.length - 1]; return { x: l.end.x, y: l.end.y, l: 1 }; }
  if (pieces[i].p > 0) { const t = pieces[i].tip(pieces[i].p); return t; }
  const q = i > 0 ? pieces[i - 1].end : heroEnd; return { x: q.x, y: q.y, l: 1 };
}

/* ============================ INTRO ============================ */
let introT0 = 0, intro = null, mode = RM ? 'static' : 'wait', dip = null;
const fades = () => ['#nav', '#headline', '#subline', '#heroBtns', '#hint', '#bottle'].map(s => $(s));
function startIntro(now) {
  const hiW = makeWrite($('#hi'));
  heroInk = INK;
  const mv = (a, b, u) => { const e = ease(u); return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e) - 28 * Math.sin(Math.PI * e), l: 1 }; };
  const W = (x, y) => wordPt(x, y);
  const m0 = W(...WORD.main.S[0]), c0 = W(...WORD.cross.S[0]), c1 = W(...WORD.cross.S[WORD.cross.S.length - 1]), d0 = W(...WORD.dot.S[0]), d1 = W(...WORD.dot.S[WORD.dot.S.length - 1]), s0 = W(...WORD.swoosh.S[0]);
  const mEnd = W(...WORD.main.S[WORD.main.S.length - 1]);
  const from = { x: scrollX + innerWidth + 160, y: hiW.start.y - 70 };
  const steps = [
    { d: .7, f: u => mv(from, hiW.start, u) },
    { d: 1.1, f: u => { hiW.set(u); return hiW.tip(u); } },
    { d: .45, f: u => mv(hiW.end, m0, u) },
    { d: 3.3, f: u => { hp.main = u; return strokeTip(WORD.main, u); } },
    { d: .2, f: u => mv(mEnd, c0, u) },
    { d: .35, f: u => { hp.cross = u; return strokeTip(WORD.cross, u); } },
    { d: .18, f: u => mv(c1, d0, u) },
    { d: .12, f: u => { hp.dot = u; return strokeTip(WORD.dot, u); } },
    { d: .2, f: u => mv(d1, s0, u) },
    { d: 1, f: u => { hp.swoosh = u; return strokeTip(WORD.swoosh, u); } }
  ];
  let acc = 0; steps.forEach(s => { s.t0 = acc; acc += s.d; });
  intro = { steps, total: acc, t0: now, hiW }; introT0 = performance.now();
}
function runIntro(now) {
  const t = (now - intro.t0) / 1000; let tip = null;
  for (const s of intro.steps) { const u = clamp((t - s.t0) / s.d); if (u > 0 || t >= s.t0) { const r = s.f(u); if (u > 0) tip = r; } }
  renderWord();
  if (t >= intro.total) { endIntro(false); return { x: heroEnd.x, y: heroEnd.y, l: 1 }; }
  return tip;
}
function endIntro(instant) {
  if (!intro) return;
  const hiW = intro.hiW; intro = null;
  hiW.set(1); hp.main = hp.cross = hp.dot = hp.swoosh = 1; renderWord();
  fades().forEach((el, i) => setTimeout(() => el.classList.add('in'), instant ? 0 : i * 140));
  mode = 'scroll';
}

/* ============================ INK BOTTLE ============================ */
function mouthPt() { const r = $('#mouth').getBoundingClientRect(); return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY }; }
function startDip(now) {
  if (dip || mode !== 'scroll') return;
  dip = { t0: now, from: { x: pen.x + scrollX, y: pen.y + scrollY }, changed: false, dropped: false };
}
function runDip(now) {
  const t = (now - dip.t0) / 1000, m = mouthPt(), above = { x: m.x, y: m.y - 70 }, inside = { x: m.x, y: m.y + 7 };
  let tip;
  if (t < .45) { const e = ease(t / .45); tip = { x: lerp(dip.from.x, above.x, e), y: lerp(dip.from.y, above.y, e), l: 1 }; }
  else if (t < .8) { const e = ease((t - .45) / .35); tip = { x: m.x, y: lerp(above.y, inside.y, e), l: 0 }; }
  else if (t < 1.1) { tip = { x: inside.x, y: inside.y, l: 0 }; if (!dip.changed) { dip.changed = true; changeInk(); } }
  else if (t < 1.5) { const e = ease((t - 1.1) / .4); tip = { x: m.x, y: lerp(inside.y, above.y, e), l: 1 }; }
  else {
    if (!dip.dropped) { dip.dropped = true; dropFall(m.x, above.y + 8); }
    if (t > 1.6) { dip = null; return null; }
    tip = { x: above.x, y: above.y, l: 1 };
  }
  return tip;
}
function changeInk() {
  inkIdx = (inkIdx + 1) % INKS.length; INK = INKS[inkIdx];
  document.documentElement.style.setProperty('--ink-now', INK);
  try { localStorage.setItem('inkIdx', inkIdx); } catch (e) {}
  const r = $('#ripple'); r.classList.remove('go'); void r.getBoundingClientRect(); r.classList.add('go');
}
function dropFall(x, y) {
  const d = document.createElement('div'); d.className = 'drop'; d.style.background = INK; d.style.left = (x - 4) + 'px'; d.style.top = y + 'px';
  document.body.appendChild(d);
  const a = d.animate([{ transform: 'translateY(0) scale(.6)', opacity: 1 }, { transform: 'translateY(70px) scale(1)', opacity: 0 }], { duration: 650, easing: 'ease-in' });
  a.onfinish = () => d.remove();
}
listen($('#bottle'), 'click', () => { if (intro) endIntro(true); requestAnimationFrame(t => startDip(t)); });

/* ============================ DRAW ON THE HERO ============================ */
const hero = $('#top'), doodleCv = $('#doodle'), dctx = doodleCv.getContext('2d');
const finePtr = matchMedia('(pointer:fine)').matches;
let doodles = [], drawing = null, hover = { on: false, x: 0, y: 0 };
function sizeDoodle() {
  const dpr = Math.min(2, devicePixelRatio || 1), w = hero.clientWidth, h = hero.clientHeight;
  doodleCv.width = Math.round(w * dpr); doodleCv.height = Math.round(h * dpr);
  dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  doodles.forEach(s => nibDraw(dctx, s.pts, 8, s.col, true));
}
function heroXY(e) { const r = hero.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
if (finePtr) {
  listen(hero, 'pointerdown', e => {
    if (e.pointerType === 'touch' || mode !== 'scroll' || dip || e.button !== 0 || e.target.closest('a,button')) return;
    e.preventDefault(); drawing = { pts: [heroXY(e)], col: INK }; doodles.push(drawing); $('#clear').classList.add('show');
  });
  listen(hero, 'pointermove', e => {
    hover.on = e.pointerType !== 'touch'; hover.x = e.clientX; hover.y = e.clientY;
    if (drawing) { const p = heroXY(e); const last = drawing.pts[drawing.pts.length - 1]; if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 1.5) { nibDraw(dctx, crSample([last, p], 1), 8, drawing.col, false); drawing.pts.push(p); } }
  });
  listen(hero, 'pointerleave', () => { hover.on = false; drawing = null; });
  listen(window, 'pointerup', () => { if (drawing) { const S = drawing.pts; drawing.pts = S.length > 2 ? crSample(S, 1) : S; drawing = null; } });
  listen($('#clear'), 'click', () => { doodles = []; dctx.clearRect(0, 0, doodleCv.width, doodleCv.height); $('#clear').classList.remove('show'); });
}

/* ============================ MAIN LOOP ============================ */
function frame(now) {
  if (stopped) return;
  raf = requestAnimationFrame(frame);
  $('#nav').classList.toggle('scrolled', scrollY > 20);
  if (mode === 'wait' || mode === 'static') return;
  let tgt;
  if (dip) tgt = runDip(now);
  else if (intro) tgt = runIntro(now);
  else {
    tgt = updateScroll();
    if (hover.on && scrollY < 40) tgt = { x: hover.x + scrollX, y: hover.y + scrollY, l: drawing ? 0 : 1 };
  }
  movePen(tgt);
}

function finishAll() {
  // reduced motion: everything visible and already written
  hp.main = hp.cross = hp.dot = hp.swoosh = 1; heroInk = INK; renderWord();
  $$('.c').forEach(c => c.classList.add('on'));
  $$('.fade,.reveal').forEach(e => e.classList.add('in'));
  pieces.forEach(p => { p.set(1); applyReveals(p, 1); });
}

let rzT;
function rebuild() { build(); if (RM) { finishAll(); } else { pieces.forEach(p => p.p = -1); } }
listen(window, 'resize', () => { clearTimeout(rzT); rzT = setTimeout(() => { sizeWord(); renderWord(); sizeDoodle(); rebuild(); }, 150); });
['wheel', 'touchmove', 'keydown'].forEach(ev => listen(window, ev, () => { if (intro) endIntro(true); }, { passive: true }));
listen(window, 'scroll', () => { if (intro && scrollY > 2 && performance.now() - introT0 > 400) endIntro(true); }, { passive: true });

async function init() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo({ top: 0, left: 0, behavior: 'instant' });
  const fam = getComputedStyle($('#hi')).fontFamily, serif = getComputedStyle($('#headline')).fontFamily, sans = getComputedStyle(document.body).fontFamily;
  const fontsOK = Promise.all(['600 40px ' + fam, '700 40px ' + fam, '400 40px ' + serif, 'italic 400 40px ' + serif, '500 17px ' + sans].map(f => document.fonts.load(f).catch(() => {})));
  await Promise.race([fontsOK.then(() => document.fonts.ready), new Promise(r => setTimeout(r, 3000))]);
  if (stopped) return;
  sizeWord(); sizeDoodle(); build();
  if (RM) { finishAll(); mode = 'static'; return; }
  scrollTo({ top: 0, left: 0, behavior: 'instant' });
  requestAnimationFrame(now => { mode = 'scroll'; startIntro(now); });
}
raf = requestAnimationFrame(frame);
init();
window.__ink = { get pieces() { return pieces; }, pen, get mode() { return mode; }, endIntro, get curY() { return curY; } };

  return () => {
    stopped = true; ac.abort(); cancelAnimationFrame(raf); clearTimeout(rzT);
    document.querySelectorAll('.drop').forEach(d => d.remove());
  };
}
