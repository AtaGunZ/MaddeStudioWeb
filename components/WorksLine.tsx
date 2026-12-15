import React, { useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { Language } from '../types';
import { PartViewProps, PartHead, pad2, useSize, useWorkStep } from './worksStep';

// A part's works as squares standing on one line, the Madde mark taken apart: the ball of the logo sits in the
// bottom corner of the work in front, a hole of the page's colour, as in the logo. Scrolling slides the squares
// along the line; the ball stays where it is, so it rolls out of one square, shows on the line in the page's ink
// between them, and becomes a hole again in the next one. The square in front is in colour, the rest are grey.

export const WorksLine: React.FC<PartViewProps> = ({ projects, label, language, onOpen, onBack }) => {
  const box = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const { pos, active, go, keys, dragged } = useWorkStep(n, box);
  const { W, H } = useSize(box);
  const reduce = useReducedMotion();
  const ballIn = useMotionValue(reduce ? 0 : -1);          // the ball rolls in from the left the first time, as in the logo
  const [leaving, setLeaving] = useState(false);
  const started = useRef(false);
  if (W && !started.current && !reduce) { started.current = true; animate(ballIn, 0, { duration: 1.8, ease: [0.22, 1, 0.36, 1], delay: 0.3 }); }

  const S = Math.round(Math.max(120, Math.min(H * 0.34, W * 0.24)));     // a square's side
  const G = Math.round(S * 0.3);                                         // the gap between squares
  const x0 = W < 768 ? 24 : 48;                                           // the square in front lines up with the text
  const lineY = Math.round(H * 0.62);
  const B = S / 3;                                                       // the ball: a third of the square, as in the logo
  const p = projects[active];

  const open = () => {
    if (leaving) return;
    if (reduce) { onOpen(p.id); return; }
    setLeaving(true); setTimeout(() => onOpen(p.id), 350);
  };

  return (
    <motion.div ref={box} tabIndex={0} onKeyDown={e => { keys(e); if (e.key === 'Enter') open(); }}
      role="group" aria-roledescription={language === Language.EN ? 'carousel' : 'atlıkarınca'} aria-label={label}
      className="absolute inset-0 overflow-hidden outline-none select-none"
      style={{ touchAction: 'pan-y', '--p': pos, '--b': ballIn } as unknown as React.CSSProperties}
      animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: 0.35 }}>
      <PartHead label={label} count={n} language={language} onBack={onBack} className="absolute top-24 md:top-28 left-6 right-6 md:left-12 md:right-12" />

      {W > 0 && <>
        {/* the line everything stands on */}
        <div className="absolute left-0 right-0 h-px bg-black/20 dark:bg-white/20" style={{ top: lineY }} />

        {/* the ball in the page's ink, seen only where no square covers it */}
        <div aria-hidden="true" className="absolute rounded-full bg-madde-black dark:bg-madde-white"
          style={{ left: x0, top: lineY - B, width: B, height: B, transform: `translateX(calc(var(--b) * ${x0 + B + 40}px))` }} />

        {projects.map((q, i) => (
          <button key={q.id} type="button" tabIndex={-1} aria-hidden={i !== active}
            onClick={() => { if (dragged()) return; if (i === active) open(); else go(i); }}
            className="group absolute overflow-hidden cursor-pointer"
            style={{ left: x0, top: lineY - S, width: S, height: S, transform: `translateX(calc((${i} - var(--p)) * ${S + G}px))` }}>
            <img src={q.image} alt="" draggable={false} loading={i < 3 ? 'eager' : 'lazy'} decoding="async"
              className="w-full h-full object-cover transition-[filter,transform] duration-700 group-hover:scale-[1.03]"
              style={{ objectPosition: q.heroPosition, filter: i === active ? 'none' : 'grayscale(1) brightness(0.6)' }} />
            {/* the ball as a hole in the square, where the ball is */}
            <span className="absolute left-0 bottom-0 rounded-full bg-madde-paper dark:bg-madde-black"
              style={{ width: B, height: B, transform: `translateX(calc((var(--p) - ${i}) * ${S + G}px + var(--b) * ${x0 + B + 40}px))` }} />
          </button>
        ))}

        {/* the work in front, named under the line */}
        <div className="absolute pointer-events-none" style={{ left: x0, right: 24, top: lineY + 28 }} aria-live="polite">
          <div className="font-mono text-[11px] uppercase tracking-widest text-madde-gray">{pad2(active + 1)} / {pad2(n)} · {p.year}</div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
              <h2 className="mt-3 text-4xl md:text-6xl font-bold tracking-tighter leading-[0.95] text-madde-black dark:text-madde-white">{p.title}</h2>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-madde-gray">{p.client}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <button type="button" onClick={open} className="sr-only focus:not-sr-only">{language === Language.EN ? `Open ${p.title}` : `${p.title} işini aç`}</button>
        <p className="hidden md:block absolute right-12 bottom-10 font-mono text-[11px] uppercase tracking-widest text-madde-gray pointer-events-none">
          {language === Language.EN ? 'Scroll to move · click to open' : 'Kaydır · açmak için tıkla'}
        </p>
      </>}
    </motion.div>
  );
};
