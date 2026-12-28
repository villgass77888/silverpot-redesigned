'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PopArt, PopFilm } from '../pop/Art';

/**
 * The recycling loop around the "Use once" poster (sketch (4)): on the right, used foil and dented
 * trays fall, bounce and pile up, then Aloom walks in from off screen, scoops the lot into his sack
 * and walks out; on the left, Aloom comes up from below with a fresh stack while the trash leaves.
 *
 * One clock drives everything. It only ticks while the stage is on screen. No JS or reduced
 * motion: the CSS still (a small pile, Aloom with his sack, Aloom with the new stack).
 */

const SCRAPS = [1, 2, 3, 4, 5, 6, 2, 5] as const;
const SCALE = [1, 0.92, 1.1, 0.86, 1.04, 0.9, 0.8, 0.95];

// Timeline (seconds)
const GAP = 0.42; // between drops
const IN = 5; // collector walks in
const SCOOP = 7;
const SUCK = 7.35; // first scrap flies into the sack
const OUT = 9.9; // and off he goes
const END = 12.2;
const STACK_DOWN = 6.6;
const STACK_UP = 10.1;

type Phase = 'fall' | 'in' | 'scoop' | 'out';
type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number; r: number; on: boolean };

const backOut = (p: number) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Hold a value on twos (12 steps a second). */
const twos = (t: number) => Math.floor(t * 12) / 12;

