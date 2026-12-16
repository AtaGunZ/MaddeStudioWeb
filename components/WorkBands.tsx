import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Language, Project, WorkPart } from '../types';
import { GLYPHS } from './worksGlyphs';
import { useApp } from '../contexts/AppContext';

// One part of the work (Interactive, Product, Form) as three bands laid across the page, read by scrolling.
// The page holds still while scrolling moves the bands sideways; every work is one column through the three
// bands: its picture or film above, its words in the middle, its details below. The bands do not move as
// one: between two works the top band runs ahead and the bottom one lags, so the columns break into a
// brick bond, and as the next work arrives they close again into one straight column. The movement follows
// the scroll with a little give, and slows at each work so it rests there without being held. The work
// coming to rest gathers colour and a faint ground of its own; the ones leaving fade to grey.
// More works make more columns and a longer scroll by themselves; a line at the foot marks where each one is.
// The page opens as the Works light closed: the part's name flies in from the left in the light study's
// letters, stretched and split into colour while fast, and the band lines draw out like straightened rays.
// It ends on one panel across all three bands: the next part's name in outline, in the middle of the page;
// choosing it sends those letters out to the right, and the next part's name comes in from the left.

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
const DWELL = 0.7;                                            // 0: scrolling moves evenly; 1: it stops still at each work
const PACE = 1.15;                                            // page scrolled per pixel the bands move
const GIVE = 0.14;                                            // how long the bands take to catch up with the scroll (s)
const EASE = [0.65, 0, 0.35, 1] as const;

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => { x = c01(x); return x * x * (3 - 2 * x); };
const dwell = (u: number) => u - (DWELL * Math.sin(2 * Math.PI * u)) / (2 * Math.PI);

// a word in the light study's face: each letter as an SVG path (unit = cap height, y down)
const glyphPath = (ch: string) =>
  (GLYPHS[ch]?.c ?? []).map(c => {
    let d = '';
    for (let i = 0; i < c.length; i += 2) d += `${i ? 'L' : 'M'}${c[i]} ${(1 - c[i + 1]).toFixed(3)}`;
    return d + 'Z';
  }).join('');
const wordWidth = (w: string) => [...w].reduce((s, ch) => s + (GLYPHS[ch]?.w ?? 0.3), 0);
const placeWord = (w: string) => { let x = 0; return [...w].map(ch => { const at = x, gw = GLYPHS[ch]?.w ?? 0.3; x += gw; return { ch, at, w: gw }; }); };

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
  vw: number; top: number; rail: number; a: number; b: number; c: number; pad: number;
  cap: number; widths: number[]; lefts: number[]; stops: number[]; lens: number[]; total: number;
}

// a work's look as it comes to rest (f: 0 away, 1 at rest), driven by --f on its cells
const FADE: React.CSSProperties = { opacity: 'calc(0.42 + 0.58 * var(--f, 0))' };
const IMG: React.CSSProperties = {
  opacity: 'calc(0.5 + 0.5 * var(--f, 0))',
  filter: 'grayscale(calc(1 - var(--f, 0)))',
  transform: 'scale(calc(1.05 - 0.05 * var(--f, 0)))',
};

