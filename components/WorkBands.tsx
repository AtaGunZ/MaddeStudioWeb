import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useAnimate, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Language, Project, WorkPart } from '../types';
import { GLYPHS } from './worksGlyphs';
import { ASPECT, STILL } from './worksMedia';
import { useApp } from '../contexts/AppContext';

// One part of the work (Interactive, Product, Form) as three bands laid across the page, read by scrolling.
// The page holds still while scrolling moves the bands sideways. Every work takes as much of the bands as it
// has to show: its films and pictures at their own proportions, the larger ones above and the smaller ones
// below, and its words in the middle band, which stay in view while the work passes. A work with much in it
// is long; one with little is short; the foot line shows each one at its length.
// Between two works the bands do not move as one: the top band runs ahead and the bottom one lags, so the
// works break apart like a brick bond and close again as the next one arrives. The work in the middle of the
// page has its colour and a faint ground of its own; the others fade to grey. Films play, without sound,
// while they are in view; choosing a film or a picture opens it on its own, films with sound.
// The page opens as the Works light closed: the part's name flies in from the left in the light study's
// letters, stretched and split into colour while fast, and the band lines draw out like straightened rays.
// It ends on one panel across all three bands, the next part's name in the middle of the page; choosing it
// sends those letters out to the right, and the next part's name comes in from the left. The big letters
// start a little, and split into colour, as the pointer comes onto them.

export interface BandPart { id: WorkPart; label: string }

interface Props {
  part: BandPart;
  parts: BandPart[];             // all three, for the way on to the next one
  projects: Project[];
  language: Language;
}

const RGB = ['#2430FF', '#FF2020', '#1EE4FF', '#FFE620'];   // the light study's colour slivers
const BANDS = [0.47, 0.24];                                   // top and middle band heights (shares); the bottom takes the rest
const LEAD = [-0.2, 0, 0.15];                                 // how far each band runs ahead (−) or lags between two works
const PACE = 1.15;                                            // page scrolled per pixel the bands move, from work to work (on average)
const READ = 0.75;                                            // … and along a long work
const REST = 0.3;                                             // how slow the bands are, against that average, where a work rests
const GIVE = 0.14;
const SETTLE = 450;                                           // ms a film must be in view, in the work in the middle, before it runs                                            // how long the bands take to catch up with the scroll (s)
const FILMS = 3;                                              // films that run at once on a larger screen
const INSET = 12, GAP = 12;                                   // around and between a work's films and pictures
const EASE = [0.65, 0, 0.35, 1] as const;

// The two works told on pages of their own keep their films and pictures there; these are the ones the bands show.
const CASE_MEDIA: Record<string, { src: string; poster?: string }[]> = {
  'sudi-reels': [
    { src: '/works/Sudi_Reels/sudi_reel_02.mp4', poster: '/works/Sudi_Reels/poster_02.jpg' },
    { src: '/works/Sudi_Reels/sudi_reel_01.mp4', poster: '/works/Sudi_Reels/poster_01.jpg' },
    { src: '/works/Sudi_Reels/output_kofte.jpg' },
    { src: '/works/Sudi_Reels/output_nar.jpg' },
    { src: '/works/Sudi_Reels/output_top.jpg' },
    { src: '/works/Sudi_Reels/output_barg.jpg' },
    { src: '/works/Sudi_Reels/output_cocuk.jpg' },
    { src: '/works/Sudi_Reels/output_kadin.jpg' },
    { src: '/works/Sudi_Reels/output_final_grade.jpg' },
  ],
  wizepod: [
    { src: '/works/Wizepod/videohero.mp4' },
    { src: '/works/Wizepod_AI/scene_wide.jpg?v=20260927' },
    { src: '/works/Wizepod_AI/ecom_hero.jpg?v=20260927' },
    { src: '/works/Wizepod_AI/apply_final.jpg?v=20260927' },
    { src: '/works/Wizepod_AI/worn_sensor.jpg?v=20260927' },
    { src: '/works/Wizepod/video1.mp4' },
    { src: '/works/Wizepod/1.webp' },
    { src: '/works/Wizepod/video3.mp4' },
    { src: '/works/Wizepod_AI/product_00.jpg?v=20260927' },
    { src: '/works/Wizepod_AI/product_01.jpg?v=20260927' },
    { src: '/works/Wizepod_AI/product_02.jpg?v=20260927' },
    { src: '/works/Wizepod_AI/product_03.jpg?v=20260927' },
    { src: '/works/Wizepod_AI/product_04.jpg?v=20260927' },
    { src: '/works/Wizepod/2.webp' },
    { src: '/works/Wizepod/3.webp' },
    { src: '/works/Wizepod/4.webp' },
    { src: '/works/Wizepod/video2.mp4' },
  ],
};

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => { x = c01(x); return x * x * (3 - 2 * x); };
// progress along one stretch between two stops (0…1), leaving at speed m0 and arriving at m1, where 1 is the
// stretch's average: a cubic, so the speed runs on from one stretch into the next without a jolt
const ease = (t: number, m0: number, m1: number) => {
  const t2 = t * t, t3 = t2 * t;
  return (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) + (t3 - t2) * m1;
};
const two = (n: number) => String(n).padStart(2, '0');

// a word in the light study's face: each letter as an SVG path (unit = cap height, y down)
const glyphPath = (ch: string) =>
  (GLYPHS[ch]?.c ?? []).map(c => {
    let d = '';
    for (let i = 0; i < c.length; i += 2) d += `${i ? 'L' : 'M'}${c[i]} ${(1 - c[i + 1]).toFixed(3)}`;
    return d + 'Z';
  }).join('');
const wordWidth = (w: string) => [...w].reduce((s, ch) => s + (GLYPHS[ch]?.w ?? 0.3), 0);
const placeWord = (w: string) => { let x = 0; return [...w].map(ch => { const at = x, gw = GLYPHS[ch]?.w ?? 0.3; x += gw; return { ch, at, w: gw }; }); };

