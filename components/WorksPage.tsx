import React from 'react';
import { Language, WorkPart } from '../types';
import { PROJECTS } from '../constants';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { WorksLight } from './WorksLight';
import { WorksIndex } from './WorksIndex';
import { WorksLine } from './WorksLine';
import { WorksSlit } from './WorksSlit';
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

// the ways a part's works can be shown, to compare (?v=a|b|c)
const VIEWS = [
  { id: 'a', en: 'Index', tr: 'Liste' },
  { id: 'b', en: 'Square and ball', tr: 'Kare ve top' },
  { id: 'c', en: 'Slit', tr: 'Yarık' },
];

// behind each word on hover: small grey copies of that part's works
const LIGHT_PARTS = PARTS.map(p => ({ ...p, images: STRIP[p.id] ?? [] }));

export const WorksPage: React.FC<WorksPageProps> = ({ language, part: partId }) => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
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
  const view = VIEWS.find(v => v.id === params.get('v')) ?? VIEWS[0];
  const props = { projects: list, label: part.label, language, onOpen: (id: string) => navigate(`/works/${id}`), onBack: () => navigate('/works') };
  return (
    <section key={`works-${part.id}-${view.id}`} className={`relative ${view.id === 'a' ? '' : 'h-[100svh] min-h-[520px]'}`}>
      <h1 className="sr-only">{name}</h1>
      {view.id === 'a' ? <WorksIndex {...props} /> : view.id === 'b' ? <WorksLine {...props} /> : <WorksSlit {...props} />}
      {/* for comparing the three ways of showing a part; goes once one is chosen */}
      <div className="fixed left-1/2 -translate-x-1/2 bottom-4 z-40 flex gap-1 p-1 rounded-full bg-madde-paper/80 dark:bg-madde-black/80 backdrop-blur border border-black/10 dark:border-white/15 font-mono text-[10px] uppercase tracking-widest">
        {VIEWS.map(v => (
          <button key={v.id} type="button" onClick={() => setParams({ v: v.id }, { replace: true })}
            className={`px-3 py-1.5 rounded-full transition-colors ${v.id === view.id ? 'bg-madde-black text-madde-white dark:bg-madde-white dark:text-madde-black' : 'text-madde-gray hover:text-madde-black dark:hover:text-madde-white'}`}>
            {v.id.toUpperCase()} · {language === Language.EN ? v.en : v.tr}
          </button>
        ))}
      </div>
    </section>
  );
};
