import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Language, Project, WorkPart } from '../types';
import { GLYPHS } from './worksGlyphs';
import { useApp } from '../contexts/AppContext';

// One part of the work (Interactive, Product, Form) as three bands laid across the page, read by scrolling.
// The page holds still while scrolling moves the bands sideways; every work is one column through the three
// bands: its picture or film above, its words in the middle, its details below. The bands do not move as
// one: between two works the top band runs ahead and the bottom one lags, so the columns break into a
// brick bond, and as the next work arrives they close again into one straight column. Scrolling slows a
// little at each work, so it rests there without being held. More works make more columns and a longer
// scroll by themselves; a line at the foot marks where each one is.
// The page opens as the Works light closed: the part's name flies in from the left in the light study's
// letters, stretched and split into colour while fast, and the band lines draw out like straightened rays.

export interface BandPart { id: WorkPart; label: string }

interface Props {
  part: BandPart;
  parts: BandPart[];             // all three, for the way on to the next one
  projects: Project[];
  language: Language;
}

const RGB = ['#2430FF', '#FF2020', '#1EE4FF', '#FFE620'];   // the light study's colour slivers
const RHYTHM = [0.44, 0.36, 0.5, 0.4];                       // work column widths in turn (shares of the page width)
const BANDS = [0.47, 0.24];                                   // top and middle band heights (shares); the bottom takes the rest
const LEAD = [-0.2, 0, 0.15];                                 // how far each band runs ahead (−) or lags between two works
const DWELL = 0.85;                                           // 0: scrolling moves evenly; 1: it stops still at each work
const PACE = 1.15;                                            // page scrolled per pixel the bands move
const EASE = [0.65, 0, 0.35, 1] as const;

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const dwell = (u: number) => u - (DWELL * Math.sin(2 * Math.PI * u)) / (2 * Math.PI);

// a word in the light study's face: each letter as an SVG path (unit = cap height, y down)
const glyphPath = (ch: string) =>
  (GLYPHS[ch]?.c ?? []).map(c => {
    let d = '';
    for (let i = 0; i < c.length; i += 2) d += `${i ? 'L' : 'M'}${c[i]} ${(1 - c[i + 1]).toFixed(3)}`;
    return d + 'Z';
  }).join('');
const wordWidth = (w: string) => [...w].reduce((s, ch) => s + (GLYPHS[ch]?.w ?? 0.3), 0);

// what a work shows: its picture or film, and up to three details (pictures, film stills) from its pages
const detailsOf = (p: Project) => {
  const out: string[] = [];
  const add = (s?: string) => { if (s && s !== p.image && !out.includes(s) && !/\.(mp4|webm|mov)$/i.test(s)) out.push(s); };
  for (const g of p.gallery) {
    if (g.type === 'image') add(g.src);
    else if (g.type === 'group') g.items.forEach(i => add(i.src));
    else if (g.type === 'video') add(g.poster);
  }
  p.extraVideos?.forEach(v => add(v.poster));
  return out.slice(0, 3);
};
const yearsOf = (list: Project[]) => {
  const ys = list.flatMap(p => (p.year.match(/\d{4}/g) ?? []).map(Number));
  if (!ys.length) return '';
  const a = Math.min(...ys), b = Math.max(...ys);
  return a === b ? `${a}` : `${a}–${b}`;
};

interface Layout {
  vw: number; top: number; a: number; b: number; c: number; pad: number;
  cap: number; widths: number[]; lefts: number[]; stops: number[]; lens: number[]; total: number;
}