export const WorkBands: React.FC<Props> = ({ part, parts, projects, language }) => {
  const navigate = useNavigate();
  const { darkMode } = useApp();
  const reduce = !!useReducedMotion();
  const en = language === Language.EN;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bandRefs = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)];
  const endRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);   // [col * 3 + band]
  const fillRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});
  const [L, setL] = useState<Layout | null>(null);
  const [active, setActive] = useState(0);          // the column at rest: 0 the part's name, 1… the works, last the way on
  const [leaving, setLeaving] = useState(false);

  const word = part.label;
  const partNo = parts.findIndex(p => p.id === part.id);
  const next = parts[(partNo + 1) % parts.length];
  const cols = projects.length + 2;
  const last = cols - 1;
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
      const widths = [titleW, ...projects.map((_, i) => workW(i)), vw];   // the way on fills the page
      const lefts: number[] = []; let x = 0;
      for (const w of widths) { lefts.push(x); x += w; }
      // where the bands stand when a column is at rest: the name at the start, each work and the way on in the middle
      const stops = [0];
      for (let i = 1; i < cols; i++) stops.push(Math.min(stops[i - 1] - 1, -(lefts[i] + widths[i] / 2 - vw / 2)));
      const lens = stops.slice(1).map((s, i) => (stops[i] - s) * PACE);
      setL({ vw, top, rail, a, b, c, pad, cap, widths, lefts, stops, lens, total: lens.reduce((s, v) => s + v, 0) });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [word, projects, cols]);

  // scrolling moves the bands: they follow the scroll with a little give
  useEffect(() => {
    if (!L) return;
    let raf = 0, shown = -1, lastT = 0, now = -1;
    const fs: number[] = [];
    const target = () => {
      const root = rootRef.current;
      return root ? Math.min(L.total, Math.max(0, -root.getBoundingClientRect().top)) : 0;
    };
    const draw = (p: number) => {
      let j = 0, acc = 0;
      while (j < L.lens.length - 1 && acc + L.lens[j] < p) acc += L.lens[j++];
      const u = c01((p - acc) / L.lens[j]);
      const e = reduce ? u : dwell(u);
      const d = L.stops[j] - L.stops[j + 1];
      const x = L.stops[j] - d * e;
      // the last stretch, onto the way on, stays straight
      const bend = reduce || j === L.lens.length - 1 ? 0 : Math.sin(Math.PI * e) * Math.min(d, L.vw * 0.6);
      bandRefs.forEach((r, i) => { if (r.current) r.current.style.transform = `translate3d(${(x + LEAD[i] * bend).toFixed(1)}px,0,0)`; });
      if (endRef.current) endRef.current.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${(p / L.total).toFixed(4)})`;
      if (cueRef.current) cueRef.current.style.opacity = String(1 - c01(p / 80));
      // each work's nearness to rest, from how far its middle is from the middle of the page
      for (let col = 1; col < last; col++) {
        const mid = x + L.lefts[col] + L.widths[col] / 2;
        const f = 1 - smooth((Math.abs(mid - L.vw / 2) / L.widths[col] - 0.08) / 0.75);
        if (Math.abs((fs[col] ?? -1) - f) < 0.004) continue;
        fs[col] = f;
        for (let band = 0; band < 3; band++) cellRefs.current[col * 3 + band]?.style.setProperty('--f', f.toFixed(3));
      }
      const at = u < 0.5 ? j : j + 1;
      if (at !== now) { now = at; setActive(at); }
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
    const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
    shown = target(); draw(shown);
    window.addEventListener('scroll', ask, { passive: true });
    return () => { window.removeEventListener('scroll', ask); cancelAnimationFrame(raf); };
  }, [L, reduce, last]);

  // bring a column to rest: by clicking it, a mark on the foot line, or with the arrow keys
  const goTo = (col: number) => {
    const root = rootRef.current; if (!root || !L) return;
    const k = Math.max(0, Math.min(last, col));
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

  // on to the next part: its letters leave to the right first
  const goOn = () => {
    if (leaving) return;
    if (reduce) { navigate(`/works/${next.id}`); return; }
    setLeaving(true);
    window.setTimeout(() => navigate(`/works/${next.id}`), 620);
  };

  const line = 'bg-madde-black/25 dark:bg-white/20';
  const muted = 'text-madde-gray dark:text-zinc-500';
  const mono = 'font-mono text-[10px] md:text-[11px] uppercase tracking-widest';

  // a column's cell in one band
  const cell = (col: number, band: number): React.ReactNode => {
    if (!L) return null;
    if (col === 0) {
      if (band === 0) return <TitleWord word={word} cap={L.cap} pad={L.pad} reduce={reduce} dark={darkMode} />;
      if (band === 1) return (
        <div className="h-full flex flex-col justify-between" style={{ padding: L.pad }}>
          <p className={mono}>
            {String(partNo + 1).padStart(2, '0')} — {word}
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
    const p = projects[col - 1];
    if (band === 0) {
      const contain = p.heroFit === 'contain';
      return (
        <div className="h-full p-3">
          <div className={`relative w-full h-full overflow-hidden ${contain ? 'bg-neutral-900' : 'bg-madde-black/5 dark:bg-white/5'}`}>
            {p.heroVideo ? (
              <video ref={v => { videoRefs.current[col] = v; }} src={p.heroVideo.src} poster={p.heroVideo.poster ?? p.image}
                muted loop playsInline preload="none" style={IMG}
                className="absolute inset-0 w-full h-full object-cover will-change-transform" />
            ) : (
              <img src={p.image} alt={p.title} loading="lazy" decoding="async"
                style={{ ...IMG, objectPosition: p.heroPosition }}
                className={`absolute inset-0 w-full h-full ${contain ? 'object-contain p-6' : 'object-cover'} will-change-transform`} />
            )}
          </div>
        </div>
      );
    }
    if (band === 1) return (
      <div className="h-full flex gap-6" style={{ ...FADE, padding: L.pad }}>
        <div className="flex flex-col justify-between min-w-0 shrink-0 w-full md:w-[44%]">
          <div>
            <p className={`${mono} mb-3 flex items-center gap-2 font-bold`}>
              <span className="inline-block w-2 h-2 bg-current" />
              {String(col).padStart(2, '0')}
              <span className={`${muted} font-normal`}>/ {String(projects.length).padStart(2, '0')}</span>
            </p>
            <h2 className="text-2xl md:text-[1.9rem] font-bold tracking-tight leading-[1.02]">{p.title}</h2>
          </div>
          <p className={`${mono} ${muted} truncate`}>{p.year} · {p.client}</p>
        </div>
        <div className="hidden md:flex flex-col justify-between min-w-0">
          <p className="text-[13px] leading-relaxed text-madde-black/80 dark:text-white/75 line-clamp-4">{p.description[language]}</p>
          <p className={`${mono} ${muted} truncate`}>{p.services.join(' / ')}</p>
        </div>
      </div>
    );
    const det = detailsOf(p);
    if (!det.length) return (
      <div className="h-full flex items-end" style={{ ...FADE, padding: L.pad }}>
        <p className={`text-[13px] leading-relaxed ${muted} line-clamp-5 max-w-md`}>{p.challenge[language]}</p>
      </div>
    );
    return (
      <div className="h-full p-3 flex gap-3">
        {det.map(src => (
          <div key={src} className="relative h-full flex-1 min-w-0 overflow-hidden bg-madde-black/5 dark:bg-white/5">
            <img src={src} alt="" loading="lazy" decoding="async" style={IMG}
              className="absolute inset-0 w-full h-full object-cover will-change-transform" />
          </div>
        ))}
      </div>
    );
  };

  const bandTops = L ? [0, L.a, L.a + L.b] : [];
  const bandHs = L ? [L.a, L.b, L.c] : [];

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
                style={{ top: L.top + bandTops[band], height: bandHs[band] }}>
                {L.widths.slice(0, last).map((w, col) => (
                  <div key={col} ref={el => { cellRefs.current[col * 3 + band] = el; }}
                    className="absolute top-0 h-full" style={{ left: L.lefts[col], width: w }}
                    onClick={col !== active ? () => goTo(col) : undefined}>
                    {/* a work's own ground, there as it comes to rest */}
                    {col > 0 && <div className="absolute inset-0 bg-madde-black dark:bg-white pointer-events-none" style={{ opacity: 'calc(0.045 * var(--f, 0))' }} />}
                    {col > 0 && (
                      <motion.div className={`absolute left-0 top-0 bottom-0 w-px origin-top ${line}`}
                        initial={reduce ? false : { scaleY: 0 }} animate={{ scaleY: 1 }}
                        transition={{ duration: 0.7, delay: 0.55 + Math.min(col, 4) * 0.06 + band * 0.05, ease: EASE }} />
                    )}
                    <motion.div className={`relative h-full ${col !== active ? 'cursor-pointer' : ''}`}
                      initial={reduce || (col === 0 && band === 0) ? false : { clipPath: 'inset(0 100% 0 0)' }}
                      animate={{ clipPath: 'inset(0 0% 0 0)' }}
                      transition={{ duration: 0.9, delay: col === 0 ? landed + band * 0.08 : 0.75 + Math.min(col, 4) * 0.09 + band * 0.06, ease: EASE }}>
                      {cell(col, band)}
                    </motion.div>
                  </div>
                ))}
              </div>
            ))}

            {/* the way on: one panel across the three bands, the next part's name in the middle of the page */}
            <div ref={endRef} className="absolute left-0 will-change-transform"
              style={{ top: L.top, height: L.a + L.b + L.c }}>
              <NextPanel left={L.lefts[last]} width={L.widths[last]} height={L.a + L.b + L.c} pad={L.pad}
                word={next.label} no={(partNo + 1) % parts.length + 1} count={parts.length} en={en} line={line}
                leaving={leaving} reduce={reduce} onGo={goOn} onAll={() => navigate('/works')} />
            </div>

            {/* the foot: the part, where each work is, and how far along */}
            <motion.div className={`absolute left-0 right-0 bottom-0 flex items-center gap-6 md:gap-10 ${mono}`}
              style={{ height: L.rail, paddingLeft: L.pad, paddingRight: L.pad }}
              initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 1.1 }}>
              <span className="shrink-0 font-bold">{word}</span>
              <div className="relative flex-1 h-3">
                <div className={`absolute left-0 right-0 top-1/2 h-px ${line}`} />
                <div ref={fillRef} className="absolute left-0 right-0 top-1/2 h-px bg-current origin-left" style={{ transform: 'scaleX(0)' }} />
                {projects.map((pr, i) => {
                  const at = L.lens.slice(0, i + 1).reduce((s, v) => s + v, 0) / L.total;
                  return (
                    <button key={pr.id} onClick={() => goTo(i + 1)} aria-label={pr.title} style={{ left: `${at * 100}%` }}
                      className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-1.5">
                      <span className={`block w-1.5 h-1.5 transition-colors duration-300 ${active === i + 1 ? 'bg-current' : `border border-current ${darkMode ? 'bg-madde-black' : 'bg-madde-paper'}`}`} />
                    </button>
                  );
                })}
              </div>
              <span className="shrink-0 tabular-nums">
                {active > 0 && active < last ? String(active).padStart(2, '0') : '—'}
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

// The end of a part: the next part's name in outline, filling in under the pointer, with a word at the pointer
// saying where it leads. Choosing it sends the letters out to the right, the farthest first.
const NextPanel: React.FC<{
  left: number; width: number; height: number; pad: number; word: string; no: number; count: number; en: boolean; line: string;
  leaving: boolean; reduce: boolean; onGo: () => void; onAll: () => void;
}> = ({ left, width, height, pad, word, no, count, en, line, leaving, reduce, onGo, onAll }) => {
  const [over, setOver] = useState(false);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 500, damping: 40, mass: 0.4 });
  const placed = placeWord(word);
  const ww = wordWidth(word);
  const cap = Math.min(height * 0.34, (width * 0.78) / ww);
  const n = placed.length;
  const mono = 'font-mono text-[10px] md:text-[11px] uppercase tracking-widest';
  return (
    <div className="absolute top-0 h-full bg-madde-paper dark:bg-madde-black" style={{ left, width }}>
      <div className={`absolute left-0 top-0 bottom-0 w-px ${line}`} />
      <div role="link" tabIndex={0} data-nav aria-label={`${en ? 'Next part' : 'Sonraki bölüm'}: ${word}`}
        className="group absolute inset-0 flex flex-col items-center justify-center cursor-pointer outline-none"
        onClick={onGo} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onGo(); } }}
        onMouseEnter={() => setOver(true)} onMouseLeave={() => setOver(false)}
        onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); }}>
        <p className={`${mono} text-madde-gray dark:text-zinc-500 mb-8 md:mb-10`}>
          {String(no).padStart(2, '0')} / {String(count).padStart(2, '0')} — {en ? 'Next part' : 'Sonraki bölüm'}
        </p>
        <div className="relative" style={{ width: ww * cap, height: cap * 1.06 }}>
          {placed.map(({ ch, at, w }, i) => (
            <motion.div key={i} className="absolute top-0" style={{ left: at * cap, originX: 0 }}
              animate={leaving ? { x: width - at * cap + 120, scaleX: 3.2 } : { x: 0, scaleX: 1 }}
              transition={leaving ? { duration: 0.55, delay: (n - 1 - i) * 0.045, ease: [0.55, 0, 0.9, 0.4] } : { duration: 0 }}>
              <svg viewBox={`0 -0.03 ${w} 1.06`} width={w * cap} height={cap * 1.06} className="block overflow-visible" aria-hidden>
                <path d={glyphPath(ch)} fillRule="evenodd" stroke="currentColor" strokeWidth={1.2} vectorEffect="non-scaling-stroke"
                  className={`transition-[fill] duration-500 ${leaving ? 'fill-current' : 'fill-transparent group-hover:fill-current'}`} />
              </svg>
            </motion.div>
          ))}
        </div>
        <button onClick={e => { e.stopPropagation(); onAll(); }} data-nav
          className={`${mono} mt-10 md:mt-12 hover:opacity-60 transition-opacity`}>
          {en ? '← All parts' : '← Tüm bölümler'}
        </button>
        {/* the word at the pointer */}
        {!reduce && (
          <motion.div className={`${mono} absolute top-0 left-0 pointer-events-none whitespace-nowrap font-bold`}
            style={{ x: sx, y: sy }} animate={{ opacity: over && !leaving ? 1 : 0 }} transition={{ duration: 0.2 }}>
            <span className="block translate-x-5 translate-y-5 px-3 py-2 bg-madde-black text-madde-paper dark:bg-madde-white dark:text-madde-black">
              {en ? `Enter ${word} →` : `${word} bölümüne geç →`}
            </span>
          </motion.div>
        )}
      </div>
    </div>
  );
};
