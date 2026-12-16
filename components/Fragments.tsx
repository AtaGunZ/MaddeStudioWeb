import React, { useEffect, useRef, useState } from 'react';
import { FRAGMENTS } from '../constants';
import { ContentText, Fragment, Language } from '../types';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

interface FragmentsProps {
  language: Language;
}

const MONO = 'font-mono text-[10px] md:text-[11px] uppercase tracking-widest';
const EASE = [0.65, 0, 0.35, 1] as const;

// A fragment's fingerprint: its blocks laid along a line in the order they are written, each as long as it takes to
// read. A heading is a hairline across, a table a solid block, text a low thin band, a figure or a picture a dot.
// The line itself is as long as the fragment, on a log scale, so a long document and a short note read as such.
type Mark = { at: number; w: number; kind: 'section' | 'sub' | 'text' | 'table' | 'figure' };
interface Print { marks: Mark[]; total: number; sections: number; tables: number; figures: number; words: number }

const len = (c?: ContentText) => (c?.[Language.EN] ?? '').length;
const FIGURE = 900;                      // what a figure or a picture weighs, in characters of text

const printOf = (f: Fragment, language: Language): Print => {
  const raw: { w: number; kind: Mark['kind'] }[] = [];
  let sections = 0, tables = 0, figures = 0, words = 0;
  const count = (c?: ContentText) => { words += (c?.[language] ?? '').split(/\s+/).filter(Boolean).length; };
  for (const b of f.blocks ?? []) {
    switch (b.kind) {
      case 'heading': sections++; raw.push({ w: 0, kind: b.level === 3 ? 'sub' : 'section' }); break;
      case 'text': case 'credits': count(b.content); raw.push({ w: len(b.content), kind: 'text' }); break;
      case 'table': {
        tables++;
        let w = b.columns.reduce((s, c) => s + len(c), 0);
        b.rows.forEach(r => r.forEach(c => { w += len(c); count(c); }));
        raw.push({ w, kind: 'table' }); break;
      }
      case 'specs': {
        let w = 0; b.rows.forEach(r => { w += len(r.label) + len(r.value); count(r.value); });
        raw.push({ w, kind: 'table' }); break;
      }
      case 'figure': case 'image': case 'image-pair': figures++; raw.push({ w: FIGURE, kind: 'figure' }); break;
      case 'cards': figures += b.items.length; raw.push({ w: FIGURE * b.items.length, kind: 'figure' }); break;
    }
  }
  if (!raw.length && f.content) { count(f.content); raw.push({ w: len(f.content), kind: 'text' }); }
  const total = Math.max(1, raw.reduce((s, m) => s + m.w, 0));
  let at = 0;
  const marks = raw.map(m => { const k = { at: at / total, w: m.w / total, kind: m.kind }; at += m.w; return k; });
  return { marks, total, sections, tables, figures, words };
};

const Fingerprint: React.FC<{ print: Print; reach: number; reduce: boolean | null; delay: number }> = ({ print, reach, reduce, delay }) => (
  <motion.svg viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden
    className="block h-6 md:h-7 overflow-visible" style={{ width: `${reach * 100}%` }}
    initial={reduce ? false : { clipPath: 'inset(0 100% 0 0)' }} animate={{ clipPath: 'inset(0 0% 0 0)' }}
    transition={{ duration: 1.4, delay, ease: EASE }}>
    <line x1="0" y1="20" x2="1000" y2="20" stroke="currentColor" strokeOpacity="0.18" vectorEffect="non-scaling-stroke" />
    {print.marks.map((m, i) => {
      const x = m.at * 1000, w = Math.max(m.w * 1000, 0.6);
      switch (m.kind) {
        case 'section': return <line key={i} x1={x} y1="0" x2={x} y2="24" stroke="currentColor" vectorEffect="non-scaling-stroke" />;
        case 'sub': return <line key={i} x1={x} y1="8" x2={x} y2="24" stroke="currentColor" strokeOpacity="0.6" vectorEffect="non-scaling-stroke" />;
        case 'table': return <rect key={i} x={x} y="9" width={w} height="11" fill="currentColor" fillOpacity="0.85" />;
        case 'text': return <rect key={i} x={x} y="17" width={w} height="3" fill="currentColor" fillOpacity="0.4" />;
        default: return <line key={i} x1={x + w / 2} y1="13" x2={x + w / 2} y2="13" stroke="currentColor" strokeWidth="5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
      }
    })}
  </motion.svg>
);

