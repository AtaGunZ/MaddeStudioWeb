import React, { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Language } from '../types';
import { TEXTS, SERVICES } from '../constants';

// What the studio does, on the home page: the three disciplines as cards, and beside them every skill, the
// words re-typing and resizing for the hovered card. (Until the home page and Studio were one page this sat on
// Studio, with a plainer copy of the cards on the home page.)

// Skills with their associated disciplines (some overlap)
// Format: { en, tr, categories[] }
const ALL_SKILLS = [
  { en: '3D Modeling', tr: '3D Modelleme', categories: ['realisticVis', 'dynamicMotion'] },
  { en: '3D Rendering', tr: '3D Render', categories: ['realisticVis'] },
  { en: 'Animation', tr: 'Animasyon', categories: ['dynamicMotion', 'storyProcess'] },
  { en: 'Architectural Visualization', tr: 'Mimari Görselleştirme', categories: ['realisticVis'] },
  { en: 'Art Direction', tr: 'Sanat Yönetmenliği', categories: ['storyProcess', 'realisticVis'] },
  { en: 'Brand Strategy', tr: 'Marka Stratejisi', categories: ['storyProcess'] },
  { en: 'Concept Development', tr: 'Konsept Geliştirme', categories: ['storyProcess', 'dynamicMotion'] },
  { en: 'Creative Direction', tr: 'Yaratıcı Yönetmenlik', categories: ['storyProcess'] },
  { en: 'Kinetic Typography', tr: 'Kinetik Tipografi', categories: ['dynamicMotion'] },
  { en: 'Lighting Design', tr: 'Aydınlatma Tasarımı', categories: ['realisticVis', 'dynamicMotion'] },
  { en: 'Material Design', tr: 'Malzeme Tasarımı', categories: ['realisticVis'] },
  { en: 'Motion Graphics', tr: 'Motion Graphics', categories: ['dynamicMotion'] },
  { en: 'Photorealistic CGI', tr: 'Fotorealistik CGI', categories: ['realisticVis'] },
  { en: 'Product Visualization', tr: 'Ürün Görselleştirme', categories: ['realisticVis'] },
  { en: 'Storyboarding', tr: 'Storyboard', categories: ['storyProcess', 'dynamicMotion'] },
  { en: 'UI/UX Design', tr: 'UI/UX Tasarım', categories: ['storyProcess'] },
  { en: 'VFX', tr: 'VFX', categories: ['dynamicMotion', 'realisticVis'] },
  { en: 'Video Production', tr: 'Video Prodüksiyon', categories: ['dynamicMotion'] },
  { en: 'Visual Effects', tr: 'Görsel Efektler', categories: ['dynamicMotion'] },
];

// Emphasis of a skill: 2 = primary for the hovered card, 1 = related, 0 = unrelated
const getSkillLevel = (categories: string[], hovered: string | null): number => {
  if (!hovered) return categories.length > 1 ? 1 : 0;
  if (categories[0] === hovered) return 2;
  return categories.includes(hovered) ? 1 : 0;
};

// Words slide into their new size and place; a horizontal blur smears them while they move
const SKILL_MOVE_MS = 550;
// Blur follows the slide's speed: strongest at the start, gone as the words settle
const SKILL_BLUR_MS = 380;
const SKILL_BLUR_MAX = 4;
const SKILL_EASE = [0.22, 1, 0.36, 1] as const;

const SKILL_LEVEL_CLASSES = [
  'text-[11px] md:text-xs font-light text-madde-gray dark:text-zinc-500',
  'text-sm md:text-base font-medium text-madde-black/80 dark:text-white/80',
  'text-xl md:text-2xl font-semibold text-madde-black dark:text-white',
];

