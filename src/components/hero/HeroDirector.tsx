'use client';

import { useEffect, useRef } from 'react';
import { BEATS, INTRO, LANDED, STEPS, T, buildScore, type Frame, type Rect } from './score';

/** Same test as the CSS that turns the static label into the story (pop/hero.css). */
const LIVE = '(scripting: enabled) and (prefers-reduced-motion: no-preference)';
/** How long the opening plays by itself, ms (it hurries when the visitor is already scrolling). */
const OPENING = 3400;

type Key = { x: number; y: number; r: number; sx: number; sy: number; o: number };

/**
 * Turns one actor's frames into a paused native animation (translate/rotate/scale/opacity only,
 * so the compositor does the work). Missing properties carry over from the previous frame.
 */
function film(el: HTMLElement, frames: Frame[]) {
  let cur: Key = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 };
  const usesO = frames.some((f) => f.o !== undefined);
  const keys: Keyframe[] = frames.map((f) => {
    cur = {
      x: f.x ?? cur.x,
      y: f.y ?? cur.y,
      r: f.r ?? cur.r,
      sx: f.sx ?? f.s ?? cur.sx,
      sy: f.sy ?? f.s ?? cur.sy,
      o: f.o ?? cur.o,
    };
    return {
      offset: Math.min(1, Math.max(0, f.t / T)),
      translate: `${+cur.x.toFixed(2)}px ${+cur.y.toFixed(2)}px`,
      rotate: `${+cur.r.toFixed(2)}deg`,
      scale: `${+cur.sx.toFixed(4)} ${+cur.sy.toFixed(4)}`,
      ...(usesO ? { opacity: cur.o } : null),
      easing: f.e ?? 'linear',
    };
  });
  const a = el.animate(keys, { duration: T, fill: 'both' });
  a.pause();
  return a;
}

