'use client';

import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { pc, type PopColor } from './Shapes';
import { ptV, scallopLine, waveLine, zigzagLine } from './paths';

/**
 * Section dividers (docs/POP_DESIGN.md v2). Put one between two sections.
 * `top` is the colour above ('none' lets a split or patterned section show through), `bottom`
 * the colour below, `line` an optional 3px keyline along the cut.
 *
 * Every edge is ONE continuous path, redrawn for the strip's real width with a whole number of
 * repeats, so it never breaks into tiles, never shows a hairline and never ends on half a shape.
 * Before hydration the same path is stretched to fit (still continuous), then redrawn 1:1.
 * Each strip overlaps both neighbours by 1px.
 */
type Top = PopColor | 'none';
type EdgeProps = { top: Top; bottom: PopColor; line?: PopColor; className?: string; height?: number };

const paint = (c: Top) => (c === 'none' ? 'transparent' : pc(c));

/** Measure an element's length along one axis; `fallback` until it mounts. */
function useLength<T extends Element>(axis: 'x' | 'y', fallback: number) {
  const ref = useRef<T>(null);
  const [len, setLen] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      const v = axis === 'x' ? r.width : r.height;
      if (v > 0) setLen((p) => (Math.abs(p - v) < 0.5 ? p : v));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [axis]);
  return [ref, len] as const;
}

function Strip({
  h,
  top,
  className,
  draw,
}: {
  h: number;
  top: Top;
  className?: string;
  draw: (len: number) => React.ReactNode;
}) {
  const [ref, len] = useLength<HTMLDivElement>('x', 1440);
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn('pop-edge -my-px', className)}
      style={{ height: h, background: paint(top) }}
    >
      <svg width="100%" height={h} viewBox={`0 0 ${len} ${h}`} preserveAspectRatio="none" focusable="false">
        {draw(len)}
      </svg>
    </div>
  );
}

const keyline = (line: PopColor, d: string, w = 3) => (
  <path
    d={d}
    fill="none"
    stroke={pc(line)}
    strokeWidth={w}
    strokeLinejoin="round"
    vectorEffect="non-scaling-stroke"
  />
);

/** Pinking-shear zigzag (reference (2)): even teeth of the bottom colour biting up into the top. */
export function EdgeZigzag({ top, bottom, line, className, height = 16 }: EdgeProps) {
  const pad = line ? 2.5 : 0;
  return (
    <Strip
      h={height}
      top={top}
      className={className}
      draw={(len) => {
        const d = zigzagLine(len, height * 1.25, height - pad - 1, pad + 1);
        return (
          <>
            <path d={`${d}V${height + 1}H0Z`} fill={pc(bottom)} />
            {line && keyline(line, d)}
          </>
        );
      }}
    />
  );
}

/** Double wave (reference (4)): the bottom colour rises in a wave, two lines of the top colour follow it. */
export function EdgeWaves({ top, bottom, line, className, height = 30 }: EdgeProps) {
  const period = 40;
  const amp = 4;
  const c = line ? pc(line) : top === 'none' ? pc('ink') : pc(top);
  // Three evenly spaced waves: the colour change, then two keylines.
  const first = amp + 3;
  const step = (height - amp - 3 - first) / 2;
  return (
    <Strip
      h={height}
      top={top}
      className={className}
      draw={(len) => (
        <>
          <path d={`${waveLine(len, period, first, amp)}V${height + 1}H0Z`} fill={pc(bottom)} />
          {[1, 2].map((m) => (
            <path
              key={m}
              d={waveLine(len, period, first + step * m, amp)}
              fill="none"
              stroke={c}
              strokeWidth={3}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </>
      )}
    />
  );
}

/** Awning scallops: even half-rounds of the top colour hanging over the bottom colour. */
export function EdgeScallop({ top, bottom, line, className, height = 22 }: EdgeProps) {
  const base = line ? 2 : 0;
  const depth = height - base - (line ? 3 : 1);
  return (
    <Strip
      h={height}
      top={bottom}
      className={className}
      draw={(len) => {
        const d = scallopLine(len, height * 2.2, base, depth);
        return (
          <>
            <path d={`M0 -1V${base}${d.slice(d.indexOf('C'))}V-1Z`} fill={paint(top)} />
            {line && keyline(line, d)}
          </>
        );
      }}
    />
  );
}

/** Retired shape: renders the scallop. */
export function EdgeDrip(props: EdgeProps) {
  return <EdgeScallop {...props} />;
}

/** Retired shape: renders the zigzag. */
export function EdgeTorn(props: EdgeProps) {
  return <EdgeZigzag {...props} />;
}

/** Retired: the checker strip is now a quiet double keyline in the accent colour. */
export function EdgeChecker({ b = 'yellow', className }: { a?: PopColor; b?: PopColor; className?: string; size?: number }) {
  return (
    <div aria-hidden className={cn('h-[9px] border-y-[3px] border-ink', className)} style={{ background: pc(b) }} />
  );
}

/** Inline zigzag rule, for dividing a panel. Whole teeth only, at any length. */
export function RuleZigzag({ color = 'yellow', className, vertical }: { color?: PopColor; className?: string; vertical?: boolean }) {
  const [ref, len] = useLength<SVGSVGElement>(vertical ? 'y' : 'x', vertical ? 600 : 1200);
  const d = vertical ? zigzagLine(len, 20, 10, 2, ptV) : zigzagLine(len, 20, 10, 2);
  return (
    <svg
      ref={ref}
      aria-hidden
      focusable="false"
      viewBox={vertical ? `0 0 12 ${len}` : `0 0 ${len} 12`}
      preserveAspectRatio="none"
      className={cn('block shrink-0 overflow-visible', vertical ? 'h-full w-[12px]' : 'h-[12px] w-full', className)}
    >
      <path
        d={d}
        fill="none"
        stroke={pc(color)}
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/**
 * Vertical pinked seam standing on a panel's end edge (reference (2)): teeth of `fill` with a keyline.
 * Size it with CSS (height 100%, width ~16px).
 */
export function SeamZigzag({
  fill,
  line,
  className,
  style,
}: {
  fill: PopColor;
  line?: PopColor;
  className?: string;
  style?: CSSProperties;
}) {
  const [ref, len] = useLength<SVGSVGElement>('y', 800);
  const w = 14;
  const d = zigzagLine(len, 22, 2.5, w - 2.5, ptV);
  return (
    <svg
      ref={ref}
      aria-hidden
      focusable="false"
      viewBox={`0 0 ${w} ${len}`}
      preserveAspectRatio="none"
      className={cn('block overflow-visible', className)}
      style={style}
    >
      <path d={`M-1 0${d.replace(/^M/, 'L')}L-1 ${len}Z`} fill={pc(fill)} />
      {line && keyline(line, d)}
    </svg>
  );
}

/** The scalloped seam between a white card top and its colour base (reference (5)). */
export function CardScallop({ fill = 'yellow', line = 'ink', className }: { fill?: PopColor; line?: PopColor; className?: string }) {
  const [ref, len] = useLength<SVGSVGElement>('x', 400);
  // Bumps rise from the base: draw hanging scallops upside down.
  const d = scallopLine(len, 33, 12.5, -10.5);
  return (
    <svg
      ref={ref}
      aria-hidden
      focusable="false"
      viewBox={`0 0 ${len} 14`}
      preserveAspectRatio="none"
      className={cn('block h-[14px] w-full', className)}
    >
      <path d={`${d}V14H0Z`} fill={pc(fill)} />
      <path
        d={d}
        fill="none"
        stroke={pc(line)}
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