export const WorkBands: React.FC<Props> = ({ part, parts, projects, language }) => {
  const navigate = useNavigate();
  const { darkMode } = useApp();
  const reduce = !!useReducedMotion();
  const en = language === Language.EN;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bandRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const fillRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const [L, setL] = useState<Layout | null>(null);
  const [active, setActive] = useState(0);          // the column at rest: 0 the part's name, 1… the works, last the way on

  const word = part.label;
  const next = parts[(parts.findIndex(p => p.id === part.id) + 1) % parts.length];
  const cols = projects.length + 2;
  const landed = 0.35 + (word.length - 1) * 0.067 + 0.55;   // when the name's first letter has landed (s)
  const meta = useMemo(() => {
    const services = [...new Set(projects.flatMap(p => p.services))];
    return { years: yearsOf(projects), services };
  }, [projects]);

  // the bands' measures, from the page size
  useLayoutEffect(() => {
    const measure = () => {
      const st = stageRef.current; if (!st) return;
      const vw = st.clientWidth, vh = st.clientHeight, narrow = vw < 768;
      const top = narrow ? 76 : 100, rail = narrow ? 48 : 60, pad = narrow ? 16 : 28;
      const H = vh - top - rail, a = Math.round(H * BANDS[0]), b = Math.round(H * BANDS[1]), c = H - a - b;
      const ww = wordWidth(word);
      const cap = Math.min(a * 0.6, (vw * (narrow ? 0.86 : 0.9) - 2 * pad) / ww);
      const titleW = Math.max(vw * (narrow ? 0.86 : 0.42), ww * cap + 2 * pad);
      const workW = (i: number) => (narrow ? vw * 0.84 : Math.min(760, Math.max(360, vw * RHYTHM[i % RHYTHM.length])));
      const widths = [titleW, ...projects.map((_, i) => workW(i)), narrow ? vw * 0.84 : Math.max(380, vw * 0.42)];
      const lefts: number[] = []; let x = 0;
      for (const w of widths) { lefts.push(x); x += w; }
      const trackW = x;
      // where the bands stand when a column is at rest: the name at the start, each work in the middle, the way on at the end
      const stops = [0];
      for (let i = 1; i < cols - 1; i++) stops.push(Math.min(stops[i - 1] - 1, -(lefts[i] + widths[i] / 2 - vw / 2)));
      stops.push(Math.min(stops[cols - 2] - 1, -(trackW - vw)));
      const lens = stops.slice(1).map((s, i) => (stops[i] - s) * PACE);
      setL({ vw, top, a, b, c, pad, cap, widths, lefts, stops, lens, total: lens.reduce((s, v) => s + v, 0) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [word, projects, cols]);

  // scrolling moves the bands
  useEffect(() => {
    if (!L) return;
    let raf = 0, last = -1;
    const frame = () => {
      raf = 0;
      const root = rootRef.current; if (!root) return;
      const p = Math.min(L.total, Math.max(0, -root.getBoundingClientRect().top));
      let j = 0, acc = 0;
      while (j < L.lens.length - 1 && acc + L.lens[j] < p) acc += L.lens[j++];
      const u = c01((p - acc) / L.lens[j]);
      const e = reduce ? u : dwell(u);
      const d = L.stops[j] - L.stops[j + 1];
      const x = L.stops[j] - d * e;
      const bend = reduce ? 0 : Math.sin(Math.PI * e) * Math.min(d, L.vw * 0.6);
      bandRefs.forEach((r, i) => { if (r.current) r.current.style.transform = `translate3d(${(x + LEAD[i] * bend).toFixed(1)}px,0,0)`; });
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${(p / L.total).toFixed(4)})`;
      if (cueRef.current) cueRef.current.style.opacity = String(1 - c01(p / 80));
      const now = u < 0.5 ? j : j + 1;
      if (now !== last) { last = now; setActive(now); }
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
    frame();
    window.addEventListener('scroll', ask, { passive: true });
    return () => { window.removeEventListener('scroll', ask); cancelAnimationFrame(raf); };
  }, [L, reduce]);

  // bring a column to rest: by clicking it, or with the arrow keys
  const goTo = (col: number) => {
    const root = rootRef.current; if (!root || !L) return;
    const k = Math.max(0, Math.min(cols - 1, col));
    const top = root.getBoundingClientRect().top + window.scrollY + L.lens.slice(0, k).reduce((s, v) => s + v, 0);
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };
  const activeRef = useRef(active); activeRef.current = active;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(activeRef.current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(activeRef.current - 1); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });

  // a work's film plays only while it is at rest
  useEffect(() => {
    (Object.entries(videoRefs.current) as [string, HTMLVideoElement | null][]).forEach(([k, v]) => {
      if (!v) return;
      if (+k === active) v.play().catch(() => {}); else v.pause();
    });
  }, [active]);

  const line = 'bg-madde-black/15 dark:bg-white/15';
  const muted = 'text-madde-gray dark:text-zinc-500';
  const mono = 'font-mono text-[10px] md:text-[11px] uppercase tracking-widest';

  // a column's three cells: what sits in each band
  const cell = (col: number, band: number): React.ReactNode => {
    if (!L) return null;
    if (col === 0) {
      if (band === 0) return <TitleWord word={word} cap={L.cap} pad={L.pad} reduce={reduce} dark={darkMode} />;
      if (band === 1) return (
        <div className="h-full flex flex-col justify-between" style={{ padding: L.pad }}>
          <p className={`${mono}`}>
            {String(parts.findIndex(p => p.id === part.id) + 1).padStart(2, '0')} — {word}
            <span className={muted}> · {projects.length} {en ? (projects.length === 1 ? 'work' : 'works') : 'iş'}{meta.years && ` · ${meta.years}`}</span>
          </p>
          <p className={`${mono} ${muted} leading-relaxed max-w-xl`}>{meta.services.join(' / ')}</p>
        </div>
      );
      return (
        <div ref={cueRef} className="h-full flex items-end" style={{ padding: L.pad }}>
          <div className={`${mono} ${muted} flex items-center gap-4`}>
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
    }
    if (col === cols - 1) {
      if (band === 0) return (
        <button data-nav onClick={() => navigate(`/works/${next.id}`)}
          className="group h-full w-full flex flex-col justify-end text-left" style={{ padding: L.pad }}
          aria-label={`${en ? 'Next part' : 'Sonraki bölüm'}: ${next.label}`}>
          <OutlineWord word={next.label} cap={Math.min(L.a * 0.34, (L.widths[col] - 2 * L.pad) / wordWidth(next.label))} />
        </button>
      );
      if (band === 1) return (
        <div className="h-full flex flex-col justify-between" style={{ padding: L.pad }}>
          <p className={`${mono} ${muted}`}>{en ? 'Next part →' : 'Sonraki bölüm →'}</p>
          <button data-nav onClick={() => navigate('/works')} className={`${mono} self-start hover:opacity-60 transition-opacity`}>
            {en ? '← All parts' : '← Tüm bölümler'}
          </button>
        </div>
      );
      return null;
    }
    const p = projects[col - 1];
    const on = active === col;
    const look = `transition-[filter,opacity,transform] duration-700 ${on ? 'opacity-100 grayscale-0' : 'opacity-50 grayscale'}`;
    if (band === 0) {
      const contain = p.heroFit === 'contain';
      return (
        <div className="h-full p-3">
          <div className={`relative w-full h-full overflow-hidden ${contain ? 'bg-neutral-900' : ''}`}>
            {p.heroVideo ? (
              <video ref={v => { videoRefs.current[col] = v; }} src={p.heroVideo.src} poster={p.heroVideo.poster ?? p.image}
                muted loop playsInline preload="none"
                className={`absolute inset-0 w-full h-full object-cover ${look} ${on ? 'scale-100' : 'scale-[1.04]'}`} />
            ) : (
              <img src={p.image} alt={p.title} loading="lazy" decoding="async"
                style={{ objectPosition: p.heroPosition }}
                className={`absolute inset-0 w-full h-full ${contain ? 'object-contain p-6' : 'object-cover'} ${look} ${on ? 'scale-100' : 'scale-[1.04]'}`} />
            )}
          </div>
        </div>
      );
    }
    if (band === 1) return (
      <div className={`h-full flex gap-6 transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-45'}`} style={{ padding: L.pad }}>
        <div className="flex flex-col justify-between min-w-0 shrink-0 w-full md:w-[42%]">
          <div>
            <p className={`${mono} ${muted} mb-2 flex items-center gap-2`}>
              <span className={`inline-block w-1.5 h-1.5 transition-colors duration-500 ${on ? 'bg-current' : 'bg-transparent border border-current'}`} />
              {String(col).padStart(2, '0')}
            </p>
            <h2 className="text-xl md:text-2xl lg:text-[1.7rem] font-semibold tracking-tight leading-[1.05]">{p.title}</h2>
          </div>
          <p className={`${mono} ${muted} truncate`}>{p.year} · {p.client}</p>
        </div>
        <div className="hidden md:flex flex-col justify-between min-w-0">
          <p className="text-xs md:text-[13px] leading-relaxed text-madde-black/75 dark:text-white/70 line-clamp-4">{p.description[language]}</p>
          <p className={`${mono} ${muted} truncate`}>{p.services.join(' / ')}</p>
        </div>
      </div>
    );
    const det = detailsOf(p);
    if (!det.length) return (
      <div className={`h-full flex items-end transition-opacity duration-700 ${on ? 'opacity-100' : 'opacity-45'}`} style={{ padding: L.pad }}>
        <p className={`text-xs md:text-[13px] leading-relaxed ${muted} line-clamp-5 max-w-md`}>{p.challenge[language]}</p>
      </div>
    );
    return (
      <div className="h-full p-3 flex gap-3">
        {det.map((src, i) => (
          <div key={src} className="relative h-full flex-1 min-w-0 overflow-hidden">
            <img src={src} alt="" loading="lazy" decoding="async"
              className={`absolute inset-0 w-full h-full object-cover ${look}`}
              style={{ transitionDelay: on ? `${80 * i}ms` : '0ms' }} />
          </div>
        ))}
      </div>
    );
  };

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

            {[0, 1, 2].map(band => (
              <div key={band} ref={bandRefs[band]} className="absolute left-0 will-change-transform"
                style={{ top: L.top + [0, L.a, L.a + L.b][band], height: [L.a, L.b, L.c][band] }}>
                {L.widths.map((w, col) => (
                  <div key={col} className="absolute top-0 h-full" style={{ left: L.lefts[col], width: w }}
                    onClick={col !== active ? () => goTo(col) : undefined}>
                    {col > 0 && (
                      <motion.div className={`absolute left-0 top-0 bottom-0 w-px origin-top ${line}`}
                        initial={reduce ? false : { scaleY: 0 }} animate={{ scaleY: 1 }}
                        transition={{ duration: 0.7, delay: 0.55 + Math.min(col, 4) * 0.06 + band * 0.05, ease: EASE }} />
                    )}
                    <motion.div className={`h-full ${col !== active && col !== cols - 1 ? 'cursor-pointer' : ''}`}
                      initial={reduce || (col === 0 && band === 0) ? false : { clipPath: 'inset(0 100% 0 0)' }}
                      animate={{ clipPath: 'inset(0 0% 0 0)' }}
                      transition={{ duration: 0.9, delay: col === 0 ? landed + band * 0.08 : 0.75 + Math.min(col, 4) * 0.09 + band * 0.06, ease: EASE }}>
                      {cell(col, band)}
                    </motion.div>
                  </div>
                ))}
              </div>
            ))}

            {/* the foot: the part, where each work is, and how far along */}
            <motion.div className={`absolute left-0 right-0 bottom-0 flex items-center gap-6 md:gap-10 ${mono}`}
              style={{ height: L.top >= 100 ? 60 : 48, paddingLeft: L.pad, paddingRight: L.pad }}
              initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 1.1 }}>
              <span className="shrink-0">{word}</span>
              <div className="relative flex-1 h-3">
                <div className={`absolute left-0 right-0 top-1/2 h-px ${line}`} />
                <div ref={fillRef} className="absolute left-0 right-0 top-1/2 h-px bg-current origin-left" style={{ transform: 'scaleX(0)' }} />
                {projects.map((pr, i) => {
                  const at = L.lens.slice(0, i + 1).reduce((s, v) => s + v, 0) / L.total;
                  return (
                    <button key={pr.id} onClick={() => goTo(i + 1)} aria-label={pr.title}
                      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5" style={{ left: `${at * 100}%` }}>
                      <span className={`block w-1.5 h-1.5 transition-colors duration-300 ${active === i + 1 ? 'bg-current' : `border border-current ${darkMode ? 'bg-madde-black' : 'bg-madde-paper'}`}`} />
                    </button>
                  );
                })}
              </div>
              <span className="shrink-0 tabular-nums">
                {active > 0 && active <= projects.length ? String(active).padStart(2, '0') : '—'}
                <span className={muted}> / {String(projects.length).padStart(2, '0')}</span>
              </span>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

// The part's name in the light study's letters, flying in from the left: the farthest letter first, each one
// stretched and split into the colour slivers while fast, landing with a small recoil.
const TitleWord: React.FC<{ word: string; cap: number; pad: number; reduce: boolean; dark: boolean }> = ({ word, cap, pad, reduce, dark }) => {
  const letters = [...word];
  let x = 0;
  const placed = letters.map(ch => { const at = x; x += GLYPHS[ch]?.w ?? 0.3; return { ch, at, w: GLYPHS[ch]?.w ?? 0.3 }; });
  const n = letters.length;
  return (
    <div className="relative h-full" style={{ paddingLeft: pad, paddingRight: pad }} role="heading" aria-level={1} aria-label={word}>
      <div className="absolute" style={{ left: pad, height: cap * 1.06, width: x * cap, bottom: pad * 0.6 }}>
        {placed.map(({ ch, at, w }, i) => {
          const from = -(at * cap + pad + w * cap + 80);
          const delay = 0.35 + (n - 1 - i) * 0.067;   // keep in step with \`landed\` in WorkBands
          const fly = { x: [from, 10, -3, 0], scaleX: [3.6, 0.97, 1.01, 1] };
          const times = [0, 0.66, 0.85, 1];
          const svg = (fill: string) => (
            <svg viewBox={`0 -0.03 ${w} 1.06`} width={w * cap} height={cap * 1.06} className="block overflow-visible" aria-hidden>
              <path d={glyphPath(ch)} fill={fill} fillRule="evenodd" />
            </svg>
          );
          return (
            <div key={i} className="absolute top-0" style={{ left: at * cap }}>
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
            </div>
          );
        })}
      </div>
    </div>
  );
};

// The next part's name in outline, filling in when the pointer is over it
const OutlineWord: React.FC<{ word: string; cap: number }> = ({ word, cap }) => {
  let x = 0;
  const paths = [...word].map(ch => {
    const at = x; x += GLYPHS[ch]?.w ?? 0.3;
    return <path key={at} d={glyphPath(ch)} transform={`translate(${at} 0)`} strokeWidth={1.2} vectorEffect="non-scaling-stroke" />;
  });
  return (
    <svg viewBox={`0 -0.03 ${x} 1.06`} width={x * cap} height={cap * 1.06} className="block overflow-visible" aria-hidden>
      <g fillRule="evenodd" className="fill-transparent group-hover:fill-current transition-[fill] duration-500" stroke="currentColor">
        {paths}
      </g>
    </svg>
  );
};
