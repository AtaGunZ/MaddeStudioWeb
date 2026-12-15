import React, { useEffect, useRef, useState } from 'react';
import { Language, Project } from '../types';
import { useIntroReady } from './IntroContext';
import { sunPlace, word } from './WorksLight';

// A part of the works as a lens. The sun of the Works entry moves from its corner to the middle of the page and
// its dark core opens into a lens: inside it the work in focus, the only colour on the page, which it throws softly
// on the page round it; round the names a focus ring of fine ticks, each work with its mark and number. Scrolling
// turns the ring and the names with it: the next work comes into the lens behind a
// shutter of light sweeping round clockwise, driven by the scroll itself (half a turn of scrolling, half the
// picture), and the names of the works ride round the ring in the letters of the light study, the one in focus
// on top. Choosing the lens lets it grow over the page into the work; "All parts" sends the sun back to its corner.

interface Props {
  projects: Project[];
  label: string;
  language: Language;
  dark: boolean;
  onOpen: (id: string) => void;
  onBack: () => void;
}

const D2R = Math.PI / 180;
const PX_PER_WORK = 300;        // scrolling (px) that brings the next work into the lens
const SETTLE = 0.18;            // seconds without scrolling before the lens steps onto a work
const TITLE_GAP = 150;          // degrees between one name and the next on the ring
const TITLE_SPAN = 140;         // the longest a name may run round the ring (degrees)
const LAYERS = [{ col: '#2430FF', k: 1 }, { col: '#FF2020', k: -1 }, { col: '', k: 0 }];   // thin RGB slivers, as on the entry
const IDLE_FPS = 30;

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const outC = (u: number) => 1 - Math.pow(1 - c01(u), 3);
const inOut = (u: number) => { u = c01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const mod = (a: number, n: number) => ((a % n) + n) % n;

export const WorksWheel: React.FC<Props> = ({ projects, label, language, dark, onOpen, onBack }) => {
  const canRef = useRef<HTMLCanvasElement>(null);
  const ready = useIntroReady();
  const live = useRef({ ready, dark, projects, onOpen, onBack, step: (_d: number) => {}, open: () => {}, back: () => {} });
  Object.assign(live.current, { ready, dark, projects, onOpen, onBack });
  const [focus, setFocus] = useState(0);
  const n = projects.length;

  useEffect(() => {
    const cv = canRef.current; if (!cv || !n) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, top = 0, raf = 0, T0 = -1, lastT = -1, lastDraw = -1, seen = true;
    const clampA = (a: number) => Math.max(0, Math.min(n - 1, a));
    let pos = 0, aim = 0, from = 0, lastWheel = -1, leaveAt = -1, leaveTo = -2, sent = false, overLens = false, shown = -1, hovAt = -1e9;
    const now = () => {
      if (reduce) return 1e6;
      if (!live.current.ready) return -1;
      const s = performance.now() / 1000; if (T0 < 0) T0 = s; return s - T0;
    };

    // the works' covers, in colour: the lens is the one place on the page with colour in it
    const imgs = live.current.projects.map(p => { const im = new Image(); im.decoding = 'async'; im.src = p.image; return im; });
    const okImg = (im: HTMLImageElement) => im.complete && im.naturalWidth > 0;
    const glows = new Map<HTMLImageElement, HTMLCanvasElement>();
    const glowOf = (im: HTMLImageElement) => {
      if (!okImg(im)) return null;
      let c = glows.get(im); if (c) return c;
      c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'); if (!x) return null;
      x.filter = 'blur(6px) saturate(1.3)';
      const w = im.naturalWidth, h = im.naturalHeight, k = 52 / Math.min(w, h);
      x.drawImage(im, 32 - (w * k) / 2, 32 - (h * k) / 2, w * k, h * k);
      glows.set(im, c); return c;
    };

    const place = () => {                         // where the lens settles: the middle of the page below the bar
      const g = Math.max(70, Math.min(W * 0.28, ((H - top) / 2 - 30) / 1.76));   // the numbers of the dial reach about 1.74 g
      return { cx: W / 2, cy: top + (H - top) / 2, g };
    };
    const geo = (t: number) => {                  // from the entry's corner to the middle, and back again on leaving
      const a = sunPlace(W, H), b = place();
      let u = reduce ? 1 : inOut((t - 0.05) / 1.0);
      if (leaveTo === -1 && leaveAt >= 0) u *= 1 - inOut((t - leaveAt) / 0.8);
      return { u, cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u, g: a.g + (b.g - a.g) * u, core0: a.core / a.g };
    };

    // a cover filling the lens; while the lens opens over the page the picture keeps its size and ends filling the page
    const cover = (im: HTMLImageElement, cx: number, cy: number, r: number, z: number, grow = 0) => {
      const w = im.naturalWidth, h = im.naturalHeight;
      const s = ((2 * r * z) / Math.min(w, h)) * (1 - grow) + Math.max(W / w, H / h) * 1.04 * grow;
      ctx.drawImage(im, cx - (w * s) / 2, cy - (h * s) / 2, w * s, h * s);
    };

    const draw = () => {
      const t = now(), L = live.current, P = L.projects;
      ctx.clearRect(0, 0, W, H);
      if (t < 0) return;
      const fg = L.dark ? '#F5F5F7' : '#121212', bg = L.dark ? '#121212' : '#E2E1E1';
      // turning: ease towards the aim; once the scrolling stops, step onto the nearest work
      const dt = lastT < 0 ? 0 : Math.min(0.1, t - lastT); lastT = t;
      if (lastWheel >= 0 && t - lastWheel > SETTLE) {                                   // a short scroll still moves on one work
        const d = aim - from; aim = clampA(Math.abs(d) > 0.08 && Math.abs(d) < 0.5 ? from + Math.sign(d) : Math.round(aim)); lastWheel = -1;
      }
      pos = reduce ? aim : pos + (aim - pos) * (1 - Math.exp(-dt * 7));
      if (Math.abs(aim - pos) < 1e-4) pos = aim;
      const f = mod(Math.round(pos), n);
      if (f !== shown) { shown = f; setFocus(f); }

      const { u, cx, cy, g, core0 } = geo(t);
      const lt = leaveAt >= 0 ? t - leaveAt : -1;
      const grow = leaveTo >= 0 && lt >= 0 ? inOut(lt / 0.75) : 0;                     // the lens over the page
      const R = g + (Math.hypot(W, H) - g) * grow;
      const ring = g * 0.07 * (1 - grow), Ri = R - ring;                                // the white ring and the lens inside it
      const capMax = g * 0.2, rT = g * 1.1, rD = g * 1.42;   // the names' baseline, their tallest letters, the dial
      const fade = 1 - grow;

      const back = leaveTo === -1 && lt >= 0 ? inOut(lt / 0.6) : 0;
      const kf = Math.floor(pos), pf = pos - kf, A = imgs[mod(kf, n)], B = imgs[mod(kf + 1, n)];

      // the lens throws the work's colours on the page round it, softly, like light through coloured glass
      const gl = c01((t - 0.9) / 1.2) * (1 - back) * (L.dark ? 0.32 : 0.22);
      if (gl > 0.005) {
        const RG = Math.max(g * 2.6, Math.min(W, H) * 0.55);
        for (const [im, w] of [[A, 1 - pf], [B, pf]] as [HTMLImageElement, number][]) {
          const gc = glowOf(im); if (!gc || w < 0.01) continue;
          ctx.globalAlpha = gl * w; ctx.drawImage(gc, cx - RG, cy - RG, 2 * RG, 2 * RG);
        }
        ctx.globalAlpha = 1;
        const fg2 = ctx.createRadialGradient(cx, cy, g * 1.1, cx, cy, RG);
        fg2.addColorStop(0, 'rgba(0,0,0,0)'); fg2.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = fg2; ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'source-over';
      }

      // the focus ring: a dial of fine ticks round the names, turning with the works; each work has its mark and number
      const dial = c01((t - 0.7) / 0.9) * fade * (1 - back);
      if (dial > 0.01) {
        const per = 360 / n, rot = -pos * per, open = outC((t - 0.7) / 1.1);
        ctx.strokeStyle = fg; ctx.lineWidth = 1; ctx.beginPath();
        for (let q = 0; q < 180; q++) {                                                  // a tick every two degrees
          const ang = (q * 2 + rot) * D2R * open, maj = q % 5 === 0, len = g * (maj ? 0.075 : 0.035);
          const c = Math.cos(ang), s2 = Math.sin(ang);
          ctx.moveTo(cx + rD * c, cy - rD * s2); ctx.lineTo(cx + (rD + len) * c, cy - (rD + len) * s2);
        }
        ctx.globalAlpha = dial * 0.38; ctx.stroke();
        ctx.font = `500 ${Math.max(10, Math.round(g * 0.05))}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (let j = 0; j < n; j++) {
          const ang = (90 + j * per + rot) * D2R, near = c01(1 - Math.abs(((90 + j * per + rot) % 360 + 540) % 360 - 180 - 90) / (per * 0.9));
          const len = g * (0.1 + 0.08 * near), c = Math.cos(ang), s2 = Math.sin(ang);
          ctx.globalAlpha = dial * (0.55 + 0.45 * near); ctx.lineWidth = near > 0.5 ? 2 : 1.25;
          ctx.beginPath(); ctx.moveTo(cx + rD * c, cy - rD * s2); ctx.lineTo(cx + (rD + len) * c, cy - (rD + len) * s2); ctx.stroke();
          const rN = rD + g * 0.28;
          ctx.fillStyle = fg; ctx.fillText(String(j + 1).padStart(2, '0'), cx + rN * c, cy - rN * s2);
        }
        ctx.globalAlpha = 1;
      }

      // the names ride round the ring: the one in focus on top, the next coming in from the left
      const k0 = Math.floor(pos);
      for (let j = Math.max(0, k0 - 1); j <= Math.min(n - 1, k0 + 2); j++) {
        const ac = 90 + (j - pos) * TITLE_GAP;                                          // its middle, degrees
        const al = c01(1 - Math.abs(ac - 90) / 115) * c01((t - 1.0) / 0.6) * fade * (1 - back);
        if (al <= 0.01) continue;
        const wd = word(P[mod(j, n)].title.toUpperCase());
        const cap = Math.min(capMax, (rT * TITLE_SPAN * D2R) / wd.W);
        const k = cap / (rT + cap / 2);                                               // radians per cap height round the ring
        for (const ly of LAYERS) {
          ctx.globalAlpha = al; ctx.fillStyle = ly.col || fg; ctx.beginPath();
          const off = ly.k * 0.25 * D2R;
          for (const Lt of wd.L) for (const C of Lt.c) {
            for (let p = 0; p < C.length; p += 2) {
              const th = ac * D2R + (wd.W / 2 - Lt.x - C[p]) * k + off, r = rT + C[p + 1] * cap;
              const X = cx + r * Math.cos(th), Y = cy - r * Math.sin(th);
              if (p) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
            }
            ctx.closePath();
          }
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // the sun: a white ring with RGB slivers; its core opens into the lens
      for (const ly of LAYERS) {
        ctx.fillStyle = ly.col || fg; const o = ly.k * Math.max(1, g * 0.006);
        ctx.beginPath(); ctx.arc(cx - o, cy + o, R, 0, Math.PI * 2); ctx.fill();
      }
      const Rc = core0 * g + (Ri - core0 * g) * u;                                     // the entry's dark core widening
      ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(cx, cy, Rc, 0, Math.PI * 2); ctx.fill();
      const show = c01((t - 0.6) / 0.6) * (leaveTo === -1 && lt >= 0 ? 1 - c01(lt / 0.35) : 1);
      if (show > 0) {
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Rc, 0, Math.PI * 2); ctx.clip();
        ctx.globalAlpha = show;
        const p = pf;
        const z = 1.04 + (reduce ? 0 : 0.025 * Math.sin(t * 0.25)) + (overLens ? 0.03 * outC((t - hovAt) / 0.8) : 0);
        const Rl = core0 * g + (g * 0.93 - core0 * g) * u;                              // the lens before it opens
        if (okImg(A)) cover(A, cx, cy, Rl, z, grow);
        if (p > 1e-3 && okImg(B)) {                                                      // the shutter of light, swept by the scroll
          const e = -Math.PI / 2 + p * Math.PI * 2;
          ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, Rc + 2, -Math.PI / 2, e); ctx.closePath(); ctx.clip();
          cover(B, cx, cy, Rl, z, grow); ctx.restore();
          for (const ly of LAYERS) {                                                     // its edge: a blade of light
            const ee = e + ly.k * 0.012;
            ctx.strokeStyle = ly.col || fg; ctx.lineWidth = ly.k ? 1.5 : Math.max(2, g * 0.012);
            ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Rc * Math.cos(ee), cy + Rc * Math.sin(ee)); ctx.stroke();
          }
        }
        if (grow > 0) { ctx.globalAlpha = grow * 0.55; ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); }   // settling into the work page's dark
        ctx.restore();
      }

      // a round arrow on the ring says the lens opens; it breathes, and fills while the pointer is on the lens
      const btn = Math.max(15, Math.min(21, g * 0.09)), ba = -50 * D2R, rb = R + btn + 10;
      const X = cx + rb * Math.cos(ba), Y = cy - rb * Math.sin(ba);
      const beat = reduce ? 1 : 0.5 + 0.5 * Math.cos((2 * Math.PI * t) / 2.8);
      const hv = overLens ? 1 : 0, ab = c01((t - 1.3) / 0.5) * fade * (1 - back) * (hv + (1 - hv) * (0.55 + 0.45 * beat));
      if (ab > 0.01) {
        ctx.globalAlpha = ab; ctx.lineWidth = 1.5; ctx.strokeStyle = fg;
        if (hv) { ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(X, Y, btn, 0, Math.PI * 2); ctx.fill(); }
        ctx.beginPath(); ctx.arc(X, Y, btn, 0, Math.PI * 2); ctx.stroke();
        const ux = Math.cos(ba), uy = -Math.sin(ba), px = -uy, py = ux, tip = btn * 0.44, leg = btn * 0.34;
        ctx.strokeStyle = hv ? bg : fg; ctx.lineWidth = Math.max(2.4, btn * 0.2); ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
        ctx.beginPath(); ctx.moveTo(X - ux * tip, Y - uy * tip); ctx.lineTo(X + ux * (tip - btn * 0.12), Y + uy * (tip - btn * 0.12)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(X + ux * (tip - leg) + px * leg, Y + uy * (tip - leg) + py * leg); ctx.lineTo(X + ux * tip, Y + uy * tip);
        ctx.lineTo(X + ux * (tip - leg) - px * leg, Y + uy * (tip - leg) - py * leg); ctx.stroke();
        ctx.globalAlpha = 1;
      }

      if (!sent && lt >= 0 && lt > (leaveTo >= 0 ? 0.72 : 0.85)) {
        sent = true;
        if (leaveTo >= 0) L.onOpen(P[leaveTo].id); else L.onBack();
      }
    };

    const busy = (t: number) => t < 2.5 || pos !== aim || lastWheel >= 0 || leaveAt >= 0 || overLens;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const t = now();
      if (t >= 0 && !busy(t) && t - lastDraw < 1 / IDLE_FPS - 0.004) return;
      lastDraw = t; draw();
    };
    const start = () => { if (seen && !raf) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const resize = () => {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      top = document.querySelector('nav.fixed')?.getBoundingClientRect().height ?? 0;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); else stop(); });
    io.observe(cv);
    if (reduce) imgs.forEach(im => im.addEventListener('load', draw)); else start();

    // turning: the scroll wheel, a drag on touch screens, the arrow keys (through live.step)
    const turnBy = (d: number) => { if (leaveAt >= 0) return; if (lastWheel < 0) from = Math.round(aim); aim = clampA(aim + d); lastWheel = Math.max(0, now()); if (reduce) { aim = Math.round(aim); lastWheel = -1; draw(); } };
    live.current.step = (d: number) => { if (leaveAt >= 0) return; aim = clampA(Math.round(aim) + d); if (reduce) draw(); };
    // the wheel turns the works from the first to the last; past either end, or once the page has moved, it scrolls the page
    const onWheel = (e: WheelEvent) => {
      const d = (e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY) + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0);
      if (cv.getBoundingClientRect().top < -1) return;
      if (((d > 0 && aim >= n - 1) || (d < 0 && aim <= 0)) && Math.abs(aim - pos) < 0.02) return;
      e.preventDefault();
      turnBy(Math.max(-140, Math.min(140, d)) / PX_PER_WORK);
    };
    let drag: { x: number; aim: number } | null = null;                       // touch: a sideways swipe turns, up and down scrolls the page
    const onDown = (e: PointerEvent) => { if (e.pointerType === 'touch') { drag = { x: e.clientX, aim }; from = Math.round(aim); } };
    const onTouchMove = (e: PointerEvent) => {
      if (!drag || leaveAt >= 0) return;
      aim = clampA(drag.aim + (drag.x - e.clientX) / (PX_PER_WORK * 0.6)); lastWheel = Math.max(0, now());
    };
    const onUp = () => { drag = null; };
    cv.addEventListener('pointercancel', onUp);
    const inLens = (e: MouseEvent) => {
      const b = cv.getBoundingClientRect(), t = now(); if (t < 0) return false;
      const { cx, cy, g } = geo(t); return Math.hypot(e.clientX - b.left - cx, e.clientY - b.top - cy) < g + 30;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') { onTouchMove(e); return; }
      const o = inLens(e); if (o !== overLens) { overLens = o; hovAt = now(); cv.style.cursor = o ? 'pointer' : ''; if (reduce) draw(); }
    };
    const open = () => {
      if (leaveAt >= 0) return; const t = now(); if (t < 0) return;
      const fi = mod(Math.round(aim), n);
      if (reduce) { live.current.onOpen(live.current.projects[fi].id); return; }
      aim = pos = Math.round(aim); leaveTo = fi; leaveAt = t;
    };
    live.current.open = open;
    live.current.back = () => {
      if (leaveAt >= 0) return; const t = now();
      if (reduce || t < 0) { live.current.onBack(); return; }
      leaveTo = -1; leaveAt = t;
    };
    const onClick = (e: MouseEvent) => { if (inLens(e) && !drag) open(); };
    const onLeave = () => { if (overLens) { overLens = false; cv.style.cursor = ''; } };
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerup', onUp); cv.addEventListener('click', onClick);
    return () => {
      stop(); ro.disconnect(); io.disconnect();
      cv.removeEventListener('wheel', onWheel); cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerleave', onLeave); cv.removeEventListener('pointercancel', onUp); window.removeEventListener('pointerup', onUp); cv.removeEventListener('click', onClick);
    };
  }, [n]);

  const p = projects[focus];
  const EN = language === Language.EN;
  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); live.current.step(d); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); live.current.open(); }
  };
  if (!p) return null;
  return (
    <div className="absolute inset-0">
      <canvas ref={canRef} className="absolute inset-0 w-full h-full" style={{ touchAction: 'pan-y' }}
        tabIndex={0} role="group" aria-roledescription={EN ? 'lens' : 'mercek'} aria-label={`${label}: ${p.title}`} onKeyDown={keys} />
      {/* the work in focus, for screen readers and as a quiet caption */}
      <div className="absolute left-6 md:left-12 bottom-8 md:bottom-10 font-mono text-[11px] uppercase tracking-widest text-madde-gray pointer-events-none" aria-live="polite">
        <span className="text-madde-black dark:text-madde-white">{String(focus + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
        <span className="hidden md:inline"> · {p.year} · {p.client}</span>
      </div>
      <div className="absolute right-6 md:right-12 bottom-8 md:bottom-10 flex flex-col items-end gap-2 font-mono text-[11px] uppercase tracking-widest">
        <button type="button" onClick={() => live.current.back()} className="text-madde-gray hover:text-madde-black dark:hover:text-madde-white transition-colors">
          {EN ? '← All parts' : '← Tüm bölümler'}
        </button>
        <span className="hidden md:inline text-madde-gray">{EN ? 'Scroll to turn · click the lens to open' : 'Çevirmek için kaydır · açmak için merceğe tıkla'}</span>
      </div>
      <nav className="sr-only" aria-label={label}>
        {projects.map(q => <a key={q.id} href={`/works/${q.id}`} onClick={e => { e.preventDefault(); live.current.onOpen(q.id); }}>{q.title}</a>)}
      </nav>
    </div>
  );
};
