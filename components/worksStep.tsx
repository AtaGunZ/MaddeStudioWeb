import React, { RefObject, useEffect, useRef, useState } from 'react';
import { useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion';
import { Language, Project } from '../types';

// Shared by the part pages of the Works (the views a part's works can be shown in).

export interface PartViewProps {
  projects: Project[];
  label: string;                // the part's name, e.g. PRODUCT
  language: Language;
  onOpen: (id: string) => void;
  onBack: () => void;
}

export const pad2 = (i: number) => String(i).padStart(2, '0');

// The line above a part's works: back to the three parts on the left, the part and its count on the right.
export const PartHead: React.FC<{ label: string; count: number; language: Language; onBack: () => void; className?: string }> = ({ label, count, language, onBack, className = '' }) => (
  <div className={`flex items-baseline justify-between font-mono text-[11px] uppercase tracking-widest ${className}`}>
    <button type="button" onClick={onBack} className="text-madde-gray hover:text-madde-black dark:hover:text-madde-white transition-colors">
      {language === Language.EN ? '← All parts' : '← Tüm bölümler'}
    </button>
    <span className="text-madde-black dark:text-madde-white">{label} · {pad2(count)}</span>
  </div>
);

// One work at a time. The scroll wheel moves between the first work and the last (a short scroll still moves on one
// work); past either end, or once the page has moved, the wheel scrolls the page, so the footer stays in reach.
// On touch screens a sideways swipe moves between works and up and down scrolls the page; the arrow keys work too.
export function useWorkStep(n: number, ref: RefObject<HTMLElement | null>, pxPerWork = 300) {
  const reduce = useReducedMotion();
  const aim = useMotionValue(0);
  const spring = useSpring(aim, { stiffness: 110, damping: 22, mass: 0.8 });
  const pos = reduce ? aim : spring;
  const [active, setActive] = useState(0);
  const clamp = (a: number) => Math.max(0, Math.min(n - 1, a));
  const show = (v: number) => setActive(clamp(Math.round(v)));
  useMotionValueEvent(spring, 'change', v => { if (!reduce) show(v); });
  useMotionValueEvent(aim, 'change', v => { if (reduce) show(v); });
  const st = useRef({ from: 0, timer: 0 as ReturnType<typeof setTimeout> | 0, dragged: false });

  const go = (i: number) => aim.set(clamp(i));
  const step = (d: number) => go(Math.round(aim.get()) + d);

  useEffect(() => {
    const el = ref.current; if (!el || n < 2) return;
    const s = st.current;
    const settle = () => {
      const a = aim.get(), d = a - s.from; s.timer = 0;
      aim.set(clamp(Math.abs(d) > 0.08 && Math.abs(d) < 0.5 ? s.from + Math.sign(d) : Math.round(a)));
    };
    const nudge = (d: number) => {
      if (s.timer) clearTimeout(s.timer); else s.from = Math.round(aim.get());
      aim.set(clamp(aim.get() + d)); s.timer = setTimeout(settle, 180);
    };
    const onWheel = (e: WheelEvent) => {
      const d = (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0);
      if (!d || el.getBoundingClientRect().top < -1) return;
      const a = aim.get();
      if (((d > 0 && a >= n - 1) || (d < 0 && a <= 0)) && Math.abs(a - pos.get()) < 0.02) return;
      e.preventDefault();
      nudge(Math.max(-140, Math.min(140, d)) / pxPerWork);
    };
    let swipe: { x: number; a: number } | null = null;
    const onDown = (e: PointerEvent) => { s.dragged = false; if (e.pointerType === 'touch') { swipe = { x: e.clientX, a: aim.get() }; s.from = Math.round(swipe.a); } };
    const onMove = (e: PointerEvent) => {
      if (!swipe) return;
      const dx = swipe.x - e.clientX; if (Math.abs(dx) > 8) s.dragged = true;
      aim.set(clamp(swipe.a + dx / (pxPerWork * 0.6)));
    };
    const onUp = () => { if (swipe) { swipe = null; settle(); } };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp); el.addEventListener('pointercancel', onUp);
    return () => {
      if (s.timer) clearTimeout(s.timer);
      el.removeEventListener('wheel', onWheel); el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp); el.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (d) { e.preventDefault(); step(d); }
    if (e.key === 'Home') { e.preventDefault(); go(0); }
    if (e.key === 'End') { e.preventDefault(); go(n - 1); }
  };
  return { pos, active, go, step, keys, dragged: () => st.current.dragged };
}

// the size of an element, kept up to date
export function useSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ W: 0, H: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => { const r = el.getBoundingClientRect(); setSize({ W: r.width, H: r.height }); };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
