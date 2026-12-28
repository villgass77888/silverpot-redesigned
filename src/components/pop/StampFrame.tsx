'use client';

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { stampPath } from './paths';
import { pc, type PopColor } from './Shapes';

/**
 * Postage-stamp panel with a soft, even perforation and round corner bumps (reference (3)).
 * No ink outline: the perforation is the edge. The path is redrawn for the real size, with a
 * whole number of waves on every side, so the perforations never stretch or end in half a wave.
 * `children` are clipped; `over` renders above, unclipped, so art can burst the frame.
 */
export function StampFrame({
  fill = 'blue',
  className,
  innerClassName,
  children,
  over,
  wave = 52,
  amp = 10,
  style,
}: {
  fill?: PopColor;
  className?: string;
  innerClassName?: string;
  children?: ReactNode;
  over?: ReactNode;
  /** Target wavelength in px (at 620px wide and up; scales down to 60% on small stamps). */
  wave?: number;
  /** Half the perforation depth in px. */
  amp?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let last = '';
    const draw = () => {
      // offset sizes ignore transforms, so a tilted stamp keeps its true perforation.
      const { offsetWidth: w, offsetHeight: h } = el;
      if (!w || !h) return;
      const key = `${w}x${h}`;
      if (key === last) return;
      last = key;
      const k = Math.min(1, Math.max(0.6, w / 620));
      el.style.clipPath = `path('${stampPath(w, h, amp * k, wave * k)}')`;
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [amp, wave]);
  return (
    <div className={cn('pop-stamp relative', className)} style={style}>
      <div
        ref={ref}
        className={cn('absolute inset-0 overflow-hidden rounded-[10px]', innerClassName)}
        style={{ background: pc(fill) }}
      >
        {children}
      </div>
      {over}
    </div>
  );
}
