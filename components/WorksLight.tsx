import React, { useEffect, useRef } from 'react';
import { useIntroReady } from './IntroContext';

// Works entry: the light wheel of the Madde light study, as a menu. A sun sits in the bottom-left corner and
// light rays leave it; three dark corridors between the rays carry the three parts of the work. Each word
// grows out of the sun letter by letter ("narrow at the source") and runs to the edge of the page, so every
// corridor is as wide as its word needs. Hovering a corridor springs it open and pushes the rays aside;
// choosing one draws the rays and letters back into the sun before onSelect runs.
// Thin RGB slivers on the edges come from the light study: coloured copies drawn a step around the sun.

export interface LightPart { id: string; label: string }

interface Props {
  parts: LightPart[];           // the longest word is given the longest corridor
  dark: boolean;
  onSelect: (id: string) => void;
  ariaLabel: string;
}

const D2R = Math.PI / 180;
const LAYERS = [                 // drawn outer to inner; k: step around the sun (+ is counter-clockwise)
  { col: '#2430FF', k: 2 }, { col: '#FF2020', k: -2 }, { col: '#1EE4FF', k: 1 }, { col: '#FFE620', k: -1 }, { col: '', k: 0 }];
const LO = 4, HI = 86;                       // the three corridors sit between these angles (degrees up from the horizontal)
const HW_MIN = 4.5, HW_MAX = 12;             // half width a word may take (degrees)
const M_REST = 0.8, M_ON = 3.2, M_OFF = 0.3; // dark margin each side of a word: at rest, hovered, while another is hovered
const FILL = 0.66, CAP = 0.727, TRACK = -0.012;   // cap height as a share of corridor width; Inter cap height / em; tracking (em)
const FONT = '"Inter", "Helvetica Neue", Arial, sans-serif';

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const inOut = (u: number) => { u = c01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const outC = (u: number) => 1 - Math.pow(1 - c01(u), 3);
const backOut = (u: number) => { u = c01(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

class Tween {
  a: number; b: number; t0 = -1e9; d = 0.5; e: (u: number) => number;
  constructor(v: number, e: (u: number) => number) { this.a = v; this.b = v; this.e = e; }
  to(b: number, t: number, d: number) { if (b === this.b) return; this.a = this.v(t); this.b = b; this.t0 = t; this.d = d; }
  v(t: number) { return this.a + (this.b - this.a) * this.e((t - this.t0) / this.d); }
}

// rays filling an arc: [start, end] as shares of the arc, wide and thin rays in turn; edge gaps stay small
function rayPattern(seed: number, n: number) {
  const w: { ray: boolean; w: number }[] = [{ ray: false, w: 0.22 }];
  for (let j = 0; j < n; j++) {
    const wide = (j + seed) % 2 === 0;
    w.push({ ray: true, w: wide ? 1.0 + 0.7 * rnd(seed * 31 + j) : 0.22 + 0.3 * rnd(seed * 17 + j) });
    w.push({ ray: false, w: j === n - 1 ? 0.22 : 0.45 + 0.5 * rnd(seed * 7 + j) });
  }
  const sum = w.reduce((s, x) => s + x.w, 0);
  const out: [number, number][] = []; let p = 0;
  for (const x of w) { if (x.ray) out.push([p / sum, (p + x.w) / sum]); p += x.w; }
  return out;
}
const PAT = [rayPattern(2, 2), rayPattern(1, 2), rayPattern(3, 26)];   // between corridors 0-1, 1-2, and all the way round

type Letter = { ch: string; r: number; s: number };
type Corridor = { a: number; hw: number; part: number; letters: Letter[] };

export const WorksLight: React.FC<Props> = ({ parts, dark, onSelect, ariaLabel }) => {
  const canRef = useRef<HTMLCanvasElement>(null);
  const ready = useIntroReady();   // on a first visit the opening loader covers the page: start once it is gone
  const live = useRef({ ready, dark, onSelect, parts, hover: -1, select: (_pi: number) => {}, hoverPart: (_pi: number) => {} });
  live.current.ready = ready; live.current.dark = dark; live.current.onSelect = onSelect; live.current.parts = parts;

  useEffect(() => {
    const cv = canRef.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let T0 = -1;
    const now = () => {                          // reduced motion: everything already settled
      if (reduce) return 1e6;
      if (!live.current.ready) return -1;
      if (T0 < 0) T0 = performance.now() / 1000;
      return performance.now() / 1000 - T0;
    };
    let W = 0, H = 0, raf = 0, exitAt = -1, chosen = -1, done = false, kick = -1e9, lastHover = -1;
    let cor: Corridor[] = [];
    const margin = [0, 1, 2].map(() => new Tween(M_REST, backOut));

    const adv: Record<string, number> = {};
    const measure = () => {
      ctx.font = `900 100px ${FONT}`;
      for (const p of live.current.parts) for (const ch of p.label) adv[ch] = ctx.measureText(ch).width / 100 + TRACK;
    };

    const geo = () => {
      const g = Math.max(36, Math.min(140, Math.min(W, H) * 0.115));   // sun radius
      const pad = g * 0.45;
      return { g, cx: pad + g, cy: H - pad - g, R0: g * 1.12 };
    };
    // distance from the sun to the canvas edge along angle a (degrees, up from the horizontal)
    const reach = (a: number) => {
      const { cx, cy } = geo(); const c = Math.cos(a * D2R), s = Math.sin(a * D2R);
      return Math.min(c > 1e-3 ? (W - cx) / c : 1e9, s > 1e-3 ? cy / s : 1e9);
    };
    // letters of a word along a corridor: log-polar, each letter's size grows with its distance from the sun
    const run = (label: string, k: number, rStart: number, sp = 0) => {   // sp: extra letter spacing (em)
      let r = rStart; const out: Letter[] = [];
      [...label].forEach((ch, i) => {
        const a = adv[ch] ?? 0.7, s = k * r / (1 - k * a / 2);
        out.push({ ch, r: r + a * s / 2, s }); r += a * s;
        if (i < label.length - 1) r *= 1 + k * sp;                     // the gap grows with the letters
      });
      return { out, end: r };
    };
    // the corridor a word needs to run from the sun to the edge
    const fit = (label: string, a: number) => {
      const { g, R0 } = geo(), rStart = R0 + g * 0.08, room = reach(a) * 0.93;
      const kOf = (hw: number) => FILL * 2 * Math.sin(hw * D2R) / CAP;
      let lo = 0, hi = kOf(HW_MAX);
      if (run(label, hi, rStart).end > room) { for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (run(label, m, rStart).end > room) hi = m; else lo = m; } hi = lo; }
      const hw = Math.max(HW_MIN, Math.asin(Math.min(1, hi * CAP / (2 * FILL))) / D2R);
      // a short word that stops before the edge even at the widest corridor opens its letter spacing instead
      let sp = 0;
      if (run(label, hi, rStart).end < room * 0.97) {
        let a = 0, b = 0.6;
        for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (run(label, hi, rStart, m).end > room) b = m; else a = m; }
        sp = a;
      }
      return { hw, letters: run(label, hi, rStart, sp).out };
    };
    const layout = () => {
      const P = live.current.parts;
      // longest word to the corridor with the most room; on wide screens that is the lowest one
      let a = [LO + 12, (LO + HI) / 2, HI - 12];
      const byLen = P.map((_, i) => i).sort((p, q) => P[q].label.length - P[p].label.length);
      for (let it = 0; it < 4; it++) {
        const byReach = [0, 1, 2].sort((p, q) => reach(a[q]) - reach(a[p]));
        const part = [0, 0, 0]; byReach.forEach((c, j) => { part[c] = byLen[j]; });
        const f = a.map((ang, i) => fit(P[part[i]].label, ang));
        const gap = (HI - LO - f.reduce((s, x) => s + 2 * (x.hw + M_REST), 0)) / 2;   // equal ray blocks between corridors
        const na = [LO + f[0].hw + M_REST];
        na[1] = na[0] + f[0].hw + M_REST + gap + M_REST + f[1].hw;
        na[2] = na[1] + f[1].hw + M_REST + gap + M_REST + f[2].hw;
        cor = f.map((x, i) => ({ a: a[i], hw: x.hw, part: part[i], letters: x.letters }));
        a = na;
      }
    };

    const resize = () => {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout(); if (reduce) draw();
    };

    const draw = () => {
      const t = now(), L = live.current;
      ctx.clearRect(0, 0, W, H);
      if (!cor.length) return;
      const { g, cx, cy, R0 } = geo();
      const fg = L.dark ? '#F5F5F7' : '#121212';
      const hov = exitAt >= 0 ? chosen : L.hover;
      if (hov !== lastHover) { lastHover = hov; kick = t; }
      margin.forEach((tw, i) => {
        const goal = hov < 0 ? M_REST : (i === hov ? M_ON : M_OFF);
        if (reduce) { tw.a = tw.b = goal; } else tw.to(goal, t, 0.6);
      });
      const edge = cor.map((c, i) => c.hw + margin[i].v(t));
      const fr = reduce ? 0.07 : 0.07 + 0.25 * Math.exp(-(t - kick) * 2.4) + 0.55 * Math.exp(-Math.max(0, t) * 1.1);   // RGB step (degrees)
      const ex = (d: number) => (exitAt < 0 ? 0 : inOut((t - exitAt - d) / 0.55));                         // exit progress
      const Lmax = Math.hypot(W, H) * 1.1;
      const sunS = reduce ? 1 : backOut((t - 0.05) / 0.5);

      // rays fill the arcs between the corridor edges; they breathe a little
      const rays: { a0: number; a1: number; len: number }[] = [];
      cor.forEach((c, i) => {
        const nx = i < 2 ? cor[i + 1] : cor[0], ne = i < 2 ? edge[i + 1] : edge[0];
        const s0 = c.a + edge[i], s1 = nx.a + (i < 2 ? 0 : 360) - ne, span = s1 - s0;
        PAT[i].forEach(([p0, p1], j) => {
          const id = i * 40 + j, br = reduce ? 0 : Math.sin(t * 0.7 + id * 1.7);
          const w = span * (p1 - p0) * (1 + 0.06 * br);
          const mid = s0 + span * (p0 + p1) / 2 + (reduce ? 0 : 0.2 * Math.sin(t * 0.45 + id));
          const d = 0.45 * rnd(id + 5);
          const len = Lmax * outC((t - 0.2 - d) / 0.9) * (1 - ex(d * 0.5));
          if (len > 1) rays.push({ a0: mid - w / 2, a1: mid + w / 2, len });
        });
      });

      // letters fly out of the sun one by one and settle with a small recoil
      const words = cor.map((c, ci) => c.letters.map((q, li) => {
        let p = backOut((t - (0.6 + ci * 0.14 + li * 0.045)) / 0.6);
        p *= 1 - (exitAt < 0 ? 0 : inOut((t - exitAt - (c.letters.length - li) * 0.018) / 0.4));
        const r = R0 + (q.r - R0) * p;
        return { ch: q.ch, a: c.a, r, s: p > 0.002 ? q.s * (r / q.r) : 0, dim: hov >= 0 && hov !== ci };   // not out yet, or back in: hidden
      }));

      for (const ly of LAYERS) {
        ctx.fillStyle = ly.col || fg;
        const da = ly.k * fr;                                          // degrees around the sun
        for (const ry of rays) {
          const a0 = -(ry.a1 + da) * D2R, a1 = -(ry.a0 + da) * D2R;     // canvas angles run clockwise
          ctx.beginPath(); ctx.arc(cx, cy, R0, a0, a1); ctx.arc(cx, cy, R0 + ry.len, a1, a0, true); ctx.closePath(); ctx.fill();
        }
        const off = -ly.k * fr * 0.05 * g;                              // sun: red to the open side, blue to the corner
        ctx.beginPath(); ctx.arc(cx + off * 0.707, cy - off * 0.707, g * sunS, 0, Math.PI * 2); ctx.fill();
        for (const wd of words) for (const q of wd) {
          if (q.s < 0.5 || (q.dim && ly.k !== 0)) continue;
          const a = (q.a + da * 0.4) * D2R;
          ctx.globalAlpha = q.dim ? 0.38 : 1;
          ctx.save(); ctx.translate(cx + Math.cos(a) * q.r, cy - Math.sin(a) * q.r); ctx.rotate(-a);
          ctx.font = `900 ${q.s}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
          ctx.fillText(q.ch, 0, q.s * CAP / 2);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      if (exitAt >= 0 && !done && t - exitAt > 0.8) { done = true; const id = L.parts[cor[chosen].part]?.id; if (id) L.onSelect(id); }
    };

    measure(); resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);
    document.fonts?.load(`900 100px ${FONT}`).then(() => { measure(); layout(); if (reduce) draw(); }).catch(() => {});
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    if (!reduce) raf = requestAnimationFrame(loop);

    // pointer: which corridor is under it
    const hit = (x: number, y: number) => {
      const { g, cx, cy } = geo();
      const r = Math.hypot(x - cx, y - cy); if (r < g * 1.05) return -1;
      const a = Math.atan2(cy - y, x - cx) / D2R;
      let best = -1;
      cor.forEach((c, i) => { if (Math.abs(a - c.a) < c.hw + margin[i].v(now()) + 1 && r < reach(c.a)) best = i; });
      return best;
    };
    const setHover = (i: number) => { live.current.hover = i; cv.style.cursor = i >= 0 ? 'pointer' : ''; if (reduce) draw(); };
    const select = (ci: number) => {
      if (ci < 0 || exitAt >= 0 || done) return;
      if (reduce) { done = true; const id = live.current.parts[cor[ci].part]?.id; if (id) live.current.onSelect(id); return; }
      chosen = ci; exitAt = now();
    };
    const corOf = (pi: number) => cor.findIndex(c => c.part === pi);
    live.current.select = (pi: number) => select(corOf(pi));
    live.current.hoverPart = (pi: number) => setHover(pi < 0 ? -1 : corOf(pi));
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;     // a tap chooses straight away; no hover on touch screens
      const b = cv.getBoundingClientRect(); setHover(hit(e.clientX - b.left, e.clientY - b.top));
    };
    const onLeave = () => setHover(-1);
    const onClick = (e: MouseEvent) => { const b = cv.getBoundingClientRect(); select(hit(e.clientX - b.left, e.clientY - b.top)); };
    cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerleave', onLeave); cv.addEventListener('click', onClick);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerleave', onLeave); cv.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <div className="absolute inset-0">
      <canvas ref={canRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />
      {/* the same three choices for keyboards and screen readers; focus opens the corridor on the canvas */}
      <nav aria-label={ariaLabel} className="sr-only">
        {parts.map((p, i) => (
          <button key={p.id} type="button" onFocus={() => live.current.hoverPart(i)} onBlur={() => live.current.hoverPart(-1)} onClick={() => live.current.select(i)}>
            {p.label}
          </button>
        ))}
      </nav>
    </div>
  );
};
