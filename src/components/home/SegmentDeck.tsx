'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconCaretLeft, IconCaretRight } from '../icons';

/**
 * Horizontal snap rail of stamps. Native scroll (swipe, trackpad, keyboard) plus mouse drag and
 * two round buttons. No entrance gimmicks: without JS every stamp is simply there.
 */
export function SegmentDeck({
  label,
  prev,
  next,
  hint,
  aside,
  children,
}: {
  label: string;
  prev: string;
  next: string;
  hint: string;
  /** Rendered at the start of the control row (a call to action). */
  aside?: ReactNode;
  children: ReactNode;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState<'start' | 'mid' | 'end' | 'none'>('start');

  useEffect(() => {
    const ul = track.current;
    if (!ul) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const measure = () => {
      const x = Math.abs(ul.scrollLeft);
      const max = ul.scrollWidth - ul.clientWidth;
      setAt(max < 4 ? 'none' : x < 24 ? 'start' : x > max - 24 ? 'end' : 'mid');
    };
    measure();
    ul.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(ul);

    // Mouse drag (touch scrolls natively). Snap is off while dragging, back on after release.
    let start: { x: number; left: number; moved: boolean } | null = null;
    let timer = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      start = { x: e.clientX, left: ul.scrollLeft, moved: false };
    };
    const move = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (!start.moved && Math.abs(dx) > 5) {
        start.moved = true;
        window.clearTimeout(timer);
        ul.dataset.dragging = '';
      }
      if (start.moved) ul.scrollLeft = start.left - dx;
    };
    const up = () => {
      if (!start) return;
      const { moved, left } = start;
      const thrown = (ul.scrollLeft - left) * 0.4;
      start = null;
      if (!moved) return;
      const box = ul.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(ul).paddingInlineStart) || 0;
      const rtl = getComputedStyle(ul).direction === 'rtl';
      const edge = rtl ? box.right - pad : box.left + pad;
      let off = 0;
      let gap = Infinity;
      for (const k of ul.children) {
        const r = k.getBoundingClientRect();
        const d = (rtl ? r.right : r.left) - edge;
        if (Math.abs(d - thrown) < gap) {
          gap = Math.abs(d - thrown);
          off = d;
        }
      }
      ul.scrollBy({ left: off, behavior: still ? 'auto' : 'smooth' });
      timer = window.setTimeout(() => delete ul.dataset.dragging, 480);
    };
    ul.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.clearTimeout(timer);
      ul.removeEventListener('scroll', measure);
      ul.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      ro.disconnect();
    };
  }, []);

  const go = (dir: 1 | -1) => {
    const ul = track.current;
    const a = ul?.children[0] as HTMLElement | undefined;
    const b = ul?.children[1] as HTMLElement | undefined;
    if (!ul || !a || !b) return;
    // offsetLeft runs backwards in RTL, and so does scrollLeft, so the sign takes care of itself.
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ul.scrollBy({ left: dir * (b.offsetLeft - a.offsetLeft), behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative">
      <ul ref={track} className="hm-deck scrollbar-none" tabIndex={0} role="list" aria-label={label}>
        {children}
      </ul>
      <div className="shell hm-narrow hm-deck-nav">
        <div className="hm-deck-aside">{aside}</div>
        <p aria-hidden className="hm-deck-hint">
          {hint}
        </p>
        <div className="hm-deck-btns" hidden={at === 'none'}>
          <button type="button" aria-label={prev} disabled={at === 'start'} onClick={() => go(-1)} className="hm-deck-btn">
            <IconCaretLeft size={22} className="rtl:-scale-x-100" />
          </button>
          <button type="button" aria-label={next} disabled={at === 'end'} onClick={() => go(1)} className="hm-deck-btn">
            <IconCaretRight size={22} className="rtl:-scale-x-100" />
          </button>
        </div>
      </div>
    </div>
  );
}
