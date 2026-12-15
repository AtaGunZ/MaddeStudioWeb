import React, { useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { Language } from '../types';
import { PartViewProps, PartHead, pad2, useSize, useWorkStep } from './worksStep';

// A part's works one at a time, seen through a slit of light in the middle of a dark page. The picture behind the
// slit fills the whole page; only the slit shows it. Scrolling closes the slit to a hairline and opens it again on
// the next work. Under the pointer the slit widens a little; choosing it opens it over the whole page, where the
// work's own page begins with the same picture.

export const WorksSlit: React.FC<PartViewProps> = ({ projects, label, language, onOpen, onBack }) => {
  const box = useRef<HTMLDivElement>(null);
  const n = projects.length;
  const { pos, active, keys, dragged } = useWorkStep(n, box, 360);
  const { W, H } = useSize(box);
  const reduce = useReducedMotion();
  const hv = useMotionValue(0);                  // pointer on the slit
  const ov = useMotionValue(0);                  // opening over the page
  const intro = useMotionValue(reduce ? 1 : 0);  // the slit opening the first time
  const [leaving, setLeaving] = useState(false);
  const started = useRef(false);
  if (W && !started.current && !reduce) { started.current = true; animate(intro, 1, { duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }); }

  const T = Math.round(H * 0.15), Bm = Math.round(H * 0.15);   // the slit's top and bottom margins
  const half = Math.max(60, W * 0.085);                       // half its width when open
  const clip = useTransform([pos, hv, ov, intro], ([p, h, o, i]: number[]) => {
    const f = p - Math.floor(p), open = Math.abs(Math.cos(Math.PI * f)) * i;   // shut halfway between two works
    const side = Math.max(0, W / 2 - Math.max(0.5, half * open * (1 + 0.22 * h)));
    return `inset(${T * (1 - o)}px ${side * (1 - o)}px ${Bm * (1 - o)}px ${side * (1 - o)}px)`;
  });
  const p = projects[active];

  const open = () => {
    if (leaving) return;
    if (reduce) { onOpen(p.id); return; }
    setLeaving(true);
    animate(ov, 1, { duration: 0.8, ease: [0.65, 0, 0.35, 1] }).then(() => onOpen(p.id));
  };
  const EN = language === Language.EN;

  return (
    <div ref={box} tabIndex={0} onKeyDown={e => { keys(e); if (e.key === 'Enter') open(); }}
      role="group" aria-roledescription={EN ? 'carousel' : 'atlıkarınca'} aria-label={`${label}: ${p.title}`}
      className="absolute inset-0 overflow-hidden outline-none select-none" style={{ touchAction: 'pan-y' }}>
      {W > 0 && <>
        {/* a hairline where the slit is, so it is there even when shut */}
        <div className="absolute w-px bg-black/20 dark:bg-white/20" style={{ left: W / 2 - 0.5, top: T, bottom: Bm }} />

        {/* every work fills the page behind the slit; only the one in front is shown, swapped while the slit is shut */}
        <motion.div aria-hidden="true" className="absolute inset-0" style={{ clipPath: clip }}>
          {projects.map((q, i) => (
            <img key={q.id} src={q.image} alt="" draggable={false} decoding="async" loading={Math.abs(i - active) < 2 ? 'eager' : 'lazy'}
              className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: q.heroPosition, opacity: i === active ? 1 : 0 }} />
          ))}
        </motion.div>

        {/* the slit itself takes the pointer */}
        <button type="button" aria-label={EN ? `Open ${p.title}` : `${p.title} işini aç`}
          onClick={() => { if (!dragged()) open(); }}
          onPointerEnter={e => { if (e.pointerType !== 'touch') animate(hv, 1, { duration: 0.6, ease: [0.22, 1, 0.36, 1] }); }}
          onPointerLeave={() => animate(hv, 0, { duration: 0.5 })}
          className="absolute cursor-pointer outline-none" style={{ left: W / 2 - half * 1.3, width: half * 2.6, top: T, bottom: Bm }} />

        <motion.div animate={{ opacity: leaving ? 0 : 1 }} transition={{ duration: 0.3 }}>
          <PartHead label={label} count={n} language={language} onBack={onBack} className="absolute top-24 md:top-28 left-6 right-6 md:left-12 md:right-12" />
          {/* the work's name, over the slit where it crosses it */}
          <div className="absolute left-6 md:left-12 right-6 bottom-8 md:bottom-10 text-white mix-blend-difference pointer-events-none" aria-live="polite">
            <div className="font-mono text-[11px] uppercase tracking-widest opacity-70">{pad2(active + 1)} / {pad2(n)} · {p.year}</div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.h2 key={p.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3 text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter leading-[0.9] max-w-[14ch]">
                {p.title}
              </motion.h2>
            </AnimatePresence>
          </div>
          <p className="hidden md:block absolute right-12 bottom-10 font-mono text-[11px] uppercase tracking-widest text-madde-gray pointer-events-none">
            {EN ? 'Scroll · click the light to open' : 'Kaydır · açmak için ışığa tıkla'}
          </p>
        </motion.div>
      </>}
    </div>
  );
};
