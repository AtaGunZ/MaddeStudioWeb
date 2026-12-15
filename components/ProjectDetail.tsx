import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { PROJECTS, TEXTS, SERVICE_TRANSLATIONS } from '../constants';
import { Language, Project } from '../types';
import { ProjectCaseStudy } from './ProjectCaseStudy';
import { SudiCaseStudy } from './SudiCaseStudy';
import { WizepodAICaseStudy } from './WizepodAICaseStudy';
import { GlassHover } from './GlassHover';
import { usePageTitle } from './usePageTitle';
import { BarcodeField } from './BarcodeField';
import { BallDivider, DividerBudget, dividerCount } from './BallDivider';
import { useApp } from '../contexts/AppContext';
import { Navigate, useNavigate, useParams } from 'react-router-dom';

// First sentence as the lead; handles '.', '?' and '!' followed by a space
const splitLead = (text: string): [string, string] => {
    const m = text.match(/^(.+?[.?!])\s+(.+)$/s);
    return m ? [m[1], m[2]] : [text, ''];
};

interface ProjectDetailProps {
    language: Language;
}

// Title size: 60px / 128px at most, smaller when its longest word would not fit the width
// (about 0.5em per letter in the tight bold face; 96px / 192px of side padding)
const titleSize = (title: string) => {
    const n = Math.max(...title.split(/\s+/).map(w => w.length)) * 0.53;
    return { '--h1': `min(3.75rem, calc((100vw - 96px) / ${n}))`, '--h1md': `min(8rem, calc((100vw - 192px) / ${n}))` } as React.CSSProperties;
};

