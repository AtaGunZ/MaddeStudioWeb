import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FRAGMENTS } from '../constants';
import { ContentText, Fragment, Language } from '../types';
import { motion, useReducedMotion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';

interface FragmentsProps {
  language: Language;
}

const MONO = 'font-mono text-[10px] md:text-[11px] uppercase tracking-widest';
const MUTED = 'text-madde-gray dark:text-zinc-500';
const EASE = [0.65, 0, 0.35, 1] as const;
const CURVE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const FG = 'fill-madde-black dark:fill-madde-white';
const BG = 'fill-madde-paper dark:fill-madde-black';
const LINE = 'stroke-madde-black dark:stroke-madde-white';
const two = (v: number) => String(v).padStart(2, '0');
// the mark: a square with the circle taken out of its bottom left corner (public/logos/LogoWhiteTransparent.svg)
const MARK = 'M0,833.33v166.67h166.67C74.62,1000,0,925.38,0,833.33Z M0,0v833.33c0-92.05,74.62-166.67,166.67-166.67s166.67,74.62,166.67,166.67-74.62,166.67-166.67,166.67h833.33V0H0Z';

// what a fragment holds, counted from its blocks: sections, tables, figures and the words of the language shown
interface Facts { sections: number; tables: number; figures: number; words: number }
const factsOf = (f: Fragment, language: Language): Facts => {
  let sections = 0, tables = 0, figures = 0, words = 0;
  const count = (c?: ContentText) => { words += (c?.[language] ?? '').split(/\s+/).filter(Boolean).length; };
  for (const b of f.blocks ?? []) {
    if (b.kind === 'heading') sections++;
    else if (b.kind === 'text' || b.kind === 'credits') count(b.content);
    else if (b.kind === 'table') { tables++; b.rows.forEach(r => r.forEach(count)); }
    else if (b.kind === 'specs') b.rows.forEach(r => count(r.value));
    else if (b.kind === 'figure' || b.kind === 'image' || b.kind === 'image-pair') figures++;
    else if (b.kind === 'cards') figures += b.items.length;
  }
  if (!f.blocks?.length) count(f.content);
  return { sections, tables, figures, words };
};
let FACTS: Record<Language, Facts[]> | null = null;
const factsFor = (language: Language) => {
  FACTS ??= { [Language.EN]: FRAGMENTS.map(f => factsOf(f, Language.EN)), [Language.TR]: FRAGMENTS.map(f => factsOf(f, Language.TR)) };
  return FACTS[language];
};
const factLine = (p: Facts, en: boolean) => [
  p.sections ? `${p.sections} ${en ? (p.sections === 1 ? 'section' : 'sections') : 'bölüm'}` : '',
  p.tables ? `${p.tables} ${en ? (p.tables === 1 ? 'table' : 'tables') : 'tablo'}` : '',
  p.figures ? `${p.figures} ${en ? (p.figures === 1 ? 'figure' : 'figures') : 'şekil'}` : '',
  `${Math.max(1, Math.round(p.words / 200))} ${en ? 'min read' : 'dk okuma'}`,
].filter(Boolean).join(' · ');

// the stage's size, in whole pixels, only when it really changes
const useStage = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width), h = Math.round(e.contentRect.height);
      setSize(p => (p.w === w && p.h === h ? p : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
};
// the face loaded, so titles are measured in it
const useFonts = () => {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let live = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => { if (live) setOk(true); });
    return () => { live = false; };
  }, []);
  return ok;
};
let ctx: CanvasRenderingContext2D | null = null;
const textWidth = (t: string, weight: number) => {        // per pixel of font size
  ctx ??= document.createElement('canvas').getContext('2d');
  if (!ctx) return t.length * 0.62;
  ctx.font = `${weight} 100px "Helvetica Neue LT Pro", "Helvetica Neue", Helvetica, Arial, sans-serif`;
  return ctx.measureText(t).width / 100;
};

