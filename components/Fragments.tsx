import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { FRAGMENTS } from '../constants';
import { ContentText, Fragment, Language } from '../types';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';

interface FragmentsProps {
  language: Language;
}

// Fragments is the studio's writing: technical documents, notes, sketches, and more kinds to come. The pieces stand
// side by side as panels of their covers and the page's scroll walks through them: the one reached opens wide, in
// colour, with its title and first lines; the others stay narrow strips with their titles running up the edge. While
// they all fit, the strips share the width; once there are too many, the strips keep a set width and the row travels
// sideways to keep the open one in view. On a phone the same happens top to bottom.

const MONO = 'font-mono text-[10px] md:text-[11px] uppercase tracking-widest';
const MUTED = 'text-madde-gray dark:text-zinc-500';
const FG = 'text-madde-black dark:text-madde-white';
const two = (v: number) => String(v).padStart(2, '0');
const GAP = 8;
// the scroll it takes to pass one piece, in screen heights: shorter as there are more
const stepOf = (n: number) => (n <= 6 ? 0.7 : n <= 16 ? 0.5 : 0.36);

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
const factLine = (p: Facts, en: boolean) => [
  p.sections ? `${p.sections} ${en ? (p.sections === 1 ? 'section' : 'sections') : 'bölüm'}` : '',
  p.tables ? `${p.tables} ${en ? (p.tables === 1 ? 'table' : 'tables') : 'tablo'}` : '',
  p.figures ? `${p.figures} ${en ? (p.figures === 1 ? 'figure' : 'figures') : 'şekil'}` : '',
  `${Math.max(1, Math.round(p.words / 200))} ${en ? 'min read' : 'dk okuma'}`,
].filter(Boolean).join(' · ');