// everything a work has to show, in the order it is written: its first film or picture, its other films, then its pages
// still: a light picture of a film or a moving picture, shown until its work is the one in view (moves: a moving picture)
interface Media { src: string; film: boolean; moves: boolean; still?: string; ar: number }
// works the bands show only every other picture or film of (their own page still shows them all)
const THIN = new Set(['octopus-bridge']);
// works whose own films all run in the top row and the posts made from them (under /posts/) below
const SPLIT = new Set(['madde-motion']);
const isFilm = (s: string) => /\.(mp4|webm|mov)(\?|$)/i.test(s);
const mediaOf = (p: Project): Media[] => {
  const out: Media[] = [], seen = new Set<string>();
  const add = (src?: string, poster?: string) => {
    const key = src?.split('?')[0];
    if (!src || !key || seen.has(key)) return;
    seen.add(key);
    const film = isFilm(src);
    out.push({ src, film, moves: !film && !!STILL[key], still: (film && poster) || STILL[key], ar: ASPECT[key] ?? (film ? 16 / 9 : 1.5) });
  };
  if (p.heroVideo) add(p.heroVideo.src, p.heroVideo.poster); else add(p.image);
  p.extraVideos?.forEach(v => add(v.src, v.poster));
  CASE_MEDIA[p.id]?.forEach(m => add(m.src, m.poster));
  for (const g of p.gallery) {
    if (g.type === 'image') add(g.src);
    else if (g.type === 'video') add(g.src, g.poster);
    else if (g.type === 'group') g.items.forEach(i => add(i.src));
  }
  return THIN.has(p.id) ? out.filter((_, i) => i % 2 === 0) : out;
};
const yearsOf = (list: Project[]) => {
  const ys = list.flatMap(p => (p.year.match(/\d{4}/g) ?? []).map(Number));
  if (!ys.length) return '';
  const a = Math.min(...ys), b = Math.max(...ys);
  return a === b ? `${a}` : `${a}–${b}`;
};

interface Placed { m: Media; i: number; band: 0 | 2; x: number; w: number }
interface Layout {
  vw: number; top: number; rail: number; a: number; b: number; c: number; pad: number; cap: number; textW: number; tws: number[];
  widths: number[]; lefts: number[]; works: Placed[][];
  stops: { x: number; col: number }[]; vel: number[]; lens: number[]; at: number[]; total: number; first: number[]; lastOf: number[];
}

// a work's look as it comes to the middle (f: 0 away, 1 there), driven by --f on its cells
const FADE: React.CSSProperties = { opacity: 'calc(0.42 + 0.58 * var(--f, 0))' };
const IMG: React.CSSProperties = {
  opacity: 'calc(0.5 + 0.5 * var(--f, 0))',
  filter: 'grayscale(calc(1 - var(--f, 0)))',
  transform: 'scale(calc(1.05 - 0.05 * var(--f, 0)))',
};
// on a touch screen only the dimming: the grey and the slight zoom have every picture drawn again each frame, which
// a phone cannot keep up with while the page moves
const TOUCH = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
const LOOK: React.CSSProperties = TOUCH ? { opacity: IMG.opacity } : IMG;
const MONO = 'font-mono text-[10px] md:text-[11px] uppercase tracking-widest';

