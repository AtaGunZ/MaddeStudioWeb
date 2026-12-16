import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { useIntroReady } from './IntroContext';

// what the cursor treats as clickable: links, buttons and controls, anything styled as clickable (cursor-pointer,
// zoom), or marked data-cursor="link". The nearest match wins, so a part inside that opts out (cursor-default,
// data-cursor="none", a disabled button) stays a plain square.
const NOT_CLICKABLE = 'button:disabled, [aria-disabled="true"], [class*="cursor-default"], [class*="cursor-not-allowed"], [data-cursor="none"]';
const CLICKABLE = 'a, button, [role="button"], [role="link"], [role="tab"], [role="slider"], [role="checkbox"], label, select, summary, ' +
    'input[type="checkbox"], input[type="radio"], input[type="range"], input[type="submit"], input[type="button"], ' +
    '[class*="cursor-pointer"], [class*="cursor-zoom"], [class*="cursor-ew-resize"], [class*="cursor-col-resize"], [data-cursor="link"], ' +
    NOT_CLICKABLE;

export const CustomCursor: React.FC = () => {
    const { darkMode } = useApp();
    const cursorX = useMotionValue(-100);
    const cursorY = useMotionValue(-100);

    // Raw position stored in a ref — updated on every mousemove event
    // (not capped by rAF, but also not tied to render cycle)
    const mousePos = useRef({ x: -100, y: -100 });
    const rafId = useRef<number>(0);

    // over something that can be clicked the square turns into the Madde logo: it grows a little and the
    // logo's ball opens in its lower left corner. Checked on pointer movement, set only when it changes.
    const [onLink, setOnLink] = useState(false);
    const onLinkRef = useRef(false);

    // Detect touch/mobile — coarse pointer means no custom cursor
    const isTouchDevice = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    useEffect(() => {
        if (isTouchDevice) return;

        const onMouseMove = (e: MouseEvent) => {
            mousePos.current = { x: e.clientX, y: e.clientY };
            const el = e.target as HTMLElement | null;
            const hit = el?.closest?.(CLICKABLE);
            const link = !!hit && !hit.matches(NOT_CLICKABLE) || el?.style?.cursor === 'pointer';
            if (link !== onLinkRef.current) { onLinkRef.current = link; setOnLink(link); }
        };
        window.addEventListener('mousemove', onMouseMove);

        // rAF loop — syncs motion values to display refresh rate (144Hz, 120Hz, 60Hz, etc.)
        const loop = () => {
            cursorX.set(mousePos.current.x);
            cursorY.set(mousePos.current.y);
            rafId.current = requestAnimationFrame(loop);
        };
        rafId.current = requestAnimationFrame(loop);

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            cancelAnimationFrame(rafId.current);
        };
    }, [cursorX, cursorY, isTouchDevice]);

    // while a page loads the square turns gently: a quarter turn that eases in and out, a short rest, again.
    // Loading: the opening loader on the first visit, and after moving to another page until the page has
    // faded in and the pictures in view have arrived (at most 4 s).
    const ready = useIntroReady();
    const { pathname } = useLocation();
    const [pageLoading, setPageLoading] = useState(false);
    const firstPath = useRef(true);
    useEffect(() => {
        if (firstPath.current) { firstPath.current = false; return; }
        setPageLoading(true);
        onLinkRef.current = false; setOnLink(false);                 // the link it was on is gone with the old page
        const t0 = performance.now();
        let id = 0;
        const check = () => {
            const waited = performance.now() - t0;
            const inView = [...document.querySelectorAll<HTMLImageElement>('main img')].filter(im => {
                const r = im.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
            });
            if (waited > 4000 || (waited > 700 && inView.every(im => im.complete))) setPageLoading(false);
            else id = window.setTimeout(check, 100);
        };
        id = window.setTimeout(check, 100);
        return () => clearTimeout(id);
    }, [pathname]);

    const rotate = useMotionValue(0);
    // the turn starts the moment a link is pressed, not when the next page appears; a press that leads nowhere
    // (a button on the same page) stops at once. The moment the page is there the turning stops: the square
    // settles on the nearest quarter (a short ease, never another turn) and stands upright again.
    const [pressed, setPressed] = useState(false);
    const busy = !ready || pageLoading || pressed;
    const run = useRef(0);                                   // which turning is current; a new one or a stop ends the old
    const turn = useRef<ReturnType<typeof animate> | null>(null);
    const turning = useRef(false);
    useEffect(() => {
        if (isTouchDevice || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (busy) {
            if (turning.current) return;
            turning.current = true;
            const me = ++run.current;
            (async () => {
                while (run.current === me) {
                    turn.current = animate(rotate, rotate.get() + 90, { duration: 0.9, ease: [0.65, 0, 0.35, 1] });
                    await turn.current;
                    if (run.current !== me) return;
                    await new Promise(r => setTimeout(r, 200));
                }
            })();
        } else if (turning.current) {
            turning.current = false;
            const me = ++run.current;
            turn.current?.stop();
            // a quarter turn looks the same but moves the logo's ball to another corner: back to 0 once settled
            turn.current = animate(rotate, Math.round(rotate.get() / 90) * 90, { duration: 0.25, ease: 'easeOut' });
            turn.current.then(() => { if (run.current === me) rotate.set(0); });
        }
    }, [busy, rotate, isTouchDevice]);

    const [isClicked, setIsClicked] = useState(false);
    useEffect(() => {
        if (isTouchDevice) return;
        let release = 0;
        const mouseDown = () => { setIsClicked(true); if (onLinkRef.current) { clearTimeout(release); setPressed(true); } };
        const mouseUp = () => { setIsClicked(false); release = window.setTimeout(() => setPressed(false), 300); };
        window.addEventListener('mousedown', mouseDown);
        window.addEventListener('mouseup', mouseUp);
        return () => {
            window.removeEventListener('mousedown', mouseDown);
            window.removeEventListener('mouseup', mouseUp);
            clearTimeout(release);
        };
    }, [isTouchDevice]);

    if (isTouchDevice) return null;

    return (
        <>
            <style>{`
        * {
          cursor: none !important;
        }
      `}</style>
            <motion.div
                className={`fixed top-0 left-0 w-4 h-4 pointer-events-none z-[9999] origin-center -ml-2 -mt-2 border ${darkMode ? 'bg-white border-black' : 'bg-black border-white'
                    }`}
                style={{ x: cursorX, y: cursorY, rotate }}
                animate={{ scale: (onLink ? 1.35 : 1) * (isClicked ? 0.8 : 1) }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
            >
                <motion.div
                    className={`absolute left-0 bottom-0 w-1/3 h-1/3 rounded-full ${darkMode ? 'bg-madde-black' : 'bg-madde-paper'}`}
                    initial={false}
                    animate={{ scale: onLink ? 1 : 0 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                />
            </motion.div>
        </>
    );
};
