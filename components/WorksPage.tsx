import React from 'react';
import { Language, WorkPart } from '../types';
import { PROJECTS } from '../constants';
import { useNavigate } from 'react-router-dom';
import { WorksLight } from './WorksLight';
import { WorksWheel } from './WorksWheel';
import { STRIP } from './worksStrip';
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

// behind each word on hover: small grey copies of that part's works
const LIGHT_PARTS = PARTS.map(p => ({ ...p, images: STRIP[p.id] ?? [] }));

export const WorksPage: React.FC<WorksPageProps> = ({ language, part: partId }) => {
  const navigate = useNavigate();
  const { darkMode } = useApp();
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
  const name = part.label.charAt(0) + part.label.slice(1).toLowerCase();
  return (
    <section key={`works-${part.id}`} className="relative h-[100svh] min-h-[520px]">
      <h1 className="sr-only">{name}</h1>
      {/* the part's works in the sun, now a lens in the middle of the page, turned by scrolling */}
      <WorksWheel
        projects={list}
        label={part.label}
        language={language}
        dark={darkMode}
        onOpen={id => navigate(`/works/${id}`)}
        onBack={() => navigate('/works')}
      />
    </section>
  );
};