// how a fragment opens: the first paragraph of its first text, without markup, cut at a sentence
const openingOf = (f: Fragment, language: Language) => {
  const first = f.blocks?.find(b => b.kind === 'text') as { content?: ContentText } | undefined;
  const raw = (first?.content ?? f.content)?.[language] ?? '';
  const para = raw.split(/\n\s*\n/)[0].replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`#]/g, '').trim();
  if (para.length <= 240) return para;
  const cut = para.slice(0, 240).lastIndexOf('. ');
  return cut > 80 ? para.slice(0, cut + 1) : `${para.slice(0, 230).replace(/\s+\S*$/, '')}…`;
};

interface Item { f: Fragment; k: number; facts: Facts; opening: string }
let CACHE: Record<Language, Item[]> | null = null;
const itemsFor = (language: Language) => {
  const make = (lang: Language) => FRAGMENTS.map((f, k) => ({ f, k, facts: factsOf(f, lang), opening: openingOf(f, lang) }));
  CACHE ??= { [Language.EN]: make(Language.EN), [Language.TR]: make(Language.TR) };
  return CACHE[language];
};

// the panels' measures for a stage of this size: the open one's length and the strips', the row's whole length and
// how far it has to travel
interface Geo { L: number; vertical: boolean; strip: number; wide: number; travel: number }
const geoOf = (W: number, H: number, n: number, vertical: boolean): Geo => {
  const L = vertical ? H : W;
  if (n <= 1) return { L, vertical, strip: L, wide: L, travel: 0 };
  const ratio = vertical ? 4 : 5.5, min = vertical ? 58 : 76;
  let wide = L * Math.max(0.58, ratio / (ratio + n - 1));
  let strip = (L - wide - (n - 1) * GAP) / (n - 1);
  if (strip < min) { strip = min; wide = L * (vertical ? 0.62 : 0.6); }
  return { L, vertical, strip, wide, travel: Math.max(0, wide + (n - 1) * (strip + GAP) - L) };
};

export const Fragments: React.FC<FragmentsProps> = ({ language }) => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const en = language === Language.EN;

  // the kinds of writing there are, each a filter, counted; shown once there is more than one
  const all = itemsFor(language);
  const [kind, setKind] = useState<string | null>(null);
  const kinds: { key: string; label: string; count: number }[] = [];
  all.forEach(it => {
    const key = it.f.type[Language.EN];
    const have = kinds.find(t => t.key === key);
    if (have) have.count++; else kinds.push({ key, label: it.f.type[language], count: 1 });
  });
  let items = kind ? all.filter(it => it.f.type[Language.EN] === kind) : all;
  // a test on this machine: ?n=40 repeats the pieces to that many, to see the page with many more
  const test = typeof window !== 'undefined' && window.location.hostname === 'localhost' ? Number(new URLSearchParams(search).get('n')) || 0 : 0;
  if (test > 0 && items.length) items = Array.from({ length: test }, (_, i) => items[i % items.length]);
  const n = items.length;
  const years = all.map(it => Number(it.f.date.slice(-4))).filter(Boolean);
  const span = years.length ? (Math.min(...years) === Math.max(...years) ? `${years[0]}` : `${Math.min(...years)}–${Math.max(...years)}`) : '';

  const runRef = useRef<HTMLDivElement>(null);       // the tall run the scroll passes through
  const pinRef = useRef<HTMLDivElement>(null);       // the stage held in place meanwhile
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLAnchorElement | null)[]>([]);
  const colours = useRef<(HTMLImageElement | null)[]>([]);
  const shut = useRef<(HTMLDivElement | null)[]>([]);
  const open = useRef<(HTMLDivElement | null)[]>([]);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [upto, setUpto] = useState(0);              // covers are loaded up to this piece, as the row comes to them
  const last = useRef<number[]>([]);
  const geoRef = useRef<Geo | null>(null);
  const at = useRef(0);                               // the piece open now (rounded)
  const [fine] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

  // The scroll only chooses which piece is open; the change itself plays out in time, as it did under the pointer, so
  // the steps of a mouse wheel do not show. A change that comes while one is still running carries on from where it is.
  const pinTop = useRef(0);
  const anim = useRef({ p: 0, from: 0, to: 0, t0: 0, dur: 0, carry: false, ready: false });
  const goal = useCallback(() => {
    const run = runRef.current, pin = pinRef.current;
    if (!run || !pin || n <= 1) return 0;
    const step = (run.offsetHeight - pin.offsetHeight) / (n - 1);
    return Math.min(n - 1, Math.max(0, Math.round((pinTop.current - run.getBoundingClientRect().top) / step)));
  }, [n]);

  const paint = useCallback((p: number) => {
    const g = geoRef.current;
    if (!g) return;
    for (let k = 0; k < n; k++) {
      const a = Math.max(0, 1 - Math.abs(p - k));
      if (last.current[k] !== undefined && Math.abs(last.current[k] - a) < 0.0005) continue;
      last.current[k] = a;
      const size = `${(g.strip + (g.wide - g.strip) * a).toFixed(1)}px`;
      const el = panels.current[k];
      if (el) { if (g.vertical) { if (el.style.height !== size) el.style.height = size; } else if (el.style.width !== size) el.style.width = size; }
      const c = colours.current[k]; if (c) c.style.opacity = a.toFixed(3);
      const s = shut.current[k]; if (s) s.style.opacity = Math.max(0, 1 - a * 2.5).toFixed(3);
      const o = open.current[k];
      if (o) {
        const b = Math.max(0, (a - 0.55) / 0.45);
        o.style.opacity = b.toFixed(3);
        o.style.transform = `translate3d(0, ${((1 - b) * 18).toFixed(1)}px, 0)`;
      }
    }
    const off = Math.min(g.travel, Math.max(0, (p - 2) * (g.strip + GAP)));
    if (trackRef.current) trackRef.current.style.transform = g.vertical ? `translate3d(0, ${(-off).toFixed(1)}px, 0)` : `translate3d(${(-off).toFixed(1)}px, 0, 0)`;
    if (barRef.current) barRef.current.style.transform = `scaleX(${n <= 1 ? 1 : (p / (n - 1)).toFixed(4)})`;
  }, [n]);

  // measure the stage; on every scroll, follow the chosen piece (once a frame, and only while a change is running)
  useLayoutEffect(() => {
    const stage = stageRef.current, pin = pinRef.current;
    if (!stage || !pin) return;
    const A = anim.current;
    A.ready = false;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const now = performance.now(), to = goal();
      if (!A.ready) { A.p = A.from = A.to = to; A.dur = 0; A.ready = true; }
      else if (to !== A.to) {
        A.carry = A.p !== A.to;
        A.from = A.p; A.to = to; A.t0 = now;
        A.dur = Math.min(1500, 650 + 250 * Math.abs(to - A.from));
      }
      const u = A.dur ? Math.min(1, (now - A.t0) / A.dur) : 1;
      const e = A.carry ? 1 - (1 - u) ** 3 : u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
      A.p = A.from + (A.to - A.from) * e;
      at.current = A.to;
      if (countRef.current) countRef.current.textContent = two(A.to + 1);
      const g = geoRef.current;
      if (g) { const need = A.to + Math.ceil(g.L / (g.strip + GAP)) + 3; setUpto(u => (need > u ? need : u)); }
      paint(A.p);
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const measure = () => {
      pinTop.current = parseFloat(getComputedStyle(pin).top) || 0;
      const W = Math.round(stage.clientWidth), H = Math.round(stage.clientHeight);
      const g = geoOf(W, H, n, window.matchMedia('(max-width: 767px)').matches);
      const was = geoRef.current;
      if (!was || was.L !== g.L || was.vertical !== g.vertical || was.strip !== g.strip || was.wide !== g.wide) {
        geoRef.current = g; last.current = []; setGeo(g);
      }
      tick();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    measure();
    window.addEventListener('scroll', ask, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener('scroll', ask); if (raf) cancelAnimationFrame(raf); };
  }, [n, goal, paint]);
  useLayoutEffect(() => { last.current = []; paint(anim.current.p); }, [geo, paint]);

  // to a piece: the open one goes in, another is scrolled to
  const reach = (k: number) => {
    const run = runRef.current, pin = pinRef.current;
    if (!run || !pin || n <= 1) return;
    const step = (run.offsetHeight - pin.offsetHeight) / (n - 1);
    window.scrollTo({ top: window.scrollY + run.getBoundingClientRect().top - pinTop.current + k * step, behavior: 'smooth' });
  };
  const choose = (k: number, id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (k === at.current) navigate(`/fragments/${id}`); else reach(k);
  };
  const pick = (key: string | null) => {
    setKind(key);
    const run = runRef.current, pin = pinRef.current;
    if (run && pin && run.getBoundingClientRect().top < 0) {
      window.scrollTo({ top: window.scrollY + run.getBoundingClientRect().top - pinTop.current });
    }
  };

  const tab = (on: boolean) => `${MONO} transition-colors duration-300 ${on ? FG : `${MUTED} hover:text-madde-black dark:hover:text-madde-white`}`;
  const vertical = geo?.vertical ?? false;
  const wide = geo?.wide ?? 0;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-16 md:pt-[5.5rem] pb-16"
    >

      <div ref={runRef} className="relative" style={{ height: `calc(100svh - 4rem + ${Math.max(0, n - 1) * stepOf(n) * 100}svh)` }}>
        <div ref={pinRef} className="sticky top-16 md:top-[5.5rem] h-[calc(100svh-4rem)] md:h-[calc(100svh-5.5rem)] flex flex-col px-6 md:px-12">
          <header className="shrink-0 flex flex-col md:flex-row md:items-end md:justify-between gap-3 md:gap-6 pt-2 md:pt-3 mb-4 md:mb-6">
            <div>
              <p className={`${MONO} ${MUTED} mb-2 md:mb-3`}>Fragments · {two(FRAGMENTS.length)} · {span}</p>
              <p className="text-[14px] md:text-[17px] leading-snug md:leading-relaxed max-w-lg">
                {en
                  ? 'Notes, sketches and technical documents from the studio: what we work out on the way to a work.'
                  : 'Stüdyodan notlar, eskizler ve teknik dokümanlar: bir işe giderken yolda çözdüklerimiz.'}
              </p>
            </div>
            {kinds.length > 1 && (
              <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label={en ? 'Kinds' : 'Türler'}>
                <button type="button" className={tab(kind === null)} onClick={() => pick(null)}>
                  {en ? 'All' : 'Tümü'} <sup className="ml-0.5">{all.length}</sup>
                </button>
                {kinds.map(t => (
                  <button key={t.key} type="button" className={tab(kind === t.key)} onClick={() => pick(kind === t.key ? null : t.key)}>
                    {t.label} <sup className="ml-0.5">{t.count}</sup>
                  </button>
                ))}
              </nav>
            )}
          </header>
          <div ref={stageRef} className="relative flex-1 min-h-0 overflow-hidden">
            <div ref={trackRef} className={`absolute left-0 top-0 flex ${vertical ? 'flex-col w-full' : 'flex-row h-full'} will-change-transform`}
              style={{ gap: GAP }}>
              {items.map((it, k) => (
                <a key={`${it.f.id}-${k}`} ref={el => { panels.current[k] = el; }}
                  href={`/fragments/${it.f.id}`} data-nav onClick={choose(k, it.f.id)}
                  onFocus={() => { if (k !== at.current) reach(k); }}
                  className={`group relative block shrink-0 overflow-hidden bg-black/10 dark:bg-white/5 outline-none ${vertical ? 'w-full' : 'h-full'}`}
                  style={geo ? (vertical ? { height: geo.strip } : { width: geo.strip }) : undefined}>
                  {wide > 0 && [false, true].map(colour => (
                    <img key={String(colour)} ref={colour ? el => { colours.current[k] = el; } : undefined}
                      src={k <= upto ? it.f.image : undefined} alt="" decoding="async"
                      className={`absolute object-cover ${colour ? '' : 'grayscale brightness-[0.45]'} ${vertical ? 'left-0 top-1/2 w-full -translate-y-1/2' : 'top-0 left-1/2 h-full -translate-x-1/2'}`}
                      style={{ ...(vertical ? { height: wide } : { width: wide }), ...(colour ? { opacity: 0 } : {}) }} />
                  ))}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div ref={el => { shut.current[k] = el; }}
                    className={`absolute inset-0 text-white/75 group-hover:text-white transition-colors duration-300 pointer-events-none ${vertical ? 'px-4 flex items-center gap-4' : 'p-4 md:p-5 flex flex-col justify-between'}`}>
                    <span className={MONO}>{two(FRAGMENTS.length - it.k)}</span>
                    {vertical
                      ? <span className="font-bold text-[16px] leading-tight truncate">{it.f.title[language]}</span>
                      : <span className="font-bold text-[19px] whitespace-nowrap overflow-hidden text-ellipsis max-h-full self-start"
                          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{it.f.title[language]}</span>}
                  </div>
                  <div ref={el => { open.current[k] = el; }}
                    className="absolute left-0 bottom-0 p-6 md:p-10 text-white pointer-events-none"
                    style={{ width: vertical ? '100%' : Math.min(wide, 980), opacity: 0 }}>
                    <p className={`${MONO} text-white/70 flex flex-wrap gap-x-4 gap-y-1`}>
                      <span className="text-white">{two(FRAGMENTS.length - it.k)}</span><span>{it.f.date}</span><span>{it.f.type[language]}</span>
                    </p>
                    <h3 className="font-bold tracking-tight leading-[0.95] mt-3 text-[clamp(28px,4.4vw,76px)] max-w-[13em]">{it.f.title[language]}</h3>
                    <p className="mt-4 md:mt-5 max-w-xl text-white/80 text-[14px] md:text-[16px] leading-relaxed line-clamp-4 md:line-clamp-none">{it.opening}</p>
                    <p className={`${MONO} mt-4 md:mt-5 text-white/60 flex items-center gap-3`}>
                      {factLine(it.facts, en)}
                      <svg viewBox="0 0 24 24" className="w-4 h-4 text-white" aria-hidden><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
          <div className="h-12 md:h-14 shrink-0 flex items-center gap-5">
            <span className={`${MONO} tabular-nums`}><span ref={countRef}>01</span> <span className={MUTED}>/ {two(n)}</span></span>
            <div className="relative flex-1 h-px bg-black/15 dark:bg-white/15 cursor-pointer before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']"
              onClick={e => { const r = e.currentTarget.getBoundingClientRect(); reach(Math.round(((e.clientX - r.left) / r.width) * (n - 1))); }}>
              <div ref={barRef} className="absolute inset-0 origin-left bg-madde-black dark:bg-madde-white" style={{ transform: 'scaleX(0)' }} />
            </div>
            {fine && n > 1 && <span className={`${MONO} ${MUTED} hidden md:block`}>{en ? 'Scroll' : 'Kaydır'}</span>}
          </div>
        </div>
      </div>
    </motion.section>
  );
};
