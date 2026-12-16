import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BackgroundRings } from './components/BackgroundRings';
import { IntroReady } from './components/IntroContext';
import { Manifesto } from './components/Manifesto';
import { Disciplines } from './components/Disciplines';
import { Clients } from './components/Clients';
import { WorksPage } from './components/WorksPage';
import { ProjectDetail } from './components/ProjectDetail';
import { FragmentDetail } from './components/FragmentDetail';
import { Team } from './components/Team';
import { Fragments } from './components/Fragments';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
import { TEXTS } from './constants';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from './contexts/AppContext';
import { Language } from './types';

// Every page starts at its top. The page scrolls smoothly (scroll-smooth on <html>), so this goes there at once,
// and on moving to another page only once the old one has faded out (see AnimatedRoutes): done while it is still
// there, it rolls back through everything above, and the new one opens part way down and rolls up too
const toTop = () => { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); };
function ScrollToTop() {
  useEffect(() => { toTop(); }, []);
  return null;
}

// Separate component so useLocation is inside Router context,
// and AnimatePresence gets a stable, changing key per route
function AnimatedRoutes({ language }: { language: Language }) {
  const location = useLocation();

  // the home page is also the studio's page: what it believes (the manifesto, the whole philosophy behind
  // one line), what it does, for whom, and who it is (the work itself is on Works)
  const homePage = (
    <div>
      <Hero text={TEXTS.hero.slogan} currentLang={language} />
      <Manifesto language={language} />
      <Disciplines language={language} />
      <Clients language={language} />
      <Team language={language} />
    </div>
  );

  // Studio is part of the home page now: an old link lands on its philosophy. This is answered before the
  // routes, so the page fade has nothing to hold on to (a redirect inside a fading route keeps firing)
  if (location.pathname.replace(/\/+$/, '') === '/studio') return <Navigate to="/#studio" replace />;

  return (
    <AnimatePresence mode="wait" onExitComplete={toTop}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
      >
        {/*
          Passing `location` snapshot to Routes is critical:
          it locks each keyed motion.div to its OWN route snapshot
          so the exiting div doesn't immediately re-render the new route.
        */}
        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
        <Routes location={location as any}>
          <Route path="/" element={homePage} />
          <Route path="/works" element={<WorksPage language={language} />} />
          {/* the three parts of the work; static paths rank above /works/:projectId */}
          <Route path="/works/interactive" element={<WorksPage language={language} part="interactive" />} />
          <Route path="/works/product" element={<WorksPage language={language} part="product" />} />
          <Route path="/works/form" element={<WorksPage language={language} part="form" />} />
          <Route path="/works/:projectId" element={<ProjectDetail language={language} />} />
          <Route path="/fragments" element={<Fragments language={language} />} />
          <Route path="/fragments/:fragmentId" element={<FragmentDetail language={language} />} />
          <Route path="/contact" element={<Contact language={language} />} />
          <Route path="*" element={homePage} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

// The opening spinner. The page is built behind it from the start, so its first (heavy) render is
// done while the spinner turns, not in the middle of the hero's intro; the hero waits for IntroReady.
// The loading state lives here, not in App, so ending it re-renders only what reads IntroReady
// (the hero), not the whole page.
const IntroGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <IntroReady.Provider value={!loading}>
      {loading && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-madde-paper text-madde-black dark:bg-madde-black dark:text-madde-white">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-12 h-12 bg-current animate-spin"
          />
        </div>
      )}
      {children}
    </IntroReady.Provider>
  );
};

const App: React.FC = () => {
  const { language } = useApp();

  return (
    <IntroGate>
    <div className="min-h-screen w-full relative selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black">
      <ScrollToTop />
      <BackgroundRings />
      <Navbar />
      <main className="w-full">
        <AnimatedRoutes language={language} />
      </main>
      <Footer />
      <CustomCursor />
      {/* Noise overlay. Not on touch screens: a fixed full-screen SVG-filter layer over everything is
          a known cause of scroll stutter in iOS Safari, and at 3% it can't be seen on a phone anyway */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none z-[30] [@media(hover:none)]:hidden"
        style={{ backgroundSize: '200px 200px', backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }}
      />
    </div>
    </IntroGate>
  );
};

export default App;