// Hero film: shown whole at its own aspect (never cropped), capped so it fits the screen height,
// muted autoplay loop. If the browser refuses autoplay (iOS Low Power Mode), native controls appear.
const HeroVideo: React.FC<{ video: NonNullable<Project['heroVideo']>; language: Language }> = ({ video, language }) => {
    const ref = useRef<HTMLVideoElement>(null);
    const [blocked, setBlocked] = useState(false);
    useEffect(() => {
        const v = ref.current;
        if (!v) return;
        v.muted = true;
        v.play().then(() => setBlocked(false)).catch((err) => { if (err?.name === 'NotAllowedError') setBlocked(true); });
    }, [video.src]);
    return (
        <>
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="mx-auto overflow-hidden rounded-sm md:rounded-lg bg-black"
            style={{ aspectRatio: video.aspect, width: `min(100%, calc(85vh * (${video.aspect})))` }}
        >
            <video ref={ref} src={video.src} poster={video.poster} autoPlay muted loop playsInline preload="auto" controls={blocked} className="w-full h-full object-contain" />
        </motion.div>
        {video.caption && <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-widest leading-relaxed text-madde-gray dark:text-gray-400">{video.caption[language]}</p>}
        </>
    );
};

const LINE_FADE = 'linear-gradient(to bottom, #000 calc(var(--line, 100vh) - 40px), rgba(0,0,0,0.07) calc(var(--line, 100vh) + 50px))';

export const ProjectDetail: React.FC<ProjectDetailProps> = ({ language }) => {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { scrollY } = useScroll();
    const blur = useTransform(scrollY, [0, 800], ["blur(0px)", "blur(12px)"]);
    const { darkMode } = useApp();
    // on white the photo needs more presence than on black, or it reads washed out
    const heroFadeDark = useTransform(scrollY, [0, 800, 1400], [0.4, 0.12, 0]);
    const heroFadeLight = useTransform(scrollY, [0, 800, 1400], [0.8, 0.3, 0]);
    const heroFade = darkMode ? heroFadeDark : heroFadeLight;
    const heroFadeLightFine = useTransform(scrollY, [0, 900], [0.8, 0.22]);   // desktop, white theme: fades as the text arrives
    const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // Derive directly — no useState so there's never a stale/undefined frame
    const project = PROJECTS.find(p => p.id === projectId);
    const [isNextHovered, setIsNextHovered] = useState(false);
    const contentRef = useRef<HTMLDivElement>(null);
    const bodyRef = useRef<HTMLDivElement>(null);
    const tintRef = useRef<HTMLImageElement>(null);
    const [budget, setBudget] = useState(0);
    useEffect(() => {
        const el = bodyRef.current;
        if (!el) return;
        // re-measure whenever the body grows (lazy images and videos arrive as the page is read)
        const ro = new ResizeObserver(() => setBudget(dividerCount(el.offsetHeight)));
        ro.observe(el);
        return () => { ro.disconnect(); setBudget(0); };
    }, [projectId]);
    usePageTitle(project?.title);

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, [projectId]);

    // a work that is no longer on the site (an old link) leads to the Works page instead of an empty page
    if (!project) return <Navigate to="/works" replace />;

    const currentIndex = PROJECTS.findIndex(p => p.id === project.id);
    const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

    const handleNextProject = () => {
        navigate(`/works/${nextProject.id}`);
    };

    return (
        <motion.article
            key={project.id}
            className="min-h-screen bg-madde-paper dark:bg-madde-black text-madde-black dark:text-madde-white pt-32 md:pt-48 pb-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
        >
            {/* Hero Section */}
            <div className="relative px-6 md:px-12">
                {/* white theme: below the ball line the photo drops to a trace, so the text over it stays readable */}
                <div
                    className="fixed top-0 left-0 w-full h-[80vh] z-0 overflow-hidden pointer-events-none dark:![mask-image:none] dark:![-webkit-mask-image:none]"
                    style={{ maskImage: LINE_FADE, WebkitMaskImage: LINE_FADE }}
                >
                    <motion.img
                        style={fine ? (darkMode ? { filter: blur } : { filter: blur, opacity: heroFadeLightFine }) : { opacity: heroFade }}
                        src={project.image}
                        alt=""
                        className={`absolute inset-0 w-full h-full object-cover grayscale ${fine ? 'dark:opacity-40' : ''}`}
                    />
                    {/* the same image in colour and slightly magnified, like seen through glass: shown only inside the cards (clipped by BarcodeField) */}
                    <motion.img
                        ref={tintRef}
                        style={{ ...(fine ? (darkMode ? { filter: blur } : { filter: blur, opacity: heroFadeLightFine }) : { opacity: heroFade }), clipPath: 'polygon(0 0, 0 0, 0 0)' }}
                        src={project.image}
                        alt=""
                        className={`absolute inset-0 w-full h-full object-cover scale-[1.05] ${fine ? 'dark:opacity-40' : ''}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-madde-paper/40 via-45% to-madde-paper to-90% dark:via-black/80 dark:via-50% dark:to-100% dark:to-madde-black" />
                </div>

                <div className="relative z-10 pt-24 md:pt-40 pb-4 md:pb-8 px-6 md:px-12 max-w-[1920px] mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="grid grid-cols-1 md:grid-cols-12 gap-x-12 md:gap-x-16 gap-y-10 md:gap-y-16"
                    >
                        {/* Title and Metadata */}
                        <div className="md:col-span-12 flex flex-col items-center text-center relative z-20">
                            <h1 className="text-madde-black dark:text-madde-white text-[length:var(--h1)] md:text-[length:var(--h1md)] leading-[1.05] font-bold tracking-tighter mb-8 md:mb-12" style={titleSize(project.title)}>
                                {project.title}
                            </h1>

                            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 text-sm font-mono uppercase tracking-widest text-madde-black/80 dark:text-madde-white/85">
                                {project.clientLogo ? (
                                    <img loading="lazy" decoding="async"
                                        src={project.clientLogo}
                                        alt={project.client}
                                        className={`h-8 md:h-12 w-auto object-contain grayscale dark:invert opacity-90 transition-transform 
                                            ${project.client === 'Hiltar' ? 'scale-125' : ''}
                                            ${project.client === 'North' ? 'scale-75' : ''}
                                            ${project.id === 'acl-reconstruction' ? 'scale-[2]' : ''}`}
                                    />
                                ) : (
                                    <span>{project.client}</span>
                                )}
                                <span>{project.year}</span>
                                <span>
                                    {project.services.map(s => SERVICE_TRANSLATIONS[s]?.[language] || s).join(' / ')}
                                </span>
                            </div>
                        </div>

                        {/* Barcode cards stand on this line; the logo's circle, split in two, is the scroll cue */}
                        <BallDivider
                            page
                            className="md:col-span-12 -mx-12 md:-mx-24"
                            onClick={() => contentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                            label={language === Language.EN ? 'Scroll to the work' : 'İşe in'}
                        >
                            <div className="absolute left-0 right-0 bottom-1/2 h-[140vh] pointer-events-none">
                                <BarcodeField dark={darkMode} tint={tintRef} className="absolute inset-0 w-full h-full" />
                                {/* soft shadow rising from the line */}
                                <div className="absolute left-0 right-0 bottom-0 h-24 bg-gradient-to-t from-madde-paper/70 dark:from-madde-black/80 to-transparent" />
                            </div>
                        </BallDivider>

                        {/* Challenge / Solution: the first sentence leads, the rest is quieter body copy */}
                        {([
                            [language === Language.EN ? 'The Challenge' : 'Zorluk', project.challenge?.[language], 'md:col-start-2'],
                            [language === Language.EN ? 'The Solution' : 'Çözüm', project.solution?.[language], ''],
                        ] as const).map(([label, text, start]) => {
                            const [lead, rest] = splitLead(text ?? '');
                            return (
                                <div key={label} className={`md:col-span-5 ${start}`}>
                                    <h3 className="text-xs font-bold uppercase tracking-widest mb-4 text-madde-red dark:text-madde-red">{label}</h3>
                                    <p className="text-xl md:text-2xl leading-snug tracking-tight text-madde-black dark:text-madde-white">{lead}</p>
                                    {rest && <p className="mt-4 text-base md:text-lg leading-relaxed text-madde-gray dark:text-gray-400">{rest}</p>}
                                </div>
                            );
                        })}
                    </motion.div>
                </div>
            </div>

            <div ref={contentRef} className="scroll-mt-24 mb-8 md:mb-12" />

            {/* Full Image Hero */}
            {project.id !== 'north-keyboard' && project.id !== 'octopus-bridge' && project.id !== 'acl-reconstruction' && project.id !== 'age-soft' && project.id !== 'hiltar-sutas' && project.id !== 'sudi-reels' && project.id !== 'poster' && (
                project.heroVideo ? (
                <div className="relative z-10 w-full mb-4 md:mb-8 px-6 md:px-12">
                    <HeroVideo video={project.heroVideo} language={language} />
                    {project.extraVideos?.map(v => <div key={v.src} className="mt-8 md:mt-16"><HeroVideo video={v} language={language} /></div>)}
                </div>
                ) : (
                <div className="relative z-10 w-full h-[60vh] md:h-[80vh] overflow-hidden mb-4 md:mb-8 px-6 md:px-12">
                    <motion.img
                        initial={{ scale: 1.1, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        src={project.image}
                        alt={project.title}
                        style={{ objectPosition: project.heroPosition }}
                        className={`w-full h-full ${project.heroFit === 'contain' ? 'object-contain p-12 bg-neutral-900 dark:bg-black' : 'object-cover'} rounded-sm md:rounded-lg`}
                    />
                </div>
                )
            )}

            <DividerBudget.Provider value={budget}>
            <div ref={bodyRef} key={project.id}>
            {project.id === 'sudi-reels' ? <SudiCaseStudy language={language} /> : project.id === 'wizepod' ? <WizepodAICaseStudy language={language} /> : <ProjectCaseStudy project={project} language={language} />}

            </div>
            </DividerBudget.Provider>

            <BallDivider className="mb-0" />

            {/* Next Project: same behaviour as the home works rows. On hover (mouse), or on a phone
                while the row crosses mid-screen, the next project's image fades in behind the page and
                the row turns to frosted glass; the whole row is one link, so a single tap navigates. */}
            <div
                role="link"
                tabIndex={0}
                onClick={handleNextProject}
                onKeyDown={e => { if (e.key === 'Enter') handleNextProject(); }}
                className="group relative z-10 overflow-x-clip px-6 md:px-12 py-32 md:py-48 border-t border-black/5 dark:border-white/5 cursor-pointer"
                onMouseEnter={() => fine && setIsNextHovered(true)}
                onMouseLeave={() => setIsNextHovered(false)}
            >
                <div className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-700 ${isNextHovered ? 'opacity-20' : 'opacity-0'} group-[.is-active]:opacity-20 ${nextProject.heroFit === 'contain' ? 'bg-neutral-900 dark:bg-black' : ''}`}>
                    <img loading="lazy" decoding="async" src={nextProject.image} alt="" style={{ objectPosition: nextProject.heroPosition }} className={`w-full h-full ${nextProject.heroFit === 'contain' ? 'object-contain p-24' : 'object-cover grayscale'}`} />
                </div>
                <GlassHover />

                <div className="relative z-10 max-w-[1920px] mx-auto flex flex-col items-end">
                    <span className="text-xs text-madde-gray uppercase tracking-widest mb-8">
                        {TEXTS.projectDetail.nextProject[language]}
                    </span>
                    <span className="flex items-center gap-4 md:gap-8 text-4xl md:text-6xl lg:text-8xl font-bold tracking-tighter text-right">
                        <span className="lg:group-hover:translate-x-4 transition-transform duration-500">
                            {nextProject.title}
                        </span>
                        <span className="lg:group-hover:translate-x-8 transition-transform duration-500 delay-75 text-madde-red">→</span>
                    </span>
                </div>
            </div>
        </motion.article>
    );
};