interface PartProps {
  language: Language;
  hover: number | null;
  setHover: (i: number | null) => void;
  go: (i: number) => void;
  reduce: boolean | null;
}

// ─── Rays ─────────────────────────────────────────────────────────────────────────────────────────────────────────
// The light study's system: a sun on the bottom left corner, touching both edges, a sixth of the stage across like the
// mark's circle, and the fragments as rays fanning out from it between a flat and an upright one, thin solid rays
// between them. Each carries its title; past the title the ray opens into a window onto its cover.
const Rays: React.FC<PartProps> = ({ language, hover, setHover, go, reduce }) => {
  const [ref, { w: W, h: H }] = useStage();
  const fonts = useFonts();
  const [open, setOpen] = useState(!!reduce);
  useEffect(() => { if (open || !W) return; const id = requestAnimationFrame(() => setOpen(true)); return () => cancelAnimationFrame(id); }, [W, open]);
  const n = FRAGMENTS.length;

  let g: null | {
    R: number; cx: number; cy: number; thin: { pts: string; mid: number }[];
    rays: { mid: number; solid: string; win: string; box: { x: number; y: number; w: number; h: number }; s: number; numS: number; r0: number; t0: number; no: string; lines: string[] }[];
  } = null;
  if (W && H) {
    const R = Math.min(W, H) / 6, cx = R, cy = H - R;
    const P = (r: number, a: number) => { const t = a * Math.PI / 180; return [cx + r * Math.cos(t), cy - r * Math.sin(t)]; };
    const edge = (a: number) => {
      const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
      return Math.min(c > 1e-6 ? (W - cx) / c : Infinity, s > 1e-6 ? cy / s : Infinity);
    };
    const FAR = 2 * Math.hypot(W, H);
    const poly = (r1: number, r2: number, a1: number, a2: number) =>
      [P(r1, a1), P(r2, a1), P(r2, a2), P(r1, a2)].map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const A0 = 3, A1 = 87, TW = n > 5 ? 1 : 1.6, GAP = n > 5 ? 1.4 : 2.2;
    const fw = (A1 - A0 - (n + 1) * TW - 2 * n * GAP) / n;
    const thin: { pts: string; mid: number }[] = [];
    const rays: NonNullable<typeof g>['rays'] = [];
    let a = A0;
    for (let i = 0; i < n; i++) {
      thin.push({ pts: poly(R * 0.9, FAR, a, a + TW), mid: a + TW / 2 });
      a += TW + GAP;
      const a1 = a, a2 = a + fw, mid = a + fw / 2, half = (fw / 2) * Math.PI / 180;
      a += fw + GAP;
      const L = edge(mid), r0 = R * 1.4;
      const no = two(n - i), title = FRAGMENTS[i].title[language].toUpperCase();
      const numS = Math.max(10, Math.min(13, R * 0.1));
      const numW = textWidth(no, 400) * numS + numS * 1.6;
      // on one line, or on two where one would come out too small (a short ray on a narrow screen)
      const room = L - r0 - numW, across = 2 * r0 * Math.sin(half);
      const fit = (ls: string[]) => {
        const k = Math.max(...ls.map(l => textWidth(l, 700)));
        return { ls, k, s: Math.min((0.6 * across) / (ls.length === 1 ? 1 : 2.3), (0.62 * room) / k, 132) };
      };
      let best = fit([title]);
      const sp = [...title.matchAll(/ /g)].map(m => m.index!);
      if (best.s < 16 && sp.length) {
        const cut = sp.reduce((p, q) => (Math.abs(q - title.length / 2) < Math.abs(p - title.length / 2) ? q : p));
        const pair = fit([title.slice(0, cut), title.slice(cut + 1)]);
        if (pair.s > best.s) best = pair;
      }
      const s = Math.max(9, best.s), lines = best.ls, k = best.k;
      const t0 = r0 + numW + 0.25 * s, rw = t0 + k * s + 0.7 * s;
      const hasWin = L - rw > Math.max(40, 0.12 * L);
      const corners = [P(rw, a1), P(rw, a2), P(edge(a1), a1), P(edge(a2), a2)];
      const x0 = Math.max(0, Math.min(...corners.map(p => p[0]))), y0 = Math.max(0, Math.min(...corners.map(p => p[1])));
      const x1 = Math.min(W, Math.max(...corners.map(p => p[0]))), y1 = Math.min(H, Math.max(...corners.map(p => p[1])));
      rays.push({
        mid, s, numS, r0, t0, no, lines,
        solid: poly(R * 0.9, hasWin ? rw - 0.35 * s : FAR, a1, a2),
        win: hasWin ? poly(rw, FAR, a1, a2) : '',
        box: { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) },
      });
    }
    thin.push({ pts: poly(R * 0.9, FAR, a, a + TW), mid: a + TW / 2 });
    g = { R, cx, cy, thin, rays };
  }
  void fonts;   // measured again once the face has loaded

  const turn = (mid: number, delay: number): React.CSSProperties => g ? {
    transformOrigin: `${g.cx}px ${g.cy}px`, transformBox: 'view-box',
    transform: open ? 'rotate(0deg)' : `rotate(${mid}deg)`, opacity: open ? undefined : 0,
    transition: `transform 1.4s ${CURVE} ${delay}s, opacity 0.6s ease ${open ? delay : 0}s`,
  } : {};

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height: 'max(460px, calc(100svh - 15.25rem))' }}>
      {g && (
        <svg width={W} height={H} className="absolute inset-0 block overflow-hidden" onPointerLeave={() => setHover(null)}>
          <defs>
            {g.rays.map((r, i) => r.win && <clipPath key={i} id={`ray-${i}`}><polygon points={r.win} /></clipPath>)}
          </defs>
          {g.thin.map((t, i) => <polygon key={`t${i}`} points={t.pts} className={FG} style={turn(t.mid, 0.05 + i * 0.07)} />)}
          {g.rays.map((r, i) => {
            const on = hover === i, dim = hover !== null && !on;
            return (
              <g key={i} role="link" tabIndex={0} data-nav aria-label={FRAGMENTS[i].title[language]}
                className="cursor-pointer outline-none"
                onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                onClick={() => go(i)} onKeyDown={e => { if (e.key === 'Enter') go(i); }}
                style={turn(r.mid, 0.12 + i * 0.07)}>
                <g style={{ opacity: dim ? 0.38 : 1, transition: 'opacity 0.5s ease' }}>
                  <polygon points={r.solid} className={FG} />
                  {r.win && (
                    <g clipPath={`url(#ray-${i})`}>
                      <polygon points={r.win} className={FG} fillOpacity={0.08} />
                      <image href={FRAGMENTS[i].image} x={r.box.x} y={r.box.y} width={r.box.w} height={r.box.h}
                        preserveAspectRatio="xMidYMid slice"
                        style={{ filter: on ? 'none' : 'grayscale(1)', opacity: on ? 1 : 0.72, transition: 'filter 0.6s ease, opacity 0.6s ease' }} />
                    </g>
                  )}
                  <g transform={`translate(${g.cx} ${g.cy}) rotate(${-r.mid})`} className={BG}>
                    <text x={r.r0} y={0} dominantBaseline="central" fontSize={r.numS} letterSpacing="0.18em">{r.no}</text>
                    <text fontSize={r.s} fontWeight={700} letterSpacing="-0.01em" dominantBaseline="central">
                      {r.lines.map((l, j) => <tspan key={j} x={r.t0} y={(j - (r.lines.length - 1) / 2) * r.s * 1.02}>{l}</tspan>)}
                    </text>
                  </g>
                </g>
              </g>
            );
          })}
          <circle cx={g.cx} cy={g.cy} r={g.R} className={FG} />
          <g transform={`translate(${g.cx - g.R * 0.3} ${g.cy - g.R * 0.3}) scale(${(g.R * 0.6) / 1000})`} className={BG}>
            <path d={MARK} />
          </g>
        </svg>
      )}
    </div>
  );
};