// measured once, for both languages (the reading time counts the words of the language shown)
let PRINTS: Record<Language, Print[]> | null = null;
const printsFor = (language: Language) => {
  PRINTS ??= { [Language.EN]: FRAGMENTS.map(f => printOf(f, Language.EN)), [Language.TR]: FRAGMENTS.map(f => printOf(f, Language.TR)) };
  return PRINTS[language];
};

export const Fragments: React.FC<FragmentsProps> = ({ language }) => {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const en = language === Language.EN;
  const list = printsFor(language);
  const most = Math.max(...list.map(p => p.total));
  const reachOf = (p: Print) => most <= 2000 ? 1 : Math.min(1, Math.max(0.22, 0.22 + 0.78 * Math.log(Math.max(1, p.total / 2000)) / Math.log(most / 2000)));
  const years = FRAGMENTS.map(f => Number(f.date.slice(-4))).filter(Boolean);
  const span = years.length ? (Math.min(...years) === Math.max(...years) ? `${years[0]}` : `${Math.min(...years)}–${Math.max(...years)}`) : '';

  // the cover of the fragment pointed at follows the pointer (only where there is one), easing after it; the loop
  // runs only while it is catching up
  const [hover, setHover] = useState(-1);
  const coverRef = useRef<HTMLDivElement>(null);
  const [fine] = useState(() => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  useEffect(() => {
    if (!fine) return;
    let x = -999, y = -999, tx = x, ty = y, raf = 0;
    const step = () => {
      raf = 0;
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      if (Math.abs(tx - x) < 0.3 && Math.abs(ty - y) < 0.3) { x = tx; y = ty; }
      const el = coverRef.current;
      if (el) el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
      if (x !== tx || y !== ty) raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      tx = e.clientX + 32; ty = e.clientY - 140;
      if (x < -900) { x = tx; y = ty; }
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); if (raf) cancelAnimationFrame(raf); };
  }, [fine]);

  const muted = 'text-madde-gray dark:text-zinc-500';
  const n = FRAGMENTS.length;
  const two = (v: number) => String(v).padStart(2, '0');

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-36 md:pt-44 pb-24 px-6 md:px-12 min-h-screen"
    >
      <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
        <div>
          <p className={`${MONO} ${muted} mb-4`}>Fragments · {two(n)} · {span}</p>
          <p className="text-[15px] md:text-[17px] leading-relaxed max-w-xl">
            {en
              ? 'Notes, sketches and technical documents from the studio: what we work out on the way to a work.'
              : 'Stüdyodan notlar, eskizler ve teknik dokümanlar: bir işe giderken yolda çözdüklerimiz.'}
          </p>
        </div>
        <div className={`${MONO} ${muted} flex flex-wrap items-center gap-x-5 gap-y-2`} aria-hidden>
          <span className="flex items-center gap-2"><svg width="6" height="12"><line x1="3" y1="0" x2="3" y2="12" stroke="currentColor" /></svg>{en ? 'section' : 'bölüm'}</span>
          <span className="flex items-center gap-2"><svg width="14" height="12"><rect x="0" y="3" width="14" height="7" fill="currentColor" fillOpacity="0.85" /></svg>{en ? 'table' : 'tablo'}</span>
          <span className="flex items-center gap-2"><svg width="14" height="12"><rect x="0" y="8" width="14" height="2" fill="currentColor" fillOpacity="0.5" /></svg>{en ? 'text' : 'metin'}</span>
          <span className="flex items-center gap-2"><svg width="8" height="12"><circle cx="4" cy="6" r="2.5" fill="currentColor" /></svg>{en ? 'figure' : 'şekil'}</span>
        </div>
      </header>

      <ol className="group/list border-t border-black/10 dark:border-white/10" onPointerLeave={() => setHover(-1)}>
        {FRAGMENTS.map((item, index) => {
          const p = list[index];
          const minutes = Math.max(1, Math.round(p.words / 200));
          const facts = [
            p.sections ? `${p.sections} ${en ? (p.sections === 1 ? 'section' : 'sections') : 'bölüm'}` : '',
            p.tables ? `${p.tables} ${en ? (p.tables === 1 ? 'table' : 'tables') : 'tablo'}` : '',
            p.figures ? `${p.figures} ${en ? (p.figures === 1 ? 'figure' : 'figures') : 'şekil'}` : '',
            `${minutes} ${en ? 'min read' : 'dk okuma'}`,
          ].filter(Boolean).join(' · ');
          return (
            <motion.li
              key={item.id}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1 + index * 0.12, ease: EASE }}
              className="border-b border-black/10 dark:border-white/10"
            >
              <a
                href={`/fragments/${item.id}`}
                data-nav
                onClick={e => { e.preventDefault(); navigate(`/fragments/${item.id}`); }}
                onPointerEnter={() => setHover(index)}
                className={`grid grid-cols-[2.5rem_1fr_auto] md:grid-cols-[4rem_12rem_1fr_auto] gap-x-4 md:gap-x-8 py-7 md:py-10 items-start transition-opacity duration-500 ${fine && hover >= 0 && hover !== index ? 'opacity-35' : ''}`}
              >
                <span className={`${MONO} pt-1 md:pt-3`}>{two(n - index)}</span>
                <span className={`${MONO} ${muted} pt-1 md:pt-3 hidden md:flex flex-col gap-1.5`}>
                  <span>{item.date}</span>
                  <span>{item.type[language]}</span>
                </span>
                <span className="min-w-0 flex flex-col gap-4 md:gap-5">
                  <span className={`${MONO} ${muted} md:hidden`}>{item.date} · {item.type[language]}</span>
                  <span className="block font-bold tracking-tight leading-[0.95] text-[clamp(28px,5vw,80px)]">{item.title[language]}</span>
                  <Fingerprint print={p} reach={reachOf(p)} reduce={reduce} delay={0.35 + index * 0.12} />
                  <span className={`${MONO} ${muted}`}>{facts}</span>
                </span>
                <span className="flex flex-col items-end">
                  <img src={item.image} alt="" loading="lazy" decoding="async"
                    className="md:hidden w-14 h-14 object-cover bg-black/5 dark:bg-white/5" />
                  <svg viewBox="0 0 24 24" className={`hidden md:block w-7 h-7 mt-3 transition-transform duration-500 ${hover === index ? 'translate-x-1.5' : ''}`} aria-hidden>
                    <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </span>
              </a>
            </motion.li>
          );
        })}
      </ol>

      {fine && (
        <div ref={coverRef} aria-hidden
          className="fixed left-0 top-0 z-40 pointer-events-none w-[min(22vw,320px)] aspect-[4/5]"
          style={{ transform: 'translate3d(-999px,-999px,0)' }}>
          {FRAGMENTS.map((item, i) => (
            <img key={item.id} src={item.image} alt="" decoding="async"
              className="absolute inset-0 w-full h-full object-cover bg-madde-black transition-[opacity,transform] duration-500 ease-out"
              style={{ opacity: hover === i ? 1 : 0, transform: hover === i ? 'scale(1)' : 'scale(1.04)' }} />
          ))}
        </div>
      )}
    </motion.section>
  );
};
