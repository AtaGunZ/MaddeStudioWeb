import React, { useEffect, useRef } from 'react';
import { useIntroReady } from './IntroContext';
import { GLYPHS } from './worksGlyphs';

// Works entry: the light wheel of the Madde light study, as a menu. A large sun sits in the bottom-left corner,
// partly off the page, and light rays leave it; three dark corridors between the rays carry the three parts.
// The words are set as in the light study: Helvetica Neue Black Condensed outlines bent around the sun
// (log-polar, so each letter keeps its shape and only grows with its distance from the sun), filling their
// corridor. Letters fly out from behind the sun one by one, outermost first, stretched like streaks of light
// while fast, and the word settles with a small recoil. Hovering a corridor springs it open; choosing one
// sends the letters out past the edge and draws the rays back into the sun before onSelect runs.
// Thin RGB slivers come from coloured copies drawn a step around the sun.

export interface LightPart { id: string; label: string }

interface Props {
  parts: LightPart[];           // three; the longest word is given the corridor with the most room
  dark: boolean;
  onSelect: (id: string) => void;
  ariaLabel: string;
}

const D2R = Math.PI / 180;
const LAYERS = [                 // drawn outer to inner; k: step around the sun (+ is counter-clockwise)
  { col: '#2430FF', k: 2 }, { col: '#FF2020', k: -2 }, { col: '#1EE4FF', k: 1 }, { col: '#FFE620', k: -1 }, { col: '', k: 0 }];
