import React, { useEffect, useRef, useState } from 'react';
import { PartViewProps, PartHead, pad2 } from './worksStep';

// A part's works as a plain index: the titles one under another between hairlines, as on the home page. Under the
// pointer a row opens from its middle like a slit of light into a band of the work, in colour, the title over it;
// the other titles step back. On touch screens the row crossing the middle of the screen opens.

export const WorksIndex: React.FC<PartViewProps> = ({ projects, label, language, onOpen, onBack }) => {
  const [on, setOn] = useState(-1);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      const i = rows.current.indexOf(e.target as HTMLLIElement);
      if (e.isIntersecting) setOn(i); else setOn(o => (o === i ? -1 : o));
    }), { rootMargin: '-45% 0px -45% 0px' });
    rows.current.forEach(r => r && io.observe(r));
    return () => io.disconnect();
  }, [projects]);

  return (
    <div className="relative pt-28 md:pt-36 pb-24 md:pb-40">
      <PartHead label={label} count={projects.length} language={language} onBack={onBack} className="px-6 md:px-12 mb-10 md:mb-16" />
      <ol onMouseLeave={() => setOn(-1)}>
        {projects.map((p, i) => {
          const open = on === i, back = on >= 0 && !open;
          return (
            <li key={p.id} ref={el => { rows.current[i] = el; }} className="border-t border-black/10 dark:border-white/10 last:border-b">
              <a
                href={`/works/${p.id}`}
                onClick={e => { e.preventDefault(); onOpen(p.id); }}
                onMouseEnter={() => setOn(i)}
                onFocus={() => setOn(i)}
                onBlur={() => setOn(o => (o === i ? -1 : o))}
                className="relative block outline-none"
              >
                {/* the band of the work: shut to a line, it opens from the middle of the row */}
                <span aria-hidden="true" className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: open ? 'inset(0% 0 0% 0)' : 'inset(50% 0 50% 0)', transition: `clip-path ${open ? 0.9 : 0.45}s cubic-bezier(.22,1,.36,1)` }}>
                  <img src={p.image} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover"
                    style={{ objectPosition: p.heroPosition, transform: open ? 'scale(1)' : 'scale(1.06)', transition: 'transform 1.4s cubic-bezier(.22,1,.36,1)' }} />
                  <span className="absolute inset-0 bg-black/30" />
                </span>
                <span className={`relative grid grid-cols-[2.5rem_1fr] md:grid-cols-[5rem_1fr_auto] items-baseline gap-x-4 px-6 md:px-12 py-7 md:py-10 transition-colors duration-500 ${open ? 'text-white' : back ? 'text-madde-gray/60' : 'text-madde-black dark:text-madde-white'}`}>
                  <span className="font-mono text-[11px] tracking-widest opacity-70">{pad2(i + 1)}</span>
                  <span className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-[0.95]">{p.title}</span>
                  <span className="hidden md:block font-mono text-[11px] uppercase tracking-widest opacity-70 text-right">{p.year}<br />{p.client}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
