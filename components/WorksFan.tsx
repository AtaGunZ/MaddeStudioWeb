import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Language, Project } from '../types';
import { useIntroReady } from './IntroContext';
import { HI, LO, sunPlace } from './WorksLight';

// A part of the works, opened like a colour fan out of the sun of the Works entry. The sun ring stays where the
// entry left it; each work is a card pinned at the sun's centre, laid along a ray as the words were, and the cards
// open out of the ring one after another like the leaves of a swatch fan. A card under the pointer (or keyboard
// focus) slides out a little, comes to the front and takes its colour; the others step back. Choosing one sends
// it out along its ray and folds the rest back into the sun before onOpen runs.

interface Props {
  projects: Project[];
  label: string;                // the part's name, for the caption
  language: Language;
  dark: boolean;
  onOpen: (id: string) => void;
  onBack: () => void;
}

const D2R = Math.PI / 180;
const STEP_MAX = 22;            // widest angle between two cards (degrees)
const PAD = 8;                  // a card stops this far short of the page edge (px)

export const WorksFan: React.FC<Props> = ({ projects, label, language, dark, onOpen, onBack }) => {
  const box = useRef<HTMLDivElement>(null);
  const ready = useIntroReady();
  const [size, setSize] = useState({ W: 0, H: 0, top: 0 });
  const [hover, setHover] = useState(-1);
  const [chosen, setChosen] = useState(-1);
  const [folding, setFolding] = useState(false);
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const el = box.current; if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize({ W: r.width, H: r.height, top: (document.querySelector('nav.fixed')?.getBoundingClientRect().height ?? 0) + 6 });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { W, H, top } = size;
  const n = projects.length;
  if (!W || !n) return <div ref={box} className="absolute inset-0" />;

  const { g, core, cx, cy } = sunPlace(W, H);
  const reach = (a: number) => {               // from the sun's centre to the page edge along angle a (degrees)
    const c = Math.cos(a * D2R), s = Math.sin(a * D2R);
    return Math.min(c > 1e-3 ? (W - PAD - cx) / c : 1e9, s > 1e-3 ? (cy - top) / s : 1e9);
  };
  // the cards share the quarter between LO and HI; the first work sits highest
  const step = n > 1 ? Math.min(STEP_MAX, (HI - LO - 8) / (n - 1)) : 0;
  const mid = (LO + HI) / 2;
  const angle = (i: number) => mid + ((n - 1) / 2 - i) * step;
  const thick = Math.max(70, Math.min(240, g * 0.95, n > 1 ? 2 * reach(mid) * Math.sin(step * D2R / 2) * 1.05 : 240));
  const fg = dark ? '#F5F5F7' : '#121212', bg = dark ? '#121212' : '#E2E1E1';

  const open = (i: number) => {
    if (chosen >= 0) return;
    if (reduce) { onOpen(projects[i].id); return; }
    setChosen(i); setTimeout(() => onOpen(projects[i].id), 650);
  };
  const back = () => {
    if (chosen >= 0 || folding) return;
    if (reduce) { onBack(); return; }
    setFolding(true); setTimeout(onBack, 600);
  };

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      <nav aria-label={label}>
        {projects.map((p, i) => {
          const a = angle(i);
          const half = Math.atan2(thick / 2, reach(a)) / D2R;
          const L = Math.min(reach(a - half), reach(a + half));   // as long as the page allows, corners inside
          const on = hover === i, behind = hover >= 0 && !on, gone = folding || (chosen >= 0 && chosen !== i), out = chosen === i;
          const imgFrom = g + 14;                                  // the picture starts just past the ring
          const tag = Math.min(L * 0.3, Math.max(150, thick * 1.2));   // the label at the outer end
          const delay = reduce || !ready ? 0 : 0.25 + 0.07 * (n - 1 - i);
          return (
            <motion.div
              key={p.id}
              className="absolute"
              style={{ left: cx, top: cy - thick / 2, width: L, height: thick, transformOrigin: '0 50%', zIndex: on ? 50 : n - i }}
              initial={reduce ? false : { rotate: -LO }}
              animate={{ rotate: gone ? -LO : -a }}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 55, damping: 15, mass: 1, delay: gone ? 0.03 * i : delay }}
            >
              <motion.button
                type="button"
                aria-label={p.title}
                onClick={() => open(i)}
                onPointerEnter={e => { if (e.pointerType !== 'touch') setHover(i); }}
                onPointerLeave={() => setHover(h => (h === i ? -1 : h))}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(h => (h === i ? -1 : h))}
                className="absolute inset-0 block text-left cursor-pointer outline-none"
                initial={reduce ? false : { x: -L }}
                animate={{ x: gone ? -L : out ? L * 0.25 : on ? 16 : 0, opacity: out ? 0 : 1 }}
                transition={reduce ? { duration: 0 } : out ? { duration: 0.6, ease: [0.5, 0, 0.75, 0] } : { type: 'spring', stiffness: 70, damping: 17, delay: gone ? 0.03 * i : (on || hover >= 0 ? 0 : delay) }}
                style={{ background: fg }}
              >
                {/* the work: grey at rest, its own colours under the pointer */}
                <span className="absolute overflow-hidden" style={{ left: imgFrom, right: tag, top: 6, bottom: 6, background: bg }}>
                  <img
                    src={p.image} alt="" loading="lazy" decoding="async"
                    className="w-full h-full object-cover transition-[filter,opacity] duration-700"
                    style={{ objectPosition: p.heroPosition, filter: on ? 'none' : `grayscale(1) brightness(${behind ? 0.45 : 0.8})` }}
                  />
                </span>
                {/* the label at the outer end, like the name on a swatch */}
                <span className="absolute flex flex-col justify-between overflow-hidden" style={{ right: 0, width: tag, top: 0, bottom: 0, padding: Math.max(10, thick * 0.08), color: bg }}>
                  <span className="font-bold uppercase leading-[0.9] tracking-tight" style={{ fontSize: Math.max(14, Math.min(30, thick * 0.16)) }}>{p.title}</span>
                  <span className="font-mono text-[10px] uppercase tracking-widest opacity-70">{p.year}</span>
                </span>
              </motion.button>
            </motion.div>
          );
        })}
      </nav>

      {/* the sun ring, where the entry left it; the cards come out from under it */}
      <div aria-hidden="true" className="absolute rounded-full pointer-events-none"
        style={{ left: cx - g, top: cy - g, width: 2 * g, height: 2 * g, background: fg, zIndex: 60,
          boxShadow: `${-1.5}px 1.5px 0 #2430FF, 1.5px -1.5px 0 #FF2020` }} />
      <div aria-hidden="true" className="absolute rounded-full pointer-events-none"
        style={{ left: cx - core, top: cy - core, width: 2 * core, height: 2 * core, background: bg, zIndex: 61 }} />

      <div className="absolute right-6 md:right-12 bottom-8 md:bottom-10 flex flex-col items-end gap-3 font-mono text-[11px] uppercase tracking-widest" style={{ zIndex: 70 }}>
        <button type="button" onClick={back} className="text-madde-gray hover:text-madde-black dark:hover:text-madde-white transition-colors">
          {language === Language.EN ? '← All parts' : '← Tüm bölümler'}
        </button>
        <span className="text-madde-black dark:text-madde-white">{label} · {String(n).padStart(2, '0')}</span>
      </div>
    </div>
  );
};
