import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { TEXTS } from '../constants';
import { Language } from '../types';
import { useIntroReady } from './IntroContext';

interface ManifestoProps {
  language: Language;
}

// The manifesto simply comes in: each paragraph fades up once as it reaches the screen. Under it the studio's
// whole philosophy waits closed behind one quiet line; it opens in place for whoever wants to read it.
// This is where an old /studio link lands (as /#studio), with the philosophy already open.
const LINES: { key: 'p1' | 'p2' | 'p3'; className: string }[] = [
  { key: 'p1', className: 'mb-8' },
  { key: 'p2', className: 'mb-8 md:pl-24 text-madde-black/60 dark:text-madde-white/60' },
  { key: 'p3', className: 'md:pl-48 text-madde-gray dark:text-gray-400' },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export const Manifesto: React.FC<ManifestoProps> = ({ language }) => {
  const { hash } = useLocation();
  const ready = useIntroReady();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const blocks = TEXTS.studio.philosophyBlocks;

  // arriving from an old Studio link: open the philosophy and, once the opening loader is gone and the page
  // has faded in, bring it into view
  useEffect(() => { if (hash === '#studio') setOpen(true); }, [hash]);
  useEffect(() => {
    if (hash !== '#studio' || !ready) return;
    const id = window.setTimeout(() => sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 500);
    return () => clearTimeout(id);
  }, [hash, ready]);

  return (
    <div className="w-full overflow-x-clip">
      <section id="studio" ref={sectionRef} className="py-24 md:py-48 px-6 md:px-12 max-w-5xl mx-auto flex flex-col justify-center min-h-[50vh] scroll-mt-24">
        <div className="text-2xl md:text-4xl font-light leading-relaxed tracking-tight">
          {LINES.map(({ key, className }, i) => (
            <motion.p
              key={key}
              className={className}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={{ duration: 0.8, delay: i * 0.15, ease: EASE }}
            >
              {TEXTS.manifesto[key][language]}
            </motion.p>
          ))}
        </div>

        <div className="md:pl-48 mt-12">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen(o => !o)}
            className="group inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-madde-gray hover:text-madde-black dark:hover:text-madde-white transition-colors"
          >
            <span>{TEXTS.studio.philosophyTitle[language]}</span>
            {/* a plus that turns into a minus */}
            <span className="relative w-2.5 h-2.5" aria-hidden>
              <span className="absolute left-0 top-1/2 w-full h-px bg-current" />
              <motion.span
                className="absolute left-1/2 top-0 h-full w-px bg-current"
                animate={{ scaleY: open ? 0 : 1 }}
                transition={{ duration: 0.3, ease: EASE }}
              />
            </span>
          </button>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                id={panelId}
                key="philosophy"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ height: { duration: 0.6, ease: EASE }, opacity: { duration: 0.4 } }}
                className="overflow-hidden"
              >
                <div className="pt-10 space-y-8 max-w-2xl">
                  {blocks.map((block, index) => {
                    const isLast = index === blocks.length - 1;
                    return (
                      <motion.p
                        key={index}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 + Math.min(index, 4) * 0.06, ease: EASE }}
                        className={
                          isLast
                            ? 'text-sm md:text-base font-light italic opacity-50'
                            : 'text-sm md:text-base leading-[1.85] text-madde-gray dark:text-gray-400 font-light'
                        }
                      >
                        {block[language]}
                      </motion.p>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
};