const LO = 5, HI = 86;                        // the corridors sit between these angles (degrees up from the horizontal)
const CER = 3.6, CER_ON = 6.5, CER_OFF = 2.4; // dark margin each side of a word (degrees): at rest, hovered, while another is hovered
const GAP_MIN = 9, CAP_MAX = 22;              // narrowest ray block between corridors, tallest letters (degrees)
const PAY = 0.95, IZ = 0.02, STEP = 0.05;     // how far a word runs to the edge; letter spacing and edge subdivision (cap heights)
const DIN = 0.6, STG = 0.067, NT = 0.47;      // a letter's flight out of the sun, delay between letters, the word's recoil (s)
const SMAX = 2.8, INCE = 0.35;                // a fast letter stretches up to 1 + SMAX times and thins
const TEP = 0.4, TT = 0.1, TW = 0.4;          // recoil: amplitude (cap heights), decay, period (s)
const DEX = 0.5, SX = 0.027;                  // exit: a letter's flight past the edge, delay between letters (s)
const DLH = 0.002, DLV = 0.05;                // RGB on the letters: radial step (log), more while fast

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const inOut = (u: number) => { u = c01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const outC = (u: number) => 1 - Math.pow(1 - c01(u), 3);
const backOut = (u: number) => { u = c01(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
const tepme = (t: number, A: number, T: number, P: number) => (t > 0 ? A * Math.exp(-t / T) * Math.sin(2 * Math.PI * t / P) : 0);   // damped spring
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

// a word as letter outlines laid side by side (cap-height units); straight edges are split finely so they bend with the light
type Letter = { c: number[][]; x: number; w: number };
type Word = { L: Letter[]; W: number };
const split = (c: number[]) => {
  const o: number[] = [];
  for (let i = 0; i < c.length; i += 2) {
    const ax = c[i], ay = c[i + 1], bx = c[(i + 2) % c.length], by = c[(i + 3) % c.length];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / STEP));
    for (let q = 0; q < n; q++) o.push(ax + (bx - ax) * q / n, ay + (by - ay) * q / n);
  }
  return o;
};
const WORDS = new Map<string, Word>();
const word = (label: string): Word => {
  const hit = WORDS.get(label); if (hit) return hit;
  const L: Letter[] = []; let x = 0;
  for (const ch of label) {
    const g = GLYPHS[ch.normalize('NFD')[0].toUpperCase()];
    if (!g) { x += 0.3; continue; }
    L.push({ c: g.c.map(split), x, w: g.w }); x += g.w + IZ;
  }
  const w = { L, W: Math.max(0.1, x - IZ) }; WORDS.set(label, w); return w;
};

type Corridor = { a: number; cw: number; cap: number; part: number; wd: Word; Lm: number };   // cw: radians per cap height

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
    let W = 0, H = 0, top = 0, raf = 0, exitAt = -1, chosen = -1, done = false, kick = -1e9, lastHover = -1;
    let cor: Corridor[] = [];
    const margin = [0, 1, 2].map(() => new Tween(CER, backOut));
    const bump = [-1e9, -1e9, -1e9];

    // the sun: large, in the corner, its lower left part off the page
    const geo = () => {
      const g = Math.max(90, Math.min(330, H * 0.25, W * 0.4));
      return { g, cx: g * 0.5, cy: H - g * 0.24, R0: g * 1.09, r0: g * 1.16 };
    };
    // distance from the sun to the edge along angle a (degrees); words stop below the navigation bar
    const reach = (a: number) => {
      const { cx, cy } = geo(); const c = Math.cos(a * D2R), s = Math.sin(a * D2R);
      return Math.min(c > 1e-3 ? (W - 8 - cx) / c : 1e9, s > 1e-3 ? (cy - top) / s : 1e9);
    };
    // letter height that takes a word from the sun to the edge (radians per cap height); the corners stay inside too
    const fit = (len: number, a: number) => {
      const { r0 } = geo(); let cw = 0.3;
      for (let i = 0; i < 4; i++) {
        const half = cw / 2 / D2R, R = Math.min(reach(a - half), reach(a + half));
        cw = Math.max(0.02, Math.min(CAP_MAX * D2R, Math.log(PAY * R / r0) / len));
      }
      return cw;
    };
    const layout = () => {
      const P = live.current.parts; if (P.length !== 3) return;
      const { r0 } = geo();
      const byLen = [0, 1, 2].sort((p, q) => word(P[q].label).W - word(P[p].label).W);
      let a = [LO + 15, (LO + HI) / 2, HI - 15];
      for (let it = 0; it < 5; it++) {
        const byReach = [0, 1, 2].sort((p, q) => reach(a[q]) - reach(a[p]));
        const part = [0, 0, 0]; byReach.forEach((c, j) => { part[c] = byLen[j]; });
        let cw = a.map((ang, i) => fit(word(P[part[i]].label).W, ang));
        const room = HI - LO - 6 * CER - 2 * GAP_MIN, sum = cw.reduce((s, x) => s + x / D2R, 0);
        if (sum > room) cw = cw.map(x => x * room / sum);           // too tall for the quarter: every word a little smaller
        const cap = cw.map(x => x / D2R);
        const gap = (HI - LO - 6 * CER - cap[0] - cap[1] - cap[2]) / 2;   // equal ray blocks between corridors
        cor = [0, 1, 2].map(i => ({ a: a[i], cw: cw[i], cap: cap[i], part: part[i], wd: word(P[part[i]].label), Lm: Math.log(reach(a[i]) / r0) }));
        const na = [LO + CER + cap[0] / 2];
        na[1] = na[0] + cap[0] / 2 + 2 * CER + gap + cap[1] / 2;
        na[2] = na[1] + cap[1] / 2 + 2 * CER + gap + cap[2] / 2;
        a = na;
      }
    };

    const resize = () => {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      top = (document.querySelector('nav.fixed')?.getBoundingClientRect().height ?? 0) + 6;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout(); if (reduce) draw();
    };

    const draw = () => {
      const t = now(), L = live.current;
      ctx.clearRect(0, 0, W, H);
      if (!cor.length) return;
      const { g, cx, cy, R0, r0 } = geo();
      const fg = L.dark ? '#F5F5F7' : '#121212';
      const hov = exitAt >= 0 ? chosen : L.hover;
      if (hov !== lastHover) { if (hov >= 0 && exitAt < 0) bump[hov] = t; lastHover = hov; kick = t; }
      margin.forEach((tw, i) => {
        const goal = hov < 0 ? CER : (i === hov ? CER_ON : CER_OFF);
        if (reduce) { tw.a = tw.b = goal; } else tw.to(goal, t, 0.6);
      });
      const edge = cor.map((c, i) => c.cap / 2 + margin[i].v(t));
      const fr = reduce ? 0.07 : 0.07 + 0.25 * Math.exp(-(t - kick) * 2.4) + 0.55 * Math.exp(-Math.max(0, t) * 1.1);   // RGB step (degrees)
      const ex = (d: number) => (exitAt < 0 ? 0 : inOut((t - exitAt - 0.1 - d) / 0.55));                                // rays drawn back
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

      // letters: each flies out from behind the sun, outermost first, stretched while fast; the word then recoils
      const LG = Math.log(g / r0);
      const state = cor.map((c, ci) => {
        const n = c.wd.L.length, tw = t - (0.55 + ci * 0.3);
        const rk = tepme(tw - NT, TEP, TT, TW) + tepme(t - bump[ci], 0.22, TT, TW);
        const xd = exitAt < 0 ? -1 : exitAt + (ci === chosen ? 0.16 : 0);
        return c.wd.L.map((Lt, i) => {
          const ue = c01((tw - (n - 1 - i) * STG) / DIN), e = 1 - Math.pow(1 - ue, 4);
          let x = Lt.x + (LG / c.cw - Lt.x - Lt.w - 0.05) * (1 - e) + rk;      // starts hidden behind the sun
          let s = 1 + SMAX * (ue > 0 && ue < 1 ? Math.pow(1 - ue, 3) : 0), gone = false;
          if (xd >= 0) {                                                       // out past the edge, slow then fast
            const ux = c01((t - xd - (n - 1 - i) * SX) / DEX), u3 = ux * ux * ux;
            x += (c.Lm / c.cw + 2.6) * u3; s = Math.max(s, 1 + SMAX * u3); gone = ux >= 1;
          }
          return { on: x + Lt.w, s, show: ue > 0 && !gone && c.cw * (x + Lt.w) > LG };
        });
      });
      const wordPath = (ci: number, k: number) => {
        const c = cor[ci];
        ctx.beginPath();
        c.wd.L.forEach((Lt, i) => {
          const q = state[ci][i]; if (!q.show) return;
          const hz = (q.s - 1) / SMAX, sy = Math.pow(q.s, -INCE);
          const dL = k * (DLH + DLV * hz), th0 = (c.a + k * fr * 1.2) * D2R;
          for (const C of Lt.c) {
            for (let p = 0; p < C.length; p += 2) {
              const r = r0 * Math.exp(c.cw * (q.on - (Lt.w - C[p]) * q.s) + dL), th = th0 + c.cw * (C[p + 1] - 0.5) * sy;
              const X = cx + r * Math.cos(th), Y = cy - r * Math.sin(th);
              if (p) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
            }
            ctx.closePath();
          }
        });
        ctx.fill();
      };

      for (const ly of LAYERS) {
        ctx.fillStyle = ly.col || fg;
        const da = ly.k * fr;                                          // degrees around the sun
        ctx.beginPath();
        for (const ry of rays) {
          const a0 = -(ry.a1 + da) * D2R, a1 = -(ry.a0 + da) * D2R;     // canvas angles run clockwise
          ctx.moveTo(cx + R0 * Math.cos(a0), cy + R0 * Math.sin(a0));
          ctx.arc(cx, cy, R0, a0, a1); ctx.arc(cx, cy, R0 + ry.len, a1, a0, true); ctx.closePath();
        }
        ctx.fill();
        cor.forEach((_, ci) => {
          const dim = hov >= 0 && hov !== ci;
          if (dim && ly.k !== 0) return;
          ctx.globalAlpha = dim ? 0.38 : 1;
          wordPath(ci, ly.k);
          ctx.globalAlpha = 1;
        });
      }
      // the sun on top: letters come out from behind it; red leans to the open side, blue to the corner
      for (const ly of LAYERS) {
        ctx.fillStyle = ly.col || fg;
        const off = -ly.k * fr * 0.05 * g;
        ctx.beginPath(); ctx.arc(cx + off * 0.707, cy - off * 0.707, g * sunS, 0, Math.PI * 2); ctx.fill();
      }
      if (exitAt >= 0 && !done && t - exitAt > 0.85) { done = true; const id = L.parts[cor[chosen].part]?.id; if (id) L.onSelect(id); }
    };

    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    if (!reduce) raf = requestAnimationFrame(loop);

    // pointer: which corridor is under it
    const hit = (x: number, y: number) => {
      const { g, cx, cy } = geo();
      const r = Math.hypot(x - cx, y - cy); if (r < g * 1.02) return -1;
      const a = Math.atan2(cy - y, x - cx) / D2R;
      let best = -1;
      cor.forEach((c, i) => { if (Math.abs(a - c.a) < c.cap / 2 + margin[i].v(now()) + 1 && r < reach(c.a) + 40) best = i; });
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
