import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { useIntroReady } from './IntroContext';

// The cursor is Madde's square. It has three states, and only one shows at a time:
// - at rest: the plain square;
// - over something clickable: the Madde logo, the square a little larger with the logo's ball open in its lower
//   left corner (a third of the side, touching both edges, as in the logo);
// - while a page loads: the plain square again, turning in eased quarter turns with a short rest between them.
//   The ball closes before the turning starts and opens again only once the square stands upright, so it is
//   never carried round to another corner.

// what counts as clickable: links, buttons and controls, anything styled as clickable (cursor-pointer, zoom),
// or marked data-cursor="link". The nearest match wins, so a part inside that opts out (cursor-default,
// data-cursor="none", a disabled button) stays a plain square.
const NOT_CLICKABLE = 'button:disabled, [aria-disabled="true"], [class*="cursor-default"], [class*="cursor-not-allowed"], [data-cursor="none"]';
const CLICKABLE = 'a, button, [role="button"], [role="link"], [role="tab"], [role="slider"], [role="checkbox"], label, select, summary, ' +
    'input[type="checkbox"], input[type="radio"], input[type="range"], input[type="submit"], input[type="button"], ' +
    '[class*="cursor-pointer"], [class*="cursor-zoom"], [class*="cursor-ew-resize"], [class*="cursor-col-resize"], [data-cursor="link"], ' +
    NOT_CLICKABLE;
const isClickable = (el: Element | null) => {
    if (!el) return false;
    if ((el as HTMLElement).style?.cursor === 'pointer') return true;   // a canvas that says so itself (the Works light)
    const hit = el.closest(CLICKABLE);
    return !!hit && !hit.matches(NOT_CLICKABLE);
};

const QUARTER = { duration: 0.9, ease: [0.65, 0, 0.35, 1] as const };   // one quarter turn
const REST = 200;                                                           // ms between turns
const SNAP = { duration: 0.18, ease: 'easeOut' as const };                  // size and ball

export const CustomCursor: React.FC = () => {
    const { darkMode } = useApp();
    const ready = useIntroReady();
    const { pathname } = useLocation();
    const isTouchDevice = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;   // no cursor to draw

    const x = useMotionValue(-100), y = useMotionValue(-100), rotate = useMotionValue(0);
    const last = useRef({ x: -100, y: -100 });
    const [seen, setSeen] = useState(false);          // hidden until the pointer first moves, and while it is off the page
    const [onLink, setOnLink] = useState(false);
    const onLinkRef = useRef(false);
    const setLink = (v: boolean) => { if (v !== onLinkRef.current) { onLinkRef.current = v; setOnLink(v); } };
    const [down, setDown] = useState(false);

    // pointer: the position goes straight to the motion values (drawn once per frame, only when it moved), and
    // whether what is under it can be clicked is set only when that changes
    useEffect(() => {
        if (isTouchDevice) return;
        const move = (e: MouseEvent) => {
            x.set(e.clientX); y.set(e.clientY);
            last.current.x = e.clientX; last.current.y = e.clientY;
            setLink(isClickable(e.target as Element));
            setSeen(true);
        };
        const leave = () => setSeen(false);
        window.addEventListener('mousemove', move, { passive: true });
        document.documentElement.addEventListener('mouseleave', leave);
        return () => {
            window.removeEventListener('mousemove', move);
            document.documentElement.removeEventListener('mouseleave', leave);
        };
    }, [isTouchDevice, x, y]);

    // loading: the opening loader on a first visit; a press on something clickable (the turn starts right then,
    // and a press that leads nowhere lets go 0.3 s after the button comes up); and after moving to another page,
    // until it has faded in and the pictures in view have arrived (at most 4 s)
    const [pressed, setPressed] = useState(false);
    useEffect(() => {
        if (isTouchDevice) return;
        let release = 0;
        const press = () => { setDown(true); if (onLinkRef.current) { clearTimeout(release); setPressed(true); } };
        const lift = () => { setDown(false); clearTimeout(release); release = window.setTimeout(() => setPressed(false), 300); };
        window.addEventListener('mousedown', press);
        window.addEventListener('mouseup', lift);
        return () => { window.removeEventListener('mousedown', press); window.removeEventListener('mouseup', lift); clearTimeout(release); };
    }, [isTouchDevice]);

    const [pageLoading, setPageLoading] = useState(false);
    const firstPath = useRef(true);
    useEffect(() => {
        if (firstPath.current) { firstPath.current = false; return; }
        setPageLoading(true);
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

    // turning. `spinning` is true from the first turn until the square stands upright again; the ball and the
    // larger size wait for it. When loading ends the turn in progress does not run on: the square eases to the
    // nearer quarter (back if the turn has hardly begun, on if it is under way), then counts as upright again,
    // which a square at a quarter turn already looks like.
    const busy = !ready || pageLoading || pressed;
    const [spinning, setSpinning] = useState(false);
    const run = useRef(0), turn = useRef<ReturnType<typeof animate> | null>(null), turning = useRef(false);
    useEffect(() => {
        if (isTouchDevice || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        if (busy) {
            if (turning.current) return;
            turning.current = true;
            setSpinning(true);
            const me = ++run.current;
            const fold = onLinkRef.current ? SNAP.duration * 1000 + 20 : 0;   // the logo folds back to the square first
            (async () => {
                if (fold) await new Promise(r => setTimeout(r, fold));
                while (run.current === me) {
                    turn.current = animate(rotate, rotate.get() + 90, QUARTER);
                    await turn.current;
                    if (run.current !== me) return;
                    await new Promise(r => setTimeout(r, REST));
                }
            })();
            return;
        }
        if (!turning.current) return;
        turning.current = false;
        const me = ++run.current;
        turn.current?.stop();
        const r = rotate.get(), from = Math.floor(r / 90) * 90, into = (r - from) / 90;
        const to = into < 0.25 ? from : from + 90;
        turn.current = animate(rotate, to, { duration: 0.12 + 0.3 * Math.abs(to - r) / 90, ease: 'easeOut' });
        turn.current.then(() => {
            if (run.current !== me) return;
            rotate.set(0);
            setSpinning(false);
            // what is under the pointer now, on the page that has just come in
            const { x: px, y: py } = last.current;
            setLink(isClickable(document.elementFromPoint(px, py)));
        });
    }, [busy, rotate, isTouchDevice]);

    if (isTouchDevice) return null;

    const logo = onLink && !spinning;
    return (
        <>
            <style>{`* { cursor: none !important; }`}</style>
            <motion.div
                aria-hidden
                className={`fixed top-0 left-0 w-4 h-4 pointer-events-none z-[9999] -ml-2 -mt-2 border will-change-transform ${darkMode ? 'bg-white border-black' : 'bg-black border-white'}`}
                style={{ x, y, rotate }}
                initial={false}
                animate={{ scale: (logo ? 1.35 : 1) * (down ? 0.85 : 1), opacity: seen ? 1 : 0 }}
                transition={SNAP}
            >
                {/* the logo's ball: a third of the side, touching the left and bottom edges (over the hairline border) */}
                <motion.div
                    className={`absolute -left-px -bottom-px rounded-full ${darkMode ? 'bg-madde-black' : 'bg-madde-paper'}`}
                    style={{ width: 'calc((100% + 2px) / 3)', height: 'calc((100% + 2px) / 3)' }}
                    initial={false}
                    animate={{ scale: logo ? 1 : 0 }}
                    transition={SNAP}
                />
            </motion.div>
        </>
    );
};
