'use client';

import { useEffect, useRef } from 'react';
import { Link } from '@/i18n/navigation';

export type ConveyorItem = { label: string; href: string; thumb?: string | null };

/** A tiny foil tray, drawn like a label mark. */
function TrayMark() {
  return (
    <svg viewBox="0 0 26 14" aria-hidden focusable="false" className="belt-icon">
      <path
        d="M1.5 2.5h23M3.5 2.5l2.2 9.5h14.6l2.2-9.5M9 5.5l.6 4M13 5.5v4M17 5.5l-.6 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Conveyor: a calm ruled strip of product types under the hero, each a link, with a tiny tray mark
 * between them. Rolls slowly on its own and a little with the scroll; stops on hover and keyboard
 * focus and while off screen. The first set is real navigation, the copies are hidden.
 * Reduced motion (CSS): one static, wrapped set.
 */
export function Conveyor({ items }: { items: ConveyorItem[] }) {
  const track = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = track.current;
    const set = firstSet.current;
    if (!el || !set) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dir = document.documentElement.dir === 'rtl' ? 1 : -1;
    let offset = 0;
    let lastY = window.scrollY;
    let raf = 0;
    let visible = false;
    let held = false;
    let last = 0;
    const frame = (now: number) => {
      raf = 0;
      if (!visible || mq.matches) return;
      const dt = Math.min(50, now - last || 16);
      last = now;
      const y = window.scrollY;
      if (!held) offset += dt * 0.03 + Math.max(0, y - lastY) * 0.15;
      lastY = y;
      const w = set.offsetWidth;
      if (w) {
        offset = ((offset % w) + w) % w;
        el.style.transform = `translate3d(${dir * offset}px,0,0)`;
      }
      raf = requestAnimationFrame(frame);
    };
    const over = () => {
      held = true;
    };
    const out = () => {
      held = false;
    };
    const onFocus = (e: FocusEvent) => {
      if (!(e.target as HTMLElement).matches(':focus-visible')) return;
      held = true;
      offset = 0; // the first set starts at the edge, so a focused link is always reachable
      el.style.transform = '';
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      lastY = window.scrollY;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    el.addEventListener('pointerenter', over);
    el.addEventListener('pointerleave', out);
    el.addEventListener('focusin', onFocus);
    el.addEventListener('focusout', out);
    return () => {
      io.disconnect();
      el.removeEventListener('pointerenter', over);
      el.removeEventListener('pointerleave', out);
      el.removeEventListener('focusin', onFocus);
      el.removeEventListener('focusout', out);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const set = (copy: number) => (
    <ul
      key={copy}
      ref={copy === 0 ? firstSet : undefined}
      aria-hidden={copy > 0 || undefined}
      className={copy > 0 ? 'belt-set belt-copy' : 'belt-set'}
    >
      {items.map((it) => (
        <li key={it.label} className="belt-item">
          <Link href={it.href} tabIndex={copy > 0 ? -1 : undefined} className="belt-link">
            <TrayMark />
            <span className="belt-name" dir="auto">
              {it.label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="belt">
      <div className="belt-rules">
        <div className="belt-window">
          <div ref={track} className="belt-track">
            {[0, 1, 2].map(set)}
          </div>
        </div>
      </div>
    </div>
  );
}