/** Layout box relative to `root`, ignoring transforms. */
function place(el: HTMLElement, root: HTMLElement): Rect {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * Plays the opening by time, then scrubs the rest of the story with the scroll position: one passive listener, one rAF that eases towards
 * the target and stops when it gets there, nothing at all while the hero is off screen.
 * Dev only: `?hero=0..1` freezes the story at that progress.
 */
export function HeroDirector() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = ref.current?.closest<HTMLElement>('.hero-story');
    const stage = section?.querySelector<HTMLElement>('.hs-stage');
    const safe = section?.querySelector<HTMLElement>('[data-safe]');
    if (!section || !stage || !safe) return;
    const root = document.documentElement;
    const mq = window.matchMedia(LIVE);

    let stop: (() => void) | null = null;

    const start = () => {
      const q = <E extends HTMLElement = HTMLElement>(s: string) => section.querySelector<E>(s);
      const qa = (s: string) => [...section.querySelectorAll<HTMLElement>(s)];
      const spots = { land: q('[data-spot="land"]'), story: q('[data-spot="story"]'), zone: q('[data-spot="zone"]') };
      if (!spots.land || !spots.story || !spots.zone) return null;
      const trays = qa('[data-tray]');
      const foods = qa('[data-food]');
      const layers = qa('[data-layer]');
      const burger = layers[0]?.parentElement;
      const flower = q('[data-h="flower"]');
      const burst = q('[data-h="burst"]');
      const steps = qa('[data-step]');

      let films: Animation[] = [];
      let cur = -1;
      let target = 0;
      /* The opening's own clock, 0…INTRO; it waits for the burger's art */
      let clock = 0;
      let go = false;
      let raf = 0;
      let seen = true;
      let beat = -1;
      let step = -2;

      const dev = process.env.NODE_ENV !== 'production';
      let fixed: number | null = null;
      if (dev) {
        const v = new URLSearchParams(window.location.search).get('hero');
        if (v !== null && v !== '') fixed = Math.min(1, Math.max(0, Number(v) || 0));
      }

      const range = () => Math.max(1, section.offsetHeight - stage.offsetHeight);
      const top = () => section.getBoundingClientRect().top + window.scrollY;

      const build = () => {
        films.forEach((f) => f.cancel());
        films = [];
        const dir = root.dir === 'rtl' ? -1 : 1;
        const none = { x: 0, y: 0, w: 1, h: 1 };
        /* SVGs have no offset box: with the films off, their rect is the layout */
        const o = safe.getBoundingClientRect();
        const z = o.width / safe.offsetWidth || 1;
        const flat = (el: Element): Rect => {
          const b = el.getBoundingClientRect();
          return { x: (b.left - o.left) / z, y: (b.top - o.top) / z, w: b.width / z, h: b.height / z };
        };
        const A = buildScore({
          W: safe.offsetWidth,
          H: safe.offsetHeight,
          dir,
          land: place(spots.land!, safe),
          story: place(spots.story!, safe),
          zone: place(spots.zone!, safe),
          flower: flower ? flat(flower) : none,
          burst: burst ? flat(burst) : none,
          foods: foods.map((f) => place(f, safe)),
          layers: burger ? layers.map((l) => place(l, burger)) : [],
        });
        const cast: [HTMLElement, Frame[] | undefined][] = [
          ...qa('[data-h]').map((el) => [el, A[el.dataset.h!]] as [HTMLElement, Frame[] | undefined]),
          ...trays.map((el) => [el, A.tray] as [HTMLElement, Frame[] | undefined]),
          ...foods.map((el, i) => [el, A[`food${i}`]] as [HTMLElement, Frame[] | undefined]),
          ...layers.map((el, i) => [el, A[`layer${i}`]] as [HTMLElement, Frame[] | undefined]),
        ];
        for (const [el, frames] of cast) if (frames) films.push(film(el, frames));
        /* Words behind a mask rise into place at their own moment (and drop out again) */
        for (const el of qa('[data-in]')) {
          const at = Number(el.dataset.in);
          const out = el.dataset.out ? Number(el.dataset.out) : null;
          const h = el.offsetHeight * 1.2;
          films.push(
            film(el, [
              { t: 0, y: h },
              { t: at, y: h, e: 'cubic-bezier(.16,1,.3,1)' },
              { t: at + 5, y: 0 },
              ...(out === null ? [] : [{ t: out, y: 0, e: 'cubic-bezier(.7,0,.84,0)' }, { t: out + 3, y: h }]),
              { t: T },
            ]),
          );
        }
        /* Blocks that rise a little into place */
        for (const el of qa('[data-up]')) {
          const at = Number(el.dataset.up);
          const rise = Number(el.dataset.rise ?? 26);
          films.push(
            film(el, [
              { t: 0, y: rise, o: 0 },
              { t: at, y: rise, o: 0, e: 'cubic-bezier(.16,1,.3,1)' },
              { t: at + 6, y: 0, o: 1 },
              { t: T },
            ]),
          );
        }
        draw(cur < 0 ? target : cur);
      };

      const draw = (p: number) => {
        const t = clock + p * (T - INTRO);
        for (const f of films) f.currentTime = Math.min(T - 0.0001, t);
        const b = BEATS.filter((x) => t >= x).length;
        if (b !== beat) {
          beat = b;
          section.dataset.beat = String(b);
          if (seen) root.dataset.heroBeat = String(b);
        }
        const s = Math.max(0, STEPS.filter((x) => t >= x).length - 1);
        if (s !== step) {
          step = s;
          steps.forEach((el, i) => el.toggleAttribute('data-on', i === s));
        }
        steps.forEach((el, i) => el.toggleAttribute('data-done', t >= LANDED[i]));
      };

      /*
       * Light damped follow: the story tracks the scroll position directly and only smooths the
       * steps between wheel ticks (about 70ms to close a gap). No speed cap: when the visitor stops
       * scrolling, the story stops with them. The pacing comes from the long scroll distance instead.
       */
      let last = 0;
      const tick = (now: number) => {
        raf = 0;
        /* A frame's own time can be earlier than the kick that asked for it: never step backwards */
        const dt = Math.min(64, Math.max(4, now - last));
        last = now;
        const d = target - cur;
        if (Math.abs(d) < 0.0002) cur = target;
        else cur += d * (1 - Math.exp(-dt / 70));
        if (go && clock < INTRO) clock = Math.min(INTRO, clock + (dt * INTRO * (target > 0.004 ? 3 : 1)) / OPENING);
        draw(cur);
        if (dev) section.dataset.p = cur.toFixed(4);
        if ((cur !== target || (go && clock < INTRO)) && seen) raf = requestAnimationFrame(tick);
      };
      const kick = () => {
        if (raf) return;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      };
      const read = () => {
        target = fixed ?? Math.min(1, Math.max(0, -section.getBoundingClientRect().top / range()));
      };
      const onScroll = () => {
        read();
        if (seen) kick();
      };

      /* SCROLL ticket: plays the story by scrolling; any input from the visitor takes over */
      let auto = 0;
      const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
      const halt = () => {
        if (auto) cancelAnimationFrame(auto);
        auto = 0;
        for (const ev of inputs) window.removeEventListener(ev, halt);
      };
      const play = () => {
        halt();
        const from = window.scrollY;
        const to = top() + range();
        if (to - from < 4) return;
        const dur = Math.max(1200, 15000 * ((to - from) / range()));
        const t0 = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - t0) / dur);
          const e = k < 0.06 ? (k * k) / 0.12 : k > 0.94 ? 1 - ((1 - k) * (1 - k)) / 0.12 : k;
          window.scrollTo({ top: from + (to - from) * (k === 1 ? 1 : e), behavior: 'instant' });
          auto = k < 1 ? requestAnimationFrame(step) : 0;
        };
        auto = requestAnimationFrame(step);
        setTimeout(() => {
          for (const ev of inputs) window.addEventListener(ev, halt, { passive: true });
        }, 60);
      };
      const btn = q('[data-hero-play]');
      btn?.addEventListener('click', play);

      /* Keyboard: a poster link focused before the poster is there goes to it, an opening ticket to the top */
      const label = q('.hs-safe');
      const onFocus = (e: FocusEvent) => {
        if (!(e.target as HTMLElement).matches(':focus-visible')) return;
        const opening = !!(e.target as HTMLElement).closest('.hs-cue');
        if (opening ? target < 0.02 : target > 0.95) return;
        window.scrollTo({ top: opening ? top() : top() + range(), behavior: 'instant' });
        clock = INTRO;
        read();
        cur = target;
        draw(cur);
      };
      label?.addEventListener('focusin', onFocus);

      const io = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        section.toggleAttribute('data-off', !seen);
        if (seen) {
          root.dataset.heroBeat = String(Math.max(0, beat));
          read();
          kick();
        } else {
          /* Gone off screen: settle on the end it left by, so coming back shows a finished frame */
          read();
          cur = target;
          clock = INTRO;
          draw(cur);
          delete root.dataset.heroBeat;
        }
      });
      io.observe(section);

      let resize = 0;
      let size = '';
      const ro = new ResizeObserver(() => {
        const s = `${safe.offsetWidth}x${safe.offsetHeight}`;
        if (s === size) return;
        size = s;
        cancelAnimationFrame(resize);
        resize = requestAnimationFrame(() => {
          read();
          build();
        });
      });

      /* Dev only: freeze the story at a progress, for screenshots and timing checks */
      if (dev) {
        (window as unknown as { __heroSeek?: (p: number | null) => void }).__heroSeek = (p) => {
          fixed = p;
          clock = INTRO;
          read();
          cur = target;
          draw(cur);
        };
      }

      read();
      cur = target;
      /* Arriving part-way down (back button, reload): no opening */
      if (target > 0.004 || fixed !== null) clock = INTRO;
      size = `${safe.offsetWidth}x${safe.offsetHeight}`;
      build();
      section.dataset.ready = '';
      ro.observe(safe);
      let alive = true;
      document.fonts?.ready.then(() => alive && build());
      /* Art arrives after hydration on a cold load: re-measure once it has its size */
      const imgs = [...section.querySelectorAll('img')].filter((i) => !i.complete);
      const onImg = () => alive && build();
      imgs.forEach((i) => i.addEventListener('load', onImg, { once: true }));
      window.addEventListener('scroll', onScroll, { passive: true });

      /* The opening starts once the burger can be drawn, or after a moment without it */
      const begin = () => {
        if (!alive || go) return;
        go = true;
        kick();
      };
      const art = layers.map((l) => l.querySelector('img')).filter((i): i is HTMLImageElement => !!i);
      const late = setTimeout(begin, 1500);
      Promise.allSettled(art.map((i) => i.decode())).then(begin);

      return () => {
        alive = false;
        clearTimeout(late);
        halt();
        io.disconnect();
        ro.disconnect();
        cancelAnimationFrame(resize);
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener('scroll', onScroll);
        imgs.forEach((i) => i.removeEventListener('load', onImg));
        btn?.removeEventListener('click', play);
        label?.removeEventListener('focusin', onFocus);
        films.forEach((f) => f.cancel());
        steps.forEach((el) => {
          el.removeAttribute('data-on');
          el.removeAttribute('data-done');
        });
        if (dev) delete (window as unknown as { __heroSeek?: unknown }).__heroSeek;
        delete root.dataset.heroBeat;
        delete section.dataset.beat;
        delete section.dataset.ready;
        delete section.dataset.p;
        section.removeAttribute('data-off');
      };
    };

    const sync = () => {
      stop?.();
      stop = mq.matches ? start() : null;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      stop?.();
    };
  }, []);

  return <span ref={ref} hidden />;
}
