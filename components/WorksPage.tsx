import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Language, WorkPart } from '../types';
import { PROJECTS } from '../constants';
import { useNavigate } from 'react-router-dom';
import { EmphasisText } from './EmphasisText';
import { WorksLight } from './WorksLight';
import { useApp } from '../contexts/AppContext';

interface WorksPageProps {
  language: Language;
  part?: WorkPart;               // one part's works; without it the page is the light entry
}

// the three parts of the work; the entry draws them as light rays leaving a sun
const PARTS: { id: WorkPart; label: string }[] = [
  { id: 'interactive', label: 'INTERACTIVE' },
  { id: 'product', label: 'PRODUCT' },
  { id: 'form', label: 'FORM' },
];

// behind each word on hover: the cover of every work in that part, then a few gallery pictures, at most nine
const LIGHT_PARTS = PARTS.map(p => {
  const ps = PROJECTS.filter(x => x.part === p.id);
  const covers = ps.map(x => x.image);
  const more = ps.flatMap(x => x.gallery.flatMap(g => g.type === 'image' ? [g.src] : g.type === 'group' ? g.items.map(i => i.src) : []))
    .filter(src => /\.(webp|jpe?g|png)$/i.test(src) && !covers.includes(src));
  return { ...p, images: [...covers, ...more].slice(0, 9) };
});

export const WorksPage: React.FC<WorksPageProps> = ({ language, part: partId }) => {
  const navigate = useNavigate();
  const { darkMode } = useApp();
  const [hovered, setHovered] = useState<string | null>(null);
  const part = PARTS.find(p => p.id === partId);

  if (!part) {
    return (
      <section key="works-entry" className="relative h-[100svh] min-h-[520px]">
        {/* full height from the very top: the rays run on under the glass navigation bar */}
        <div className="relative w-full h-full">
          <WorksLight
            parts={LIGHT_PARTS}
            dark={darkMode}
            onSelect={id => navigate(`/works/${id}`)}
            ariaLabel={language === Language.EN ? 'Parts of the work' : 'İşin bölümleri'}
          />
          <p className="hidden md:block absolute right-12 bottom-10 font-mono text-[11px] uppercase tracking-widest text-white mix-blend-difference pointer-events-none">
            {language === Language.EN ? 'Works · choose a light' : 'İşler · bir ışık seç'}
          </p>
        </div>
      </section>
    );
  }

  const list = PROJECTS.filter(p => p.part === part.id);
  return (
    <motion.section
      key={`works-${part.id}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pt-40 md:pt-48 pb-24 px-6 md:px-12 min-h-screen"
    >
      <div className="flex items-baseline justify-between mb-10 md:mb-14">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter leading-none">{part.label.charAt(0) + part.label.slice(1).toLowerCase()}</h1>
        <button onClick={() => navigate('/works')} className="font-mono text-xs uppercase tracking-widest text-madde-gray hover:text-madde-black dark:hover:text-madde-white transition-colors">
          {language === Language.EN ? '← All parts' : '← Tüm bölümler'}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {list.map((project, index) => (
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="group cursor-pointer"
            onClick={() => navigate(`/works/${project.id}`)}
            onMouseEnter={() => setHovered(project.id)}
            onMouseLeave={() => setHovered(h => (h === project.id ? null : h))}
          >
            <div className={`w-full aspect-square overflow-hidden mb-4 ${project.heroFit === 'contain' ? 'bg-neutral-900 dark:bg-black' : 'bg-transparent'}`}>
              <img loading="lazy" decoding="async"
                src={project.image}
                style={{ objectPosition: project.heroPosition }}
                alt={project.title}
                className={`w-full h-full ${project.heroFit === 'contain' ? 'object-contain p-8' : 'object-cover'} opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 grayscale group-hover:grayscale-0`}
              />
            </div>
            <div className="flex flex-col border-t border-gray-300 dark:border-gray-700 pt-3">
              <h4 className="text-lg font-medium group-hover:translate-x-1 transition-transform mb-1">
                {project.title}
              </h4>
              <div className="text-xs max-h-[2.75em] overflow-hidden">
                <EmphasisText text={project.description[language]} active={hovered === project.id} id={`wp-blur-${project.id}`} className="text-xs" />
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </motion.section>
  );
};