export function RecycleStage() {
  const root = useRef<HTMLDivElement>(null);
  const pit = useRef<HTMLDivElement>(null);
  const collector = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [phase, setPhase] = useState<Phase>('fall');

  useEffect(() => {
    const el = root.current;
    const box = pit.current;
    const who = collector.current;
    const up = stack.current;
    if (!el || !box || !who || !up) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nodes = [...box.querySelectorAll<HTMLElement>('.rc-scrap')];

    let W = 0;
    let H = 0;
    let size = 0;
    let bodies: Body[] = [];
    const measure = () => {
      W = box.clientWidth;
      H = box.clientHeight;
      size = nodes[0]!.offsetWidth;
      bodies.forEach((b, i) => {
        b.r = size * 0.4 * SCALE[i]!;
        b.x = Math.min(Math.max(b.x, b.r), W - b.r);
      });
    };
    const deal = () => {
      bodies = nodes.map((_, i) => ({
        x: W * (0.42 + Math.random() * 0.44),
        y: -size,
        vx: (Math.random() - 0.5) * 120,
        vy: 60,
        a: Math.random() * 360,
        va: (Math.random() - 0.5) * 420,
        r: size * 0.4 * SCALE[i]!,
        on: false,
      }));
    };
    measure();
    deal();
    const ro = new ResizeObserver(measure);
    ro.observe(box);

    const DT = 1 / 120;
    const step = () => {
      const g = Math.max(1100, H * 2.1);
      for (const b of bodies) {
        if (!b.on) continue;
        b.vy += g * DT;
        b.x += b.vx * DT;
        b.y += b.vy * DT;
        b.a += b.va * DT;
        // The upper half is a narrow chute, so nothing ever crosses the headline.
        const wall = b.y < H * 0.55 ? W * 0.24 : 0;
        if (b.x < wall + b.r) {
          b.x = wall + b.r;
          b.vx = Math.abs(b.vx) * 0.5;
        } else if (b.x > W - b.r) {
          b.x = W - b.r;
          b.vx = -Math.abs(b.vx) * 0.5;
        }
        if (b.y > H - b.r) {
          b.y = H - b.r;
          if (Math.abs(b.vy) > 130) {
            b.vy *= -0.42;
            b.va = b.va * 0.5 + b.vx * 1.1 + (Math.random() - 0.5) * 120;
            b.vx += (Math.random() - 0.5) * 160;
          } else {
            b.vy = 0;
            b.vx *= 0.9;
            b.va *= 0.86;
          }
        }
      }
      for (let i = 0; i < bodies.length; i++) {
        const p = bodies[i]!;
        if (!p.on) continue;
        for (let j = i + 1; j < bodies.length; j++) {
          const q = bodies[j]!;
          if (!q.on) continue;
          const dx = q.x - p.x;
          const dy = q.y - p.y;
          const min = (p.r + q.r) * 0.86;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= min) continue;
          const nx = dx / d;
          const ny = dy / d;
          const push = (min - d) / 2;
          p.x -= nx * push;
          p.y -= ny * push;
          q.x += nx * push;
          q.y += ny * push;
          const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (rel < 0) {
            const k = (rel * 1.25) / 2;
            p.vx += nx * k;
            p.vy += ny * k;
            q.vx -= nx * k;
            q.vy -= ny * k;
            p.va = p.va * 0.82 - k * 0.5;
            q.va = q.va * 0.82 + k * 0.5;
          }
        }
      }
    };

    let t = 0;
    let first = true;
    let acc = 0;
    let last = 0;
    let raf = 0;
    let frame = 0;
    let now: Phase | null = null;

    const render = () => {
      // Scraps: physics until the sack opens, then each hops in on its own arc.
      nodes.forEach((n, i) => {
        const b = bodies[i]!;
        const p = clamp((t - SUCK - i * 0.22) / 0.46);
        let { x, y } = b;
        let s = SCALE[i]!;
        if (p > 0) {
          const tx = who.offsetLeft + who.offsetWidth * 0.74;
          const ty = H - who.offsetHeight * 0.5;
          x += (tx - x) * p;
          y += (ty - y) * p - Math.sin(p * Math.PI) * size * 0.9;
          s *= 1 - p * 0.75;
        }
        n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${(b.a + p * 260).toFixed(1)}deg) scale(${s.toFixed(3)})`;
        n.style.visibility = b.on && p < 1 ? 'visible' : 'hidden';
      });

      // Collector: off the right edge, in, scoop, back out.
      const away = who.offsetWidth * 1.25;
      const q = twos(t);
      let dx = away;
      if (t >= IN && t < SCOOP) dx = away * (1 - clamp((q - IN) / (SCOOP - IN)));
      else if (t >= SCOOP && t < OUT) dx = 0;
      else if (t >= OUT) dx = away * clamp((q - OUT) / (END - 0.4 - OUT));
      who.style.transform = `translateX(${dx.toFixed(1)}px)`;

      // Fresh stock: springs up as the trash leaves, ducks before the next scoop.
      const h = up.offsetHeight * 1.08;
      const opening = first && t < STACK_DOWN;
      let lift = 0;
      if (opening) lift = 1 - backOut(clamp((t - 0.3) / 0.75));
      else if (t >= STACK_DOWN && t < STACK_UP) lift = clamp((t - STACK_DOWN) / 0.4) ** 2;
      else if (t >= STACK_UP) lift = 1 - backOut(clamp((t - STACK_UP) / 0.75));
      const wob = lift < 0.5 ? Math.sin(q * 5.2) * 2.2 : 0;
      up.style.transform = `translateY(${(lift * h).toFixed(1)}px) rotate(${wob.toFixed(2)}deg)`;
    };

    const tick = (ms: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0);
      last = ms;
      t += dt;
      if (t >= END) {
        t = 0;
        acc = 0;
        first = false;
        deal();
      }
      bodies.forEach((b, i) => {
        if (!b.on && t >= 0.2 + i * GAP) b.on = true;
      });
      if (t < SUCK) {
        acc += dt;
        while (acc >= DT) {
          step();
          acc -= DT;
        }
      }
      const want: Phase = t < IN ? 'fall' : t < SCOOP ? 'in' : t < OUT ? 'scoop' : 'out';
      if (want !== now) {
        now = want;
        setPhase(want);
        setLive(true);
      }
      // Drawn at half rate: hand-animated, not buttery.
      if (frame++ % 2 === 0) render();
    };

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e?.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      for (const n of [...nodes, who, up]) n.removeAttribute('style');
    };
  }, []);

  return (
    <div ref={root} className="rc-stage" data-live={live || undefined} data-phase={phase} dir="ltr" aria-hidden>
      <div className="rc-left">
        <div ref={stack} className="rc-stack">
          <PopFilm name="aloom/stack" ratio={1} />
        </div>
      </div>
      <div ref={pit} className="rc-right">
        {SCRAPS.map((n, i) => (
          <div key={i} className="rc-scrap" style={{ '--i': i } as CSSProperties}>
            <PopArt name={`scrap/${n}`} ratio={1.2} sizes="130px" />
          </div>
        ))}
        <div ref={collector} className="rc-collector">
          <div className="rc-walk">
            <PopFilm name="aloom/collect" ratio={1} playing={live && (phase === 'in' || phase === 'out')} />
          </div>
          <div className="rc-scoop">
            <PopFilm name="aloom/scoop" ratio={1} playing={live && phase === 'scoop'} />
          </div>
        </div>
      </div>
    </div>
  );
}