export const Disciplines: React.FC<{ language: Language }> = ({ language }) => {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const hoveredIndex = ['realisticVis', 'dynamicMotion', 'storyProcess'].indexOf(hoveredCard ?? '');
  const skillsLabel = hoveredIndex >= 0 ? SERVICES[hoveredIndex].title[language] : TEXTS.studio.allDisciplines[language];
  const reduceMotion = useReducedMotion();
  const skillsRef = useRef<HTMLDivElement>(null);
  const skillsBlurRef = useRef<SVGFEGaussianBlurElement>(null);
  const isFirstSkillsRender = useRef(true);

  useEffect(() => {
    const list = skillsRef.current;
    const blur = skillsBlurRef.current;
    if (isFirstSkillsRender.current || reduceMotion || !list || !blur) {
      isFirstSkillsRender.current = false;
      return;
    }
    let frame = 0;
    const start = performance.now();
    list.style.filter = 'url(#skill-motion-blur)';

    const tick = (now: number) => {
      const t = Math.min((now - start) / SKILL_BLUR_MS, 1);
      const strength = (1 - t) ** 3;
      blur.setAttribute('stdDeviation', `${(SKILL_BLUR_MAX * strength).toFixed(2)} 0`);
      list.style.opacity = String(1 - 0.3 * strength);
      if (t < 1) frame = requestAnimationFrame(tick);
      else list.style.filter = 'none';
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hoveredCard, reduceMotion]);

  // Map service index to category
  const getCategoryFromIndex = (index: number): string => {
    const categories = ['realisticVis', 'dynamicMotion', 'storyProcess'];
    return categories[index] || '';
  };

  return (
      <section id="disciplines" className="py-32 md:py-48 px-6 md:px-12 border-t border-black/10 dark:border-white/10">
        <div className="max-w-[1920px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">

            {/* Left Side - Title and Skills */}
            <div className="lg:col-span-5">
              {/* Big Title */}
              <motion.h2
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-tighter mb-16"
              >
                {TEXTS.studio.disciplines[language]}
              </motion.h2>

              {/* Skills List — words re-type and resize for the hovered card */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
              >
                <svg width="0" height="0" className="absolute" aria-hidden="true">
                  <filter id="skill-motion-blur">
                    <feGaussianBlur ref={skillsBlurRef} stdDeviation="0 0" />
                  </filter>
                </svg>
                <p className="text-sm font-bold mb-4">{skillsLabel}:</p>
                <LayoutGroup>
                  <div ref={skillsRef} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 min-h-[14rem]">
                    {ALL_SKILLS.map((skill, index) => {
                      const level = getSkillLevel(skill.categories, hoveredCard);
                      return (
                        <motion.span
                          key={index}
                          layout
                          transition={{ layout: { duration: reduceMotion ? 0 : SKILL_MOVE_MS / 1000, ease: SKILL_EASE } }}
                          className={`leading-snug whitespace-nowrap cursor-default transition-colors duration-500 ${SKILL_LEVEL_CLASSES[level]}`}
                        >
                          {language === Language.EN ? skill.en : skill.tr}
                        </motion.span>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </motion.div>
            </div>

            {/* Right Side - Cards */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SERVICES.map((service, index) => {
                  const category = getCategoryFromIndex(index);
                  const isHovered = hoveredCard === category;

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1, duration: 0.5 }}
                      onMouseEnter={() => setHoveredCard(category)}
                      onMouseLeave={() => setHoveredCard(null)}
                      className="relative h-[400px] md:h-[500px] overflow-hidden cursor-pointer group"
                    >
                      {/* Background Image */}
                      <div
                        className="absolute inset-0 bg-cover transition-all duration-700"
                        style={{
                          backgroundImage: `url(${service.image})`,
                          backgroundPosition: index === 0 ? '50% 40%' : 'center',
                          filter: isHovered ? 'grayscale(0%) brightness(1)' : 'grayscale(100%) brightness(0.7)',
                          transform: isHovered ? 'scale(1.1)' : 'scale(1)',
                        }}
                      />

                      {/* Overlay */}
                      <div
                        className="absolute inset-0 transition-all duration-500"
                        style={{
                          background: isHovered
                            ? 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)'
                            : 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 100%)',
                        }}
                      />

                      {/* Content */}
                      <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                        <motion.span
                          className="text-xs font-mono uppercase tracking-widest mb-2 opacity-70"
                          animate={{ y: isHovered ? -10 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          0{index + 1}
                        </motion.span>

                        <motion.h3
                          className="text-2xl md:text-3xl font-bold tracking-tight mb-3"
                          animate={{ y: isHovered ? -10 : 0 }}
                          transition={{ duration: 0.3, delay: 0.05 }}
                        >
                          {service.title[language]}
                        </motion.h3>

                        <motion.p
                          className="text-xs font-mono uppercase tracking-widest opacity-60"
                          animate={{
                            y: isHovered ? -10 : 0,
                            opacity: isHovered ? 1 : 0.6,
                          }}
                          transition={{ duration: 0.3, delay: 0.1 }}
                        >
                          {service.process[language]}
                        </motion.p>

                        {/* Hover indicator line */}
                        <motion.div
                          className="mt-4 h-px bg-white"
                          initial={{ width: '0%' }}
                          animate={{ width: isHovered ? '100%' : '0%' }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>
      </section>
  );
};