export const WorkBands: React.FC<Props> = ({ part, parts, projects, language }) => {
  const navigate = useNavigate();
  const { darkMode } = useApp();
  const reduce = !!useReducedMotion();
  const en = language === Language.EN;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bandRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const endRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);     // [col * 3 + band]
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);     // [col]: a work's words, kept in view along it
  const liveRefs = useRef<Record<string, HTMLVideoElement | HTMLImageElement | null>>({});   // `${col}:${i}`: films, moving pictures
  const fillRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const redraw = useRef<() => void>(() => {});
  const [L, setL] = useState<Layout | null>(null);
  const [active, setActive] = useState(0);          // the column in the middle: 0 the part's name, 1… the works, last the way on
  const [leaving, setLeaving] = useState(false);
  // a film or picture open on its own: which work, which one now, and the frame it was opened from
  const [view, setView] = useState<{ col: number; i: number; from: DOMRect } | null>(null);
  const viewing = useRef(false);
  viewing.current = !!view;
  const held = useRef(false);                       // on the way to the next part: the bands stay as they are

  const word = part.label;
  const partNo = parts.findIndex(p => p.id === part.id);
  const next = parts[(partNo + 1) % parts.length];
  const cols = projects.length + 2;
  const last = cols - 1;
  const landed = 0.35 + (word.length - 1) * 0.067 + 0.55;   // when the name's first letter has landed (s)
  const media = useMemo(() => projects.map(mediaOf), [projects]);
  const meta = useMemo(() => ({ years: yearsOf(projects), services: [...new Set(projects.flatMap(p => p.services))] }), [projects]);

  // the bands' measures, from the page size and what each work has to show
  useLayoutEffect(() => {
    let size = '';
    const measure = () => {
      const st = stageRef.current; if (!st) return;
      const vw = st.clientWidth, vh = st.clientHeight, narrow = vw < 768;
      // a phone's address bar coming and going while it scrolls also counts as a resize, without changing the page's
      // size here (100svh): only a real change lays the bands out again, not every one of those
      if (`${vw}x${vh}` === size) return;
      size = `${vw}x${vh}`;
      const top = narrow ? 76 : 100, rail = narrow ? 48 : 60, pad = narrow ? 16 : 28;
      const H = vh - top - rail, a = Math.round(H * BANDS[0]), b = Math.round(H * BANDS[1]), c = H - a - b;
      const ww = wordWidth(word);
      const cap = Math.min(a * 0.6, (vw * (narrow ? 0.86 : 0.9) - 2 * pad) / ww);
      const titleW = Math.round(Math.max(vw * (narrow ? 0.86 : 0.42), ww * cap + 2 * pad));
      const textW = Math.round(narrow ? vw * 0.86 : Math.min(680, Math.max(480, vw * 0.42)));
      const hA = a - 2 * INSET, hC = c - 2 * INSET;
      // a work's films and pictures in two rows: the first one and the films above (unless the top row has run well
      // ahead), the very wide ones below, every other one in whichever row is shorter so far, so the two rows keep pace
      // with the order they are written in
      const split = projects.map(p => SPLIT.has(p.id));
      const works = media.map((list, k) => {
        let la = 0, lc = 0;
        return list.map((m, i): Placed => {
          const wa = hA * m.ar;
          const above = split[k] ? m.film && !m.src.includes('/posts/') : i === 0 || (m.ar <= 2.4 && (m.film ? la - lc <= wa + hA * 1.2 : la <= lc));
          if (above) { const p = { m, i, band: 0 as const, x: INSET + la, w: wa }; la += wa + GAP; return p; }
          const p = { m, i, band: 2 as const, x: INSET + lc, w: hC * m.ar }; lc += p.w + GAP; return p;
        });
      });
      // a long work's words take more of the page, with its challenge and solution beside what it is
      const wideW = Math.round(Math.min(vw * 0.86, 1640));
      const rows = works.map(list => Math.max(0, ...list.map(p => p.x + p.w + INSET)));
      const tws = [0, ...rows.map((r, k) => (!narrow && r >= wideW && (projects[k].challenge || projects[k].solution) ? wideW : textW))];
      const workW = rows.map((r, k) => Math.ceil(Math.max(tws[k + 1], r)));   // whole pixels, see draw
      const widths = [titleW, ...workW, vw];   // the way on fills the page
      const lefts: number[] = []; let x = 0;
      for (const w of widths) { lefts.push(x); x += w; }
      // where the bands rest: the name at the start; a short work in the middle, a long one at its start and at its
      // end, read in between; the way on filling the page
      const edge = vw * (narrow ? 0.05 : 0.07);
      const stops = [{ x: 0, col: 0 }];
      workW.forEach((w, k) => {
        const col = k + 1, l = lefts[col];
        if (w <= vw - 2 * edge) stops.push({ x: -(l + w / 2 - vw / 2), col });
        else stops.push({ x: -(l - edge), col }, { x: -(l + w - vw + edge), col });
      });
      stops.push({ x: -lefts[last], col: last });
      for (let i = 1; i < stops.length; i++) stops[i].x = Math.min(stops[i].x, stops[i - 1].x - 1);
      // the bands' speed at each stop (pixels moved per pixel scrolled): slow where the name, a short work or the way
      // on rests; reading speed where a long work begins or ends, so moving on from it into the next one never brakes
      const vel = stops.map((s, i) => (stops[i - 1]?.col === s.col || stops[i + 1]?.col === s.col ? 1 / READ : REST / PACE));
      const lens = stops.slice(1).map((s, i) => {
        const d = stops[i].x - s.x;
        return s.col === stops[i].col ? d * READ : d / Math.max(1 / PACE, 0.55 * (vel[i] + vel[i + 1]));
      });
      const at = [0]; lens.forEach(l => at.push(at[at.length - 1] + l));
      const first: number[] = [], lastOf: number[] = [];
      stops.forEach((s, i) => { if (first[s.col] === undefined) first[s.col] = i; lastOf[s.col] = i; });
      setL({ vw, top, rail, a, b, c, pad, cap, textW, tws, widths, lefts, works, stops, vel, lens, at, total: at[at.length - 1], first, lastOf });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [word, media, projects, last]);

  // scrolling moves the bands: they follow the scroll with a little give
  useEffect(() => {
    if (!L) return;
    let raf = 0, shown = -1, lastT = 0, now = -1;
    const fs: number[] = [], offs: number[] = [];
    const moving = L.works.flatMap((list, k) => list.filter(p => p.m.film || p.m.moves).map(p => ({ ...p, col: k + 1, key: `${k + 1}:${p.i}`, on: false, since: 0 })));
    let wait = 0;   // a timer to look again once a film has been in view long enough
    const target = () => {
      const root = rootRef.current;
      return root ? Math.min(L.total, Math.max(0, -root.getBoundingClientRect().top)) : 0;
    };
    const draw = (p: number) => {
      const { vw, stops, vel, lens, at, lefts, widths } = L;
      const dpr = window.devicePixelRatio || 1;
      let j = 0;
      while (j < lens.length - 1 && at[j + 1] < p) j++;
      const u = c01((p - at[j]) / lens[j]);
      const along = stops[j].col === stops[j + 1].col;
      const d = stops[j].x - stops[j + 1].x, avg = d / lens[j];
      const e = reduce ? u : ease(u, vel[j] / avg, vel[j + 1] / avg);
      const x = stops[j].x - d * e;
      // between two works the bands part; along a work, and onto the way on, they stay together
      const bend = reduce || along || j === lens.length - 1 ? 0 : Math.sin(Math.PI * e) * Math.min(d, vw * 0.6);
      // on the screen's own pixels, so a work's words, held still by moving them back by exactly as much as their band
      // moved, come out still to the pixel and do not shake
      const bx = LEAD.map(l => Math.round((x + l * bend) * dpr) / dpr);
      bandRefs.forEach((r, i) => { if (r.current) r.current.style.transform = `translate3d(${bx[i]}px,0,0)`; });
      if (endRef.current) endRef.current.style.transform = `translate3d(${bx[1]}px,0,0)`;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${(p / L.total).toFixed(4)})`;
      if (cueRef.current) cueRef.current.style.opacity = String(1 - c01(p / 80));
      for (let col = 1; col < last; col++) {
        const s = bx[1] + lefts[col], w = widths[col];
        // nearness to the middle of the page
        const f = 1 - smooth(Math.max(0, s - vw / 2, vw / 2 - s - w) / (vw * 0.3));
        if (Math.abs((fs[col] ?? -1) - f) >= 0.004) {
          fs[col] = f;
          for (let band = 0; band < 3; band++) cellRefs.current[col * 3 + band]?.style.setProperty('--f', f.toFixed(3));
        }
        // the work's words stay at the left of the page while the rest of it passes
        const off = Math.min(Math.max(-s, 0), w - L.tws[col]);
        if (offs[col] !== off) { offs[col] = off; const t = textRefs.current[col]; if (t) t.style.transform = `translate3d(${off}px,0,0)`; }
      }
      const col = u < 0.5 ? stops[j].col : stops[j + 1].col;
      // films (without sound) and moving pictures run only in the work in the middle, once at least half of one has
      // been in view for a moment; everywhere else they show a light still. So a film or a moving picture is loaded
      // only when its work is the one being looked at, not while the page is scrolled past it, and few run at once
      const t = performance.now();
      let soon = false;
      const seenOf = (it: typeof moving[number]) => {
        const s = bx[it.band] + lefts[it.col] + it.x;
        return (Math.min(s + it.w, vw) - Math.max(s, 0)) / it.w;
      };
      // only a few films run at once (one on a phone): those most in view, the nearest the middle first
      const mid = (it: typeof moving[number]) => Math.abs(bx[it.band] + lefts[it.col] + it.x + it.w / 2 - vw / 2);
      const run = new Set(moving
        .filter(it => it.m.film && it.col === col && seenOf(it) > 0.5)
        .sort((p, q) => seenOf(q) - seenOf(p) || mid(p) - mid(q))
        .slice(0, vw < 768 ? 1 : FILMS)
        .map(it => it.key));
      for (const it of moving) {
        const el = liveRefs.current[it.key]; if (!el) continue;
        const seen = seenOf(it);
        const there = !reduce && !viewing.current && it.col === col && seen > 0.5 && (!it.m.film || run.has(it.key));
        it.since = there ? it.since || t : 0;
        const live = there && t - it.since >= SETTLE;
        if (there && !live) soon = true;
        if (el instanceof HTMLVideoElement) {
          if (live && el.paused) { if (!el.getAttribute('src')) el.src = it.m.src; el.play().catch(() => {}); }
          else if (!live && !el.paused) el.pause();
          // a film gone wholly out of view lets go of what it had loaded and shows its still again, so the films
          // already watched do not pile up in memory
          if (!live && seen <= 0 && it.m.still && (el.readyState > 0 || el.networkState === el.NETWORK_LOADING)) { el.style.opacity = ''; el.removeAttribute('src'); el.load(); }
        } else if (live && !it.on) { it.on = true; el.src = it.m.src; }
        else if (it.on && it.m.still && (seen <= 0 || viewing.current)) { it.on = false; el.src = it.m.still; }
      }
      if (soon && !wait) wait = window.setTimeout(() => { wait = 0; redraw.current(); }, SETTLE + 30);
      if (col !== now) {
        now = col; setActive(col);
        // every other column brings itself to the middle when clicked
        cellRefs.current.forEach((c, k) => c?.classList.toggle('cursor-pointer', Math.floor(k / 3) !== col));
      }
    };
    const frame = (t: number) => {
      raf = 0;
      const p = target();
      const dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 1 / 60;
      lastT = t;
      shown = shown < 0 || reduce ? p : shown + (p - shown) * (1 - Math.exp(-dt / GIVE));
      if (Math.abs(p - shown) < 0.3) shown = p;
      draw(shown);
      if (shown !== p) raf = requestAnimationFrame(frame); else lastT = 0;
    };
    const ask = () => { if (!raf && !held.current) raf = requestAnimationFrame(frame); };
    // a sideways swipe on a touchpad scrolls too
    const wheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.2) window.scrollBy(0, e.deltaX); };
    redraw.current = () => draw(shown);
    shown = target(); draw(shown);
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('wheel', wheel, { passive: true });
    return () => { window.removeEventListener('scroll', ask); window.removeEventListener('wheel', wheel); cancelAnimationFrame(raf); clearTimeout(wait); };
  }, [L, reduce, last]);

  // films in the bands stop while one is open on its own, and go on after
  useEffect(() => { redraw.current(); }, [view]);

  // bring a column to the middle: by clicking it, its line at the foot, or with the arrow keys
  const goTo = (col: number) => {
    const root = rootRef.current; if (!root || !L) return;
    const k = Math.max(0, Math.min(last, col));
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY + L.at[L.first[k]], behavior: reduce ? 'auto' : 'smooth' });
  };
  const activeRef = useRef(active); activeRef.current = active;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (viewing.current || (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(activeRef.current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(activeRef.current - 1); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  // on to the next part: its letters leave to the right first
  const goOn = () => {
    if (leaving) return;
    held.current = true;
    if (reduce) { navigate(`/works/${next.id}`); return; }
    setLeaving(true);
    window.setTimeout(() => navigate(`/works/${next.id}`), 620);
  };

  const line = 'bg-madde-black/25 dark:bg-white/20';
  const muted = 'text-madde-gray dark:text-zinc-500';

  // the part's own column: its name, what is in it, and how to read it
  const head = (band: number): React.ReactNode => {
    if (!L) return null;
    if (band === 0) return <TitleWord word={word} cap={L.cap} pad={L.pad} reduce={reduce} dark={darkMode} />;
    if (band === 1) return (
      <div className="h-full flex flex-col justify-between" style={{ padding: L.pad }}>
        <p className={MONO}>
          {two(partNo + 1)} — {word}
          <span className={muted}> · {projects.length} {en ? (projects.length === 1 ? 'work' : 'works') : 'iş'}{meta.years && ` · ${meta.years}`}</span>
        </p>
        <p className={`${MONO} ${muted} leading-relaxed max-w-xl`}>{meta.services.join(' / ')}</p>
      </div>
    );
    return (
      <div ref={cueRef} className="h-full flex items-end" style={{ padding: L.pad }}>
        <div className={`${MONO} ${muted} flex items-center gap-4`}>
          <span>{en ? 'Scroll' : 'Kaydır'}</span>
          <span className="relative block w-16 h-px overflow-hidden">
            <span className={`absolute inset-0 ${line}`} />
            {!reduce && (
              <motion.span className="absolute inset-y-0 left-0 w-6 bg-current"
                animate={{ x: [-24, 64] }} transition={{ duration: 1.6, repeat: Infinity, ease: EASE, repeatDelay: 0.4 }} />
            )}
          </span>
        </div>
      </div>
    );
  };

  // a work's words: its number, name, maker and year, what it is, and how much there is of it
  const words = (col: number): React.ReactNode => {
    if (!L) return null;
    const p = projects[col - 1], list = media[col - 1];
    const films = list.filter(m => m.film).length, pics = list.length - films;
    const scope = (en
      ? [films && `${films} film${films > 1 ? 's' : ''}`, pics && `${pics} picture${pics > 1 ? 's' : ''}`]
      : [films && `${films} film`, pics && `${pics} görsel`]).filter(Boolean).join(' · ');
    const casePage = p.id in CASE_MEDIA;
    // a long work also says what was asked and what was made, as far as the band has room
    const tw = L.tws[col], wide = tw > L.textW;
    const told = ([[en ? 'The challenge' : 'Zorluk', p.challenge?.[language]], [en ? 'The solution' : 'Çözüm', p.solution?.[language]]] as const)
      .filter(([, t]) => t) as [string, string][];
    const lines = Math.max(2, Math.floor((L.b - 2 * L.pad - 26) / 19.4));
    const caseLink = (
      <button data-nav onClick={e => { e.stopPropagation(); navigate(`/works/${p.id}`); }} className="shrink-0 hover:opacity-60 transition-opacity">
        {en ? 'Case study →' : 'Vaka çalışması →'}
      </button>
    );
    return (
      <div ref={el => { textRefs.current[col] = el; }} className="absolute top-0 left-0 h-full will-change-transform" style={{ width: tw }}>
        <div className={`h-full flex ${wide ? 'gap-10' : 'gap-6'}`} style={{ ...FADE, padding: L.pad }}>
          <div className={`flex flex-col justify-between min-w-0 shrink-0 w-full ${wide ? '' : 'md:w-[44%]'}`} style={wide ? { width: Math.max(220, tw * 0.19) } : undefined}>
            <div>
              <p className={`${MONO} mb-3 flex items-center gap-2 font-bold`}>
                <span className="inline-block w-2 h-2 bg-current" />
                {two(col)}<span className={`${muted} font-normal`}>/ {two(projects.length)}</span>
              </p>
              <h2 className="text-2xl md:text-[1.9rem] font-bold tracking-tight leading-[1.02]">{p.title}</h2>
            </div>
            <div className="space-y-1.5">
              <p className={`${MONO} ${muted} truncate`}>{p.year} · {p.client}</p>
              <p className={`${MONO} md:hidden flex items-center justify-between gap-3`}>
                <span className="font-bold truncate">{scope}</span>
                {casePage && caseLink}
              </p>
            </div>
          </div>
          <div className="hidden md:flex flex-col justify-between min-w-0 flex-1">
            <p className="text-[13px] leading-relaxed text-madde-black/80 dark:text-white/75 line-clamp-3">{p.description[language]}</p>
            <div className="space-y-1.5">
              <p className={`${MONO} ${muted} truncate`}>{p.services.join(' / ')}</p>
              <p className={`${MONO} flex items-center justify-between gap-4`}>
                <span className="font-bold">{scope}</span>
                {casePage && caseLink}
              </p>
            </div>
          </div>
          {wide && told.map(([label, text]) => (
            <div key={label} className="hidden md:block min-w-0 flex-1">
              <p className={`${MONO} ${muted} mb-3`}>{label}</p>
              <p className="text-[12.5px] leading-[1.55] text-madde-black/70 dark:text-white/60 overflow-hidden"
                style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: lines }}>{text}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // a work's films and pictures in the top or bottom band
  const frames = (col: number, band: 0 | 2): React.ReactNode => {
    if (!L) return null;
    const p = projects[col - 1];
    const row = L.works[col - 1].filter(q => q.band === band);
    const h = (band === 0 ? L.a : L.c) - 2 * INSET;
    if (!row.length) return band === 2 && L.tws[col] === L.textW ? (
      <div className="h-full flex items-end" style={{ ...FADE, padding: L.pad, width: L.textW }}>
        <p className={`text-[13px] leading-relaxed ${muted} line-clamp-4`}>{p.challenge[language]}</p>
      </div>
    ) : null;
    // a picture, a still or a film comes up softly once it is there, instead of appearing all at once; a film over its
    // still once it runs
    const shown = (e: React.SyntheticEvent<HTMLElement>) => { e.currentTarget.style.opacity = '1'; };
    const look = `absolute inset-0 w-full h-full object-cover ${reduce ? '' : 'opacity-0 transition-opacity duration-700 ease-out'}`;
    return row.map(({ m, i, x, w }) => (
      <button key={m.src} type="button" onClick={e => { e.stopPropagation(); setView({ col, i, from: e.currentTarget.getBoundingClientRect() }); }}
        className="group/m absolute overflow-hidden bg-madde-black/5 dark:bg-white/5"
        style={{ left: x, top: INSET, width: w, height: h }}
        aria-label={`${p.title} — ${m.film ? 'film' : (en ? 'picture' : 'görsel')} ${i + 1}`}>
        <span className="absolute inset-0" style={LOOK}>
          {(m.still || !m.film) && (
            <img ref={m.moves ? el => { liveRefs.current[`${col}:${i}`] = el; } : undefined} src={m.still ?? m.src} alt=""
              loading="lazy" decoding="async" onLoad={shown} className={look} />
          )}
          {m.film && (
            <video ref={el => { liveRefs.current[`${col}:${i}`] = el; }} src={m.src} muted loop playsInline
              preload={m.still ? 'none' : 'metadata'} onPlaying={shown} onLoadedData={m.still ? undefined : shown} className={look} />
          )}
        </span>
        {m.film && (
          <span className="absolute left-2 bottom-2 w-5 h-5 grid place-items-center bg-madde-black/70 text-white">
            <svg viewBox="0 0 8 8" className="w-2 h-2" aria-hidden><path d="M1.5 0.8 7 4 1.5 7.2Z" fill="currentColor" /></svg>
          </span>
        )}
        <span className={`${MONO} absolute right-2 bottom-2 px-2 py-1 bg-madde-black/70 text-white opacity-0 group-hover/m:opacity-100 transition-opacity`}>
          {m.film ? (en ? 'Watch with sound' : 'Sesli izle') : (en ? 'View' : 'Büyüt')}
        </span>
      </button>
    ));
  };

  const bandTops = L ? [0, L.a, L.a + L.b] : [];
  const bandHs = L ? [L.a, L.b, L.c] : [];

  // the three bands and every work in them: built again only when the layout or the words change, not as the
  // scroll moves from one work to the next
  const bands = useMemo(() => L && [0, 1, 2].map(band => (
    <div key={band} ref={bandRefs[band]} className="absolute left-0 will-change-transform"
      style={{ top: L.top + bandTops[band], height: bandHs[band] }}>
      {L.widths.slice(0, last).map((w, col) => (
        <div key={col} ref={el => { cellRefs.current[col * 3 + band] = el; }}
          className="absolute top-0 h-full" style={{ left: L.lefts[col], width: w }}
          onClick={() => { if (col !== activeRef.current) goTo(col); }}>
          {/* a work's own ground, there as it comes to the middle */}
          {col > 0 && <div className="absolute inset-0 bg-madde-black dark:bg-white pointer-events-none" style={{ opacity: 'calc(0.045 * var(--f, 0))' }} />}
          {col > 0 && (
            <motion.div className={`absolute left-0 top-0 bottom-0 w-px origin-top ${line}`}
              initial={reduce || col > 1 ? false : { scaleY: 0 }} animate={{ scaleY: 1 }}
              transition={{ duration: 0.7, delay: 0.55 + Math.min(col, 4) * 0.06 + band * 0.05, ease: EASE }} />
          )}
          <motion.div className="relative h-full"
            initial={reduce || (col === 0 && band === 0) || col > 1 ? false : { clipPath: 'inset(0 100% 0 0)' }}
            animate={{ clipPath: 'inset(0 0% 0 0)' }}
            transition={{ duration: 0.9, delay: col === 0 ? landed + band * 0.08 : 0.75 + Math.min(col, 4) * 0.09 + band * 0.06, ease: EASE }}>
            {col === 0 ? head(band) : band === 1 ? words(col) : frames(col, band as 0 | 2)}
          </motion.div>
        </div>
      ))}
    </div>
  )), [L, media, projects, en, language, darkMode, reduce, word, partNo, meta, landed, last]);

  return (
    <div ref={rootRef} className="relative" style={{ height: L ? `calc(100svh + ${Math.ceil(L.total)}px)` : '100svh' }}>
      <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden select-none">
        {L && (
          <>
            {/* the band lines run the whole width, past the columns, like the light's rays laid flat */}
            {[0, L.a, L.a + L.b, L.a + L.b + L.c].map((y, i) => (
              <motion.div key={i} className={`absolute left-0 right-0 h-px origin-left ${line}`} style={{ top: L.top + y }}
                initial={reduce ? false : { scaleX: 0 }} animate={{ scaleX: 1 }}
                transition={{ duration: 1.1, delay: 0.15 + i * 0.07, ease: EASE }} />
            ))}

            {bands}

            {/* the way on: one panel across the three bands, the next part's name in the middle of the page */}
            <div ref={endRef} className="absolute left-0 will-change-transform" style={{ top: L.top, height: L.a + L.b + L.c }}>
              <NextPanel left={L.lefts[last]} width={L.widths[last]} height={L.a + L.b + L.c}
                word={next.label} no={(partNo + 1) % parts.length + 1} count={parts.length} en={en} line={line}
                leaving={leaving} reduce={reduce} dark={darkMode} onGo={goOn} />
            </div>

            {/* the foot: the part, each work at its length, and how far along */}
            <motion.div className={`absolute left-0 right-0 bottom-0 flex items-center gap-6 md:gap-10 ${MONO}`}
              style={{ height: L.rail, paddingLeft: L.pad, paddingRight: L.pad }}
              initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 1.1 }}>
              <span className="shrink-0 font-bold">{word}</span>
              <div className="relative flex-1 h-3">
                <div className={`absolute left-0 right-0 top-1/2 h-px ${line}`} />
                <div ref={fillRef} className="absolute left-0 right-0 top-1/2 h-px bg-current origin-left" style={{ transform: 'scaleX(0)' }} />
                {projects.map((pr, k) => {
                  const a0 = L.at[L.first[k + 1]] / L.total, a1 = L.at[L.lastOf[k + 1]] / L.total;
                  return (
                    <button key={pr.id} onClick={() => goTo(k + 1)} aria-label={pr.title}
                      style={{ left: `${a0 * 100}%`, width: `max(8px, ${(a1 - a0) * 100}%)` }}
                      className="group absolute top-1/2 -translate-y-1/2 h-4 flex items-center">
                      <span className={`block w-full h-[3px] bg-current transition-opacity duration-300 ${active === k + 1 ? 'opacity-100' : 'opacity-25 group-hover:opacity-60'}`} />
                    </button>
                  );
                })}
              </div>
              <span className="shrink-0 tabular-nums">
                {active > 0 && active < last ? two(active) : '—'}
                <span className={muted}> / {two(projects.length)}</span>
              </span>
            </motion.div>
          </>
        )}
      </div>

      {view && (
        <Viewer key={view.col} title={projects[view.col - 1].title} media={media[view.col - 1]} index={view.i}
          from={view.from} en={en} reduce={reduce}
          onIndex={i => setView({ ...view, i })} onClose={() => setView(null)} />
      )}
    </div>
  );
};

// A big letter that starts a little, and splits into the colour slivers, as the pointer comes onto it: pushed
// away from the side the pointer came in, it springs back.
const KickLetter: React.FC<{ left: number; w: number; cap: number; ch: string; dark: boolean; off?: boolean; children: React.ReactNode }> = ({ left, w, cap, ch, dark, off, children }) => {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const lastKick = useRef(0);
  const kick = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scope.current;
    if (off || !el || e.pointerType === 'touch') return;
    const t = performance.now();
    if (t - lastKick.current < 420) return;
    lastKick.current = t;
    const r = el.getBoundingClientRect();
    const dir = e.clientX < r.left + r.width / 2 ? 1 : -1;
    const s = cap * 0.035;
    const main = el.querySelector('[data-k=m]');
    if (main) animate(main, { x: [0, dir * s, -dir * s * 0.3, 0], scaleX: [1, 1.04, 0.995, 1] }, { duration: 0.6, times: [0, 0.3, 0.7, 1], ease: 'easeOut' });
    el.querySelectorAll('[data-k=c]').forEach((c, k) =>
      animate(c, { x: [0, dir * s * (1.4 + k * 0.6), 0], opacity: [0, 0.9, 0] }, { duration: 0.55, delay: k * 0.03, ease: 'easeOut' }));
  };
  const d = glyphPath(ch);
  return (
    <div ref={scope} className="absolute top-0" style={{ left }} onPointerEnter={kick}>
      {(dark ? [RGB[0], RGB[1], RGB[2]] : [RGB[2], RGB[0], RGB[1]]).map(col => (   // the strongest colour farthest out
        <div key={col} data-k="c" className="absolute top-0 left-0 pointer-events-none" style={{ opacity: 0, mixBlendMode: dark ? 'screen' : 'multiply' }}>
          <svg viewBox={`0 -0.03 ${w} 1.06`} width={w * cap} height={cap * 1.06} className="block overflow-visible" aria-hidden>
            <path d={d} fill={col} fillRule="evenodd" />
          </svg>
        </div>
      ))}
      <div data-k="m" className="relative" style={{ transformOrigin: '50% 100%' }}>{children}</div>
    </div>
  );
};

// The part's name in the light study's letters, flying in from the left: the farthest letter first, each one
// stretched and split into the colour slivers while fast, landing with a small recoil.
const TitleWord: React.FC<{ word: string; cap: number; pad: number; reduce: boolean; dark: boolean }> = ({ word, cap, pad, reduce, dark }) => {
  const placed = placeWord(word);
  const n = placed.length;
  const width = wordWidth(word);
  return (
    <div className="relative h-full" style={{ paddingLeft: pad, paddingRight: pad }} role="heading" aria-level={1} aria-label={word}>
      <div className="absolute" style={{ left: pad, height: cap * 1.06, width: width * cap, bottom: pad * 0.6 }}>
        {placed.map(({ ch, at, w }, i) => {
          const from = -(at * cap + pad + w * cap + 80);
          const delay = 0.35 + (n - 1 - i) * 0.067;   // keep in step with `landed` in WorkBands
          const fly = { x: [from, 10, -3, 0], scaleX: [3.6, 0.97, 1.01, 1] };
          const times = [0, 0.66, 0.85, 1];
          const svg = (fill: string) => (
            <svg viewBox={`0 -0.03 ${w} 1.06`} width={w * cap} height={cap * 1.06} className="block overflow-visible" aria-hidden>
              <path d={glyphPath(ch)} fill={fill} fillRule="evenodd" />
            </svg>
          );
          return (
            <KickLetter key={i} left={at * cap} w={w} cap={cap} ch={ch} dark={dark} off={reduce}>
              {!reduce && RGB.map((col, k) => (
                <motion.div key={col} className="absolute top-0 left-0" style={{ originX: 1, mixBlendMode: dark ? 'screen' : 'multiply' }}
                  initial={{ x: from, scaleX: 3.6, opacity: 0.9 }}
                  animate={{ ...fly, opacity: [0.9, 0.7, 0, 0] }}
                  transition={{ duration: 0.95, delay: delay + 0.012 * (k + 1), times, ease: 'easeOut' }}>
                  {svg(col)}
                </motion.div>
              ))}
              <motion.div className="relative" style={{ originX: 1 }}
                initial={reduce ? false : { x: from, scaleX: 3.6 }}
                animate={reduce ? undefined : fly}
                transition={{ duration: 0.95, delay, times, ease: 'easeOut' }}>
                {svg('currentColor')}
              </motion.div>
            </KickLetter>
          );
        })}
      </div>
    </div>
  );
};

// The end of a part: the next part's name in outline, filling in under the pointer, with a word at the pointer
// saying where it leads. Choosing it sends the letters out to the right, the farthest first.
const NextPanel: React.FC<{
  left: number; width: number; height: number; word: string; no: number; count: number; en: boolean; line: string;
  leaving: boolean; reduce: boolean; dark: boolean; onGo: () => void;
}> = ({ left, width, height, word, no, count, en, line, leaving, reduce, dark, onGo }) => {
  const [over, setOver] = useState(false);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 500, damping: 40, mass: 0.4 });
  const placed = placeWord(word);
  const ww = wordWidth(word);
  const cap = Math.min(height * 0.34, (width * 0.78) / ww);
  const n = placed.length;
  return (
    <div className="absolute top-0 h-full bg-madde-paper dark:bg-madde-black" style={{ left, width }}>
      <div className={`absolute left-0 top-0 bottom-0 w-px ${line}`} />
      <div role="link" tabIndex={0} data-nav aria-label={`${en ? 'Next part' : 'Sonraki bölüm'}: ${word}`}
        className="group absolute inset-0 flex flex-col items-center justify-center cursor-pointer outline-none"
        onClick={onGo} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onGo(); } }}
        onMouseEnter={() => setOver(true)} onMouseLeave={() => setOver(false)}
        onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); }}>
        <p className={`${MONO} text-madde-gray dark:text-zinc-500 mb-8 md:mb-10`}>
          {two(no)} / {two(count)} — {en ? 'Next part' : 'Sonraki bölüm'}
        </p>
        <div className="relative" style={{ width: ww * cap, height: cap * 1.06 }}>
          {placed.map(({ ch, at, w }, i) => (
            <KickLetter key={i} left={at * cap} w={w} cap={cap} ch={ch} dark={dark} off={reduce || leaving}>
              <motion.div style={{ originX: 0 }}
                animate={leaving ? { x: width - at * cap + 120, scaleX: 3.2 } : { x: 0, scaleX: 1 }}
                transition={leaving ? { duration: 0.55, delay: (n - 1 - i) * 0.045, ease: [0.55, 0, 0.9, 0.4] } : { duration: 0 }}>
                <svg viewBox={`0 -0.03 ${w} 1.06`} width={w * cap} height={cap * 1.06} className="block overflow-visible" aria-hidden>
                  <path d={glyphPath(ch)} fillRule="evenodd" stroke="currentColor" strokeWidth={1.2} vectorEffect="non-scaling-stroke"
                    className={`transition-[fill] duration-500 ${leaving ? 'fill-current' : 'fill-transparent group-hover:fill-current'}`} />
                </svg>
              </motion.div>
            </KickLetter>
          ))}
        </div>
        {/* the word at the pointer */}
        {!reduce && (
          <motion.div className={`${MONO} absolute top-0 left-0 pointer-events-none whitespace-nowrap font-bold`}
            style={{ x: sx, y: sy }} animate={{ opacity: over && !leaving ? 1 : 0 }} transition={{ duration: 0.2 }}>
            <span className="block translate-x-5 translate-y-5 px-3 py-2 border bg-madde-paper text-madde-black border-madde-black dark:bg-madde-black dark:text-white dark:border-white">
              {en ? `Enter ${word} →` : `${word} bölümüne geç →`}
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
};

// A work's film or picture on its own, over the whole page: films with sound and their controls. It grows out of
// its frame in the bands while the page darkens around it, and shrinks back into that frame on closing. The arrows
// and the arrow keys go through the work's other films and pictures; Esc, the close button or the dark around closes it.
const Viewer: React.FC<{
  title: string; media: Media[]; index: number; from: DOMRect; en: boolean; reduce: boolean;
  onIndex: (i: number) => void; onClose: () => void;
}> = ({ title, media, index, from, en, reduce, onIndex, onClose }) => {
  const m = media[index], n = media.length;
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const first = useRef(index).current;            // the one it was opened on, which can go back to its frame
  const home = useRef<DOMRect | null>(null);      // where that one sits when open
  const closing = useRef(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const step = (d: number) => { if (!closing.current) onIndex((index + d + n) % n); };
  const parts = () => {
    const root = scope.current;
    return { el: root?.querySelector<HTMLElement>('[data-media]'), bg: root?.querySelector('[data-bg]'), bar: root?.querySelector('[data-bar]') };
  };
  const flip = (to: DOMRect) => ({ x: from.left - to.left, y: from.top - to.top, scale: from.width / to.width });

  useLayoutEffect(() => {
    const html = document.documentElement, was = html.style.overflow;
    html.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    const { el, bg, bar } = parts();
    if (el && bg && bar) {
      if (reduce) { animate(bg, { opacity: 1 }, { duration: 0.2 }); animate(bar, { opacity: 1 }, { duration: 0.2 }); }
      else {
        el.style.transform = 'none';
        const to = el.getBoundingClientRect(), f = flip(to);
        home.current = to;
        el.style.transformOrigin = '0 0';
        el.style.transform = `translate(${f.x}px, ${f.y}px) scale(${f.scale})`;   // in its frame before the first paint
        animate(el, { x: [f.x, 0], y: [f.y, 0], scale: [f.scale, 1] }, { duration: 0.6, ease: EASE });
        animate(bg, { opacity: [0, 1] }, { duration: 0.45, ease: 'easeOut' });
        animate(bar, { opacity: [0, 1] }, { duration: 0.3, delay: 0.3 });
      }
    }
    return () => { html.style.overflow = was; };
  }, []);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    const { el, bg, bar } = parts();
    if (!el || !bg || !bar) { onClose(); return; }
    el.querySelector('video')?.pause();
    if (!reduce && index === first && home.current) animate(el, flip(home.current), { duration: 0.5, ease: EASE });
    else animate(el, { opacity: 0 }, { duration: 0.2 });
    animate(bar, { opacity: 0 }, { duration: 0.15 });
    animate(bg, { opacity: 0 }, { duration: reduce ? 0.15 : 0.5, ease: 'easeIn' }).then(onClose);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight' && n > 1) step(1);
      else if (e.key === 'ArrowLeft' && n > 1) step(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  const size: React.CSSProperties = { aspectRatio: String(m.ar), width: `min(100%, calc((100svh - 8rem) * ${m.ar}))` };
  const arrow = (d: number) => (
    <button onClick={() => step(d)} aria-label={d < 0 ? (en ? 'Previous' : 'Önceki') : (en ? 'Next' : 'Sonraki')} className="p-2 hover:opacity-60 transition-opacity">
      <svg viewBox="0 0 16 10" className={`w-4 h-2.5 ${d < 0 ? 'rotate-180' : ''}`} aria-hidden><path d="M0 5h14M10 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
    </button>
  );
  return createPortal(
    <div ref={scope} className="fixed inset-0 z-[9000] text-white flex flex-col" role="dialog" aria-modal aria-label={title}>
      <div data-bg className="absolute inset-0 bg-[#0e0e0e]" style={{ opacity: 0 }} onClick={close} />
      <div data-bar className={`${MONO} relative shrink-0 h-16 px-5 md:px-8 flex items-center justify-between gap-6`} style={{ opacity: 0 }}>
        <span className="truncate"><span className="font-bold">{title}</span><span className="text-white/50"> — {m.film ? 'Film' : (en ? 'Picture' : 'Görsel')}</span></span>
        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          {n > 1 && arrow(-1)}
          <span className="tabular-nums">{two(index + 1)}<span className="text-white/50"> / {two(n)}</span></span>
          {n > 1 && arrow(1)}
          <button ref={closeRef} onClick={close} className="ml-2 md:ml-6 flex items-center gap-2 hover:opacity-60 transition-opacity outline-none">
            {en ? 'Close' : 'Kapat'}
            <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" aria-hidden><path d="M1 1l8 8M9 1 1 9" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </div>
      </div>
      <div className="relative flex-1 min-h-0 px-5 md:px-16 pb-10 pointer-events-none">
        <div className="relative w-full h-full">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={m.src} className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <div data-media className="max-w-full pointer-events-auto" style={size}>
                {m.film
                  ? <video src={m.src} poster={m.still} controls autoPlay loop playsInline className="block w-full h-full bg-black" />
                  : <Picture src={m.src} still={m.still} />}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>,
    document.body,
  );
};

// a picture open on its own; a moving one shows its still until all of it has come
const Picture: React.FC<{ src: string; still?: string }> = ({ src, still }) => {
  const [ready, setReady] = useState(!still);
  useEffect(() => {
    if (!still) return;
    const im = new Image();
    im.onload = () => setReady(true);
    im.src = src;
    return () => { im.onload = null; };
  }, [src, still]);
  return <img src={ready ? src : still} alt="" className="block w-full h-full object-contain" />;
};