// ─── Squares ──────────────────────────────────────────────────────────────────────────────────────────────────────
// The mark's construction (GR 2): squares sharing the bottom left corner, each the golden part of the one before, a
// circle in the corner. Each fragment is a square, the newest the largest. The one pointed at fills with its cover
// and the circle takes the mark's measure in it, a third of its side, so that square becomes the mark; the others
// stay drawn in hairline. Titles hang off the squares' corners on leader lines, as on a drawing.
const Squares: React.FC<PartProps & { facts: Facts[] }> = ({ language, hover, setHover, go, reduce, facts }) => {
  const [ref, { w: W, h: H }] = useStage();
  const en = language === Language.EN;
  const n = FRAGMENTS.length;
  const narrow = W > 0 && W < 768;
  const S = narrow ? W : Math.min(H, W * 0.5);
  const q = n <= 1 ? 1 : Math.max(0.618, Math.pow(0.3, 1 / (n - 1)));
  const sides = FRAGMENTS.map((_, k) => S * Math.pow(q, k));
  const act = hover ?? 0;
  const last = sides[n - 1];
  const rest = { r: last / 2, cx: last / 2, cy: S - last / 2 };
  const mark = { r: sides[act] / 6, cx: sides[act] / 6, cy: S - sides[act] / 6 };
  const gx = Math.round(Math.min(72, Math.max(32, W * 0.04)));
  const gaps = sides.map((s, k) => (k < n - 1 ? s - sides[k + 1] : s));
  const fs = Math.round(Math.min(60, Math.max(20, Math.min(...gaps) * 0.23)));

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let k = -1;
    sides.forEach((s, i) => { if (x <= s && y >= S - s) k = i; });
    setHover(k >= 0 ? k : null);
  };

  const label = (k: number) => (
    <>
      <p className={`${MONO} ${MUTED} flex gap-4`}>
        <span className="text-madde-black dark:text-madde-white">{two(n - k)}</span>
        <span>{FRAGMENTS[k].date}</span>
        <span>{FRAGMENTS[k].type[language]}</span>
      </p>
      <h3 className="font-bold tracking-tight leading-[0.98] mt-2 transition-opacity duration-500"
        style={{ fontSize: narrow ? 26 : fs, opacity: hover === null || hover === k ? 1 : 0.35 }}>
        {FRAGMENTS[k].title[language]}
      </h3>
      <p className={`${MONO} ${MUTED} mt-2`}>{factLine(facts[k], en)}</p>
    </>
  );

  return (
    <div className="px-6 md:px-12">
      <div ref={ref} className="relative w-full select-none" style={narrow ? { height: W || undefined } : { height: 'max(460px, calc(100svh - 18.25rem))' }}>
        {S > 0 && (
          <svg width={S} height={S} className="absolute left-0 top-0 block overflow-visible cursor-pointer" data-nav
            onPointerMove={pick} onPointerLeave={() => setHover(null)} onClick={() => go(act)}>
            <defs>
              {sides.map((s, k) => <clipPath key={k} id={`sq-${k}`}><rect x={0} y={S - s} width={s} height={s} /></clipPath>)}
            </defs>
            {FRAGMENTS.map((f, k) => (
              <image key={f.id} href={f.image} x={0} y={S - sides[k]} width={sides[k]} height={sides[k]} clipPath={`url(#sq-${k})`}
                preserveAspectRatio="xMidYMid slice" style={{ opacity: k === act ? 1 : 0, transition: 'opacity 0.7s ease' }} />
            ))}
            {sides.map((s, k) => (
              <rect key={k} x={0.5} y={S - s + 0.5} width={s - 1} height={s - 1} fill="none" className={LINE}
                strokeOpacity={k === act ? 0.9 : 0.4} strokeDasharray={k === act ? undefined : '3 5'}
                style={{ transition: 'stroke-opacity 0.5s ease' }} />
            ))}
            <circle cx={last / 2} cy={S - last / 2} r={last / 2 - 0.5} fill="none" className={LINE} strokeOpacity={0.3} strokeDasharray="3 5" />
            <motion.circle className={BG} initial={reduce ? mark : rest} animate={mark}
              transition={{ duration: 0.9, ease: EASE, delay: hover === null ? 0.5 : 0 }} />
            {!narrow && sides.map((s, k) => (
              <g key={k} className={LINE} style={{ opacity: hover === null || hover === k ? 1 : 0.35, transition: 'opacity 0.5s ease' }}>
                <line x1={s} y1={S - s} x2={S + gx - 10} y2={S - s} strokeOpacity={0.5} strokeDasharray="2 4" />
                <circle cx={s} cy={S - s} r={2.5} className={FG} stroke="none" />
              </g>
            ))}
          </svg>
        )}
        {!narrow && S > 0 && sides.map((s, k) => (
          <div key={k} role="link" tabIndex={0} data-nav className="absolute cursor-pointer outline-none"
            style={{ left: S + gx, top: S - s - 7, right: 0, maxWidth: 720 }}
            onPointerEnter={() => setHover(k)} onPointerLeave={() => setHover(null)}
            onFocus={() => setHover(k)} onBlur={() => setHover(null)}
            onClick={() => go(k)} onKeyDown={e => { if (e.key === 'Enter') go(k); }}>
            {label(k)}
          </div>
        ))}
      </div>
      {narrow && (
        <ol className="mt-8 border-t border-black/10 dark:border-white/10">
          {FRAGMENTS.map((f, k) => (
            <li key={f.id} className="border-b border-black/10 dark:border-white/10">
              <a href={`/fragments/${f.id}`} data-nav className="block py-6"
                onClick={e => { e.preventDefault(); go(k); }}>{label(k)}</a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};

export const Fragments: React.FC<FragmentsProps> = ({ language }) => {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const squares = new URLSearchParams(useLocation().search).get('v') === 'kare';
  const en = language === Language.EN;
  const facts = factsFor(language);
  const [hover, setHover] = useState<number | null>(null);
  const go = (i: number) => navigate(`/fragments/${FRAGMENTS[i].id}`);
  const n = FRAGMENTS.length;
  const years = FRAGMENTS.map(f => Number(f.date.slice(-4))).filter(Boolean);
  const span = years.length ? (Math.min(...years) === Math.max(...years) ? `${years[0]}` : `${Math.min(...years)}–${Math.max(...years)}`) : '';
  const act = hover ?? 0;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`pt-28 md:pt-32 ${squares ? 'pb-12' : ''} min-h-screen`}
    >
      <header className="px-6 md:px-12 flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6 md:mb-8">
        <div>
          <p className={`${MONO} ${MUTED} mb-3`}>Fragments · {two(n)} · {span}</p>
          <p className="text-[15px] md:text-[17px] leading-relaxed max-w-lg">
            {en
              ? 'Notes, sketches and technical documents from the studio: what we work out on the way to a work.'
              : 'Stüdyodan notlar, eskizler ve teknik dokümanlar: bir işe giderken yolda çözdüklerimiz.'}
          </p>
        </div>
        {!squares && (
          <div className="md:text-right">
            <p className={`${MONO} ${MUTED}`}>{two(n - act)} · {FRAGMENTS[act].date} · {FRAGMENTS[act].type[language]}</p>
            <p className={`${MONO} ${MUTED} mt-1.5`}>{factLine(facts[act], en)}</p>
          </div>
        )}
      </header>
      {squares
        ? <Squares language={language} hover={hover} setHover={setHover} go={go} reduce={reduce} facts={facts} />
        : <Rays language={language} hover={hover} setHover={setHover} go={go} reduce={reduce} />}
      <ol className="sr-only">
        {FRAGMENTS.map(f => <li key={f.id}><a href={`/fragments/${f.id}`}>{f.title[language]}</a></li>)}
      </ol>
    </motion.section>
  );
};
