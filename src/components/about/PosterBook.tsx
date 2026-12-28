'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PopArt, PopFilm } from '../pop/Art';
import { pc, type PopColor } from '../pop/Shapes';
import { StampFrame } from '../pop/StampFrame';
import { cn } from '@/lib/cn';
import { SheetEdge, type SheetCut } from './SheetEdge';

export type PosterStep = {
  title: string;
  line: ReactNode;
  note: string;
  /** Extra speech for one poster (Aloom explaining the press). */
  aside?: string;
  kicker: string;
};

type Sheet = {
  film: string;
  /** Native film size, so the frame never letterboxes. */
  w: number;
  h: number;
  bg: PopColor;
  ink: PopColor;
  num: PopColor;
  /** The one flat shape behind the film. */
  back: 'disc' | 'band' | 'stamp';
  shape: PopColor;
  note: PopColor;
  noteInk: PopColor;
  cut: SheetCut;
  /** Text on the start side, film on the end side, or the other way round. */
  flip: boolean;
};

const SHEETS: Sheet[] = [
  { film: 'about/coil', w: 1000, h: 564, bg: 'yellow', ink: 'ink', num: 'red', back: 'disc', shape: 'orange', note: 'blue', noteInk: 'white', cut: 'zigzag', flip: false },
  { film: 'about/feed', w: 1060, h: 596, bg: 'red', ink: 'white', num: 'yellow', back: 'band', shape: 'yellow', note: 'white', noteInk: 'ink', cut: 'scallop', flip: true },
  { film: 'about/press', w: 1060, h: 596, bg: 'blue', ink: 'white', num: 'yellow', back: 'stamp', shape: 'yellow', note: 'red', noteInk: 'white', cut: 'wave', flip: false },
  { film: 'about/rim', w: 1060, h: 596, bg: 'mint', ink: 'ink', num: 'blue', back: 'disc', shape: 'sky', note: 'red', noteInk: 'white', cut: 'zigzag', flip: true },
  { film: 'about/check', w: 1000, h: 562, bg: 'pink', ink: 'ink', num: 'red', back: 'stamp', shape: 'white', note: 'yellow', noteInk: 'ink', cut: 'scallop', flip: false },
  { film: 'about/ship', w: 1060, h: 596, bg: 'orange', ink: 'ink', num: 'yellow', back: 'band', shape: 'sky', note: 'ink', noteInk: 'yellow', cut: 'wave', flip: true },
];

const SURFACE: Partial<Record<PopColor, string>> = { blue: 'on-blue', red: 'on-red', yellow: 'on-yellow' };

/**
 * Coil to container as a stack of screen prints. Every poster is position:sticky and slides over
 * the one before it; JS only adds a small swing on the way in and decides which films are mounted
 * (the open poster and its neighbours; only the open one plays).
 * No JS: the sticky stack still works. Reduced motion, short viewports, or text too big for a
 * poster: a plain list (about.css).
 */
export function PosterBook({ cover, steps }: { cover: ReactNode; steps: PosterStep[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sheets = [...el.querySelectorAll<HTMLElement>('.pb-sheet')];
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let on = false;

    /* A poster that cannot hold its text (zoomed type, odd windows) would hide it: become a list. */
    const fit = () => {
      delete el.dataset.flat;
      const tight = sheets.some((s) => {
        const stage = s.querySelector<HTMLElement>('.pb-stage')!;
        const text = s.querySelector<HTMLElement>('.pb-text')!;
        const art = s.querySelector<HTMLElement>('.pb-art')!;
        const sr = stage.getBoundingClientRect();
        const tr = text.getBoundingClientRect();
        return tr.bottom > sr.bottom - 2 || tr.top < sr.top - 2 || art.offsetHeight < 150;
      });
      if (tight) el.dataset.flat = '';
    };

    const tick = () => {
      raf = 0;
      const vh = window.innerHeight;
      let cur = -1;
      const ins = sheets.map((s) =>
        Math.min(1, Math.max(0, 1 - s.parentElement!.getBoundingClientRect().top / vh)),
      );
      const still = calm.matches || el.dataset.flat !== undefined;
      ins.forEach((v, i) => {
        if (v > 0.5) cur = i;
        const s = sheets[i];
        if (still) {
          s.style.removeProperty('--in');
          s.style.removeProperty('--out');
          return;
        }
        s.style.setProperty('--in', v.toFixed(3));
        s.style.setProperty('--out', (ins[i + 1] ?? 0).toFixed(3));
      });
      setActive(cur);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting === on) return;
        on = e.isIntersecting;
        if (on) window.addEventListener('scroll', ask, { passive: true });
        else window.removeEventListener('scroll', ask);
        ask();
      },
      { rootMargin: '50% 0px' },
    );
    io.observe(el);
    const refit = () => {
      fit();
      ask();
    };
    let w = window.innerWidth;
    let h = window.innerHeight;
    const onResize = () => {
      /* ignore the mobile URL bar */
      if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 120) return;
      w = window.innerWidth;
      h = window.innerHeight;
      refit();
    };
    window.addEventListener('resize', onResize);
    document.fonts.ready.then(refit);
    return () => {
      io.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', ask);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={root} className="pb" data-reveal-skip>
      <div className="pb-cover">{cover}</div>
      <ol className="pb-list" role="list">
        {steps.map((s, i) => {
          const c = SHEETS[i];
          const live = Math.abs(i - active) <= 1;
          return (
            <li key={s.title} className="pb-item" aria-current={i === active ? 'step' : undefined}>
              <article
                className={cn('pb-sheet', c.flip && 'pb-flip', SURFACE[c.bg] ?? 'on-light')}
                data-step={i + 1}
                style={
                  {
                    '--swing': `${i % 2 ? 2.4 : -2.4}deg`,
                    '--bg': pc(c.bg),
                    '--num': pc(c.num),
                    '--shape': pc(c.shape),
                    '--film-r': `${c.w} / ${c.h}`,
                    color: pc(c.ink),
                  } as CSSProperties
                }
              >
                <span className="pb-paper" aria-hidden>
                  <SheetEdge cut={c.cut} fill={c.bg} />
                </span>
                <div className="pb-stage">
                  <div className="pb-art">
                    <div className="pb-canvas">
                      <Backdrop kind={c.back} fill={c.shape} />
                      {live ? (
                        <PopFilm name={c.film} playing={i === active} ratio={c.w / c.h} className="pb-film" />
                      ) : (
                        <PopArt
                          name={c.film}
                          ratio={c.w / c.h}
                          className="pb-film"
                          sizes="(min-width:1024px) 760px, 100vw"
                        />
                      )}
                      {s.note && (
                        <p className="pb-note" style={{ color: pc(c.noteInk), background: pc(c.note) }}>
                          {s.note}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="pb-text">
                    <p className="pb-kicker">{s.kicker}</p>
                    <div className="pb-head">
                      <span className="pb-num" aria-hidden dir="ltr">
                        {i + 1}
                      </span>
                      <h3 className="pb-title">{s.title}</h3>
                    </div>
                    <p className="pb-line">{s.line}</p>
                    {s.aside && <p className="pb-aside">{s.aside}</p>}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** One flat, classic shape behind the film: a disc, a ruled band, or a soft postage stamp. */
function Backdrop({ kind, fill }: { kind: Sheet['back']; fill: PopColor }) {
  if (kind === 'stamp') return <StampFrame fill={fill} className="pb-back pb-back-stamp" wave={56} amp={9} />;
  return <span className={`pb-back pb-back-${kind}`} style={{ background: pc(fill) }} aria-hidden />;
}
