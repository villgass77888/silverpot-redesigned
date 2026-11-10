import type { CSSProperties, ReactNode } from 'react';
import { useId } from 'react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { burstPath, kapowPath } from './paths';

export type PopColor =
  | 'yellow' | 'blue' | 'red' | 'white' | 'ink' | 'night' | 'cream' | 'pink' | 'sky' | 'mint' | 'orange' | 'green' | 'foil';

export const pc = (c: PopColor) => `var(--color-${c})`;

type ShapeProps = {
  /** Shape fill. */
  fill?: PopColor;
  /** Text (and dotted line) colour. */
  ink?: PopColor;
  /** Outline; omit for none. */
  stroke?: PopColor;
  /** Resting tilt in degrees. */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
  href?: string;
  children?: ReactNode;
  'aria-label'?: string;
  'aria-hidden'?: boolean;
};

function Shell({
  href,
  tilt = 0,
  className,
  style,
  children,
  ink,
  svg,
  ...aria
}: Omit<ShapeProps, 'fill' | 'stroke'> & { svg: ReactNode }) {
  const cls = cn('pop-shape', href && 'pop-shape-link', className);
  const css = { rotate: `${(tilt * 0.35).toFixed(2)}deg`, color: ink ? pc(ink) : undefined, ...style } as CSSProperties;
  const inner = (
    <>
      {svg}
      {children}
    </>
  );
  if (href !== undefined) {
    return (
      <Link href={href} className={cls} style={css} {...aria}>
        {inner}
      </Link>
    );
  }
  return (
    <span className={cls} style={css} {...aria}>
      {inner}
    </span>
  );
}

/**
 * Spiky ellipse with a dotted ring (references (2), (4), (5)). Size it with width/padding in className.
 * viewBox is stretched to the box, so keep the box near 2.3:1 for the classic look.
 */
export function Burst({
  fill = 'blue',
  ink = 'yellow',
  stroke,
  dots = true,
  spikes = 46,
  depth = 0.15,
  seed = 1,
  children,
  className,
  ...rest
}: ShapeProps & { dots?: boolean; spikes?: number; depth?: number; seed?: number }) {
  return (
    <Shell
      {...rest}
      ink={ink}
      className={cn('min-h-11 px-[1.6em] py-[0.85em] font-extrabold leading-none tracking-[-0.02em]', className)}
      svg={
        <svg viewBox="0 0 230 100" preserveAspectRatio="none" aria-hidden focusable="false">
          <path
            d={burstPath(230, 100, spikes, depth, seed)}
            fill={pc(fill)}
            stroke={stroke ? pc(stroke) : undefined}
            strokeWidth={stroke ? 2 : undefined}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
          {dots && (
            <ellipse
              cx="115"
              cy="50"
              rx="84"
              ry="33"
              fill="none"
              stroke={pc(ink)}
              strokeWidth="4"
              strokeDasharray="0.01 8"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      }
    >
      <span className="relative">{children}</span>
    </Shell>
  );
}

/** Comic explosion for one shouted word. */
export function Kapow({
  fill = 'yellow',
  ink = 'ink',
  stroke = 'ink',
  points = 16,
  seed = 3,
  children,
  className,
  ...rest
}: ShapeProps & { points?: number; seed?: number }) {
  return (
    <Shell
      {...rest}
      ink={ink}
      className={cn('px-[2.2em] py-[1.5em] font-black leading-none', className)}
      svg={
        <svg viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden focusable="false">
          <path d={kapowPath(200, 140, points, 0.34, seed)} fill={pc(stroke)} transform="translate(5 6)" />
          <path
            d={kapowPath(200, 140, points, 0.34, seed)}
            fill={pc(fill)}
            stroke={pc(stroke)}
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </svg>
      }
    >
      <span className="relative">{children}</span>
    </Shell>
  );
}

/**
 * Admission ticket (reference (2) and the hero sketch): bitten corners, dotted top and bottom,
 * optional tear-off stub. Corners keep their size at any width because the edge is CSS-masked.
 */
export function Ticket({
  fill = 'yellow',
  ink = 'blue',
  stroke,
  stub,
  children,
  className,
  size = 'md',
  ...rest
}: ShapeProps & { stub?: ReactNode; size?: 'sm' | 'md' | 'lg' }) {
  const bite = size === 'sm' ? 8 : size === 'lg' ? 14 : 11;
  const mask = `radial-gradient(circle at 0 0, #0000 ${bite}px, #000 ${bite + 0.5}px) 0 0 / 51% 51% no-repeat, radial-gradient(circle at 100% 0, #0000 ${bite}px, #000 ${bite + 0.5}px) 100% 0 / 51% 51% no-repeat, radial-gradient(circle at 0 100%, #0000 ${bite}px, #000 ${bite + 0.5}px) 0 100% / 51% 51% no-repeat, radial-gradient(circle at 100% 100%, #0000 ${bite}px, #000 ${bite + 0.5}px) 100% 100% / 51% 51% no-repeat`;
  const dots = (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-[16px] h-[4px]"
      style={{ backgroundImage: 'radial-gradient(circle, currentcolor 1.6px, transparent 1.9px)', backgroundSize: '8px 4px' }}
    />
  );
  return (
    <Shell
      {...rest}
      ink={ink}
      className={cn(
        'font-extrabold leading-none tracking-[-0.02em]',
        size === 'sm' && 'min-h-11 text-base',
        size === 'md' && 'min-h-12 text-lg',
        size === 'lg' && 'min-h-16 text-xl md:text-2xl',
        className,
      )}
      svg={
        <span
          aria-hidden
          className="absolute inset-0 z-[-1]"
          style={{ background: stroke ? pc(stroke) : pc(fill), mask, WebkitMask: mask }}
        >
          {stroke && <span className="absolute inset-[2.5px]" style={{ background: pc(fill), mask, WebkitMask: mask }} />}
        </span>
      }
    >
      <span
        className={cn(
          'relative flex min-h-[inherit] items-stretch',
        )}
      >
        <span className="relative flex items-center justify-center px-[1.5em] py-[0.7em]">
          <span className="absolute inset-x-0 top-[6px] h-[4px]">{dots}</span>
          {children}
          <span className="absolute inset-x-0 bottom-[6px] h-[4px]">{dots}</span>
        </span>
        {stub && (
          <span className="relative flex items-center justify-center border-s-[3px] border-dotted border-current px-[0.9em]">
            {stub}
          </span>
        )}
      </span>
    </Shell>
  );
}

/** Tilted ellipse with a line of small print travelling round its rim (reference (5)). */
export function OvalBadge({
  fill = 'white',
  ink = 'blue',
  stroke,
  ring = 'SILVERPOT · AJMAN · SINCE 1997 · ALUMINIUM · ',
  burst,
  seed = 2,
  children,
  className,
  ...rest
}: ShapeProps & { ring?: string; burst?: boolean; seed?: number }) {
  const id = useId().replace(/:/g, '');
  const text = ring.repeat(Math.max(1, Math.round(150 / ring.length)));
  return (
    <Shell
      {...rest}
      ink={ink}
      className={cn('aspect-[300/96] w-[15em] font-extrabold tracking-[-0.03em]', className)}
      svg={
        <svg viewBox="0 0 300 96" aria-hidden focusable="false">
          {burst ? (
            <path d={burstPath(300, 96, 56, 0.1, seed, 0.2)} fill={pc(fill)} />
          ) : (
            <ellipse
              cx="150"
              cy="48"
              rx="149"
              ry="47"
              fill={pc(fill)}
              stroke={stroke ? pc(stroke) : undefined}
              strokeWidth={stroke ? 3 : undefined}
            />
          )}
          <path
            id={id}
            d={
              burst
                ? 'M22 48a128 34 0 1 1 256 0a128 34 0 1 1-256 0'
                : 'M9 48a141 39.5 0 1 1 282 0a141 39.5 0 1 1-282 0'
            }
            fill="none"
          />
          <text
            fill="currentColor"
            fontSize="8"
            fontWeight="700"
            fontFamily="var(--font-bricolage), sans-serif"
            letterSpacing="0.1"
            direction="ltr"
            dy="5"
          >
            <textPath href={`#${id}`} textLength={burst ? 560 : 625} lengthAdjust="spacing">
              {text}
            </textPath>
          </text>
        </svg>
      }
    >
      <span className="relative text-[1.65em] leading-none">{children}</span>
    </Shell>
  );
}

/** "founded in / 1997" keyline tab that sits between two lines of sub copy. */
export function YearTab({
  top,
  year,
  className,
  color = 'yellow',
  ink,
}: {
  top: ReactNode;
  year: ReactNode;
  className?: string;
  color?: PopColor;
  /** Text colour when it differs from the keyline (white text in a yellow tab on red). */
  ink?: PopColor;
}) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 flex-col items-center rounded-[14px] border-[3px] border-current px-4 pt-1 pb-1.5 text-center',
        className,
      )}
      style={{ color: pc(color) }}
    >
      <span className="text-[0.95rem] leading-none font-medium" style={ink && { color: pc(ink) }}>
        {top}
      </span>
      <span
        className="mt-0.5 font-retro text-[1.6rem] leading-none tracking-[0.06em]"
        style={ink && { color: pc(ink) }}
        dir="ltr"
      >
        {year}
      </span>
    </span>
  );
}

/** The single hand-painted word in a headline. */
export function Marker({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('marker-word', className)}>{children}</span>;
}

/** Retired: stray stars read as clutter (design feedback, Dec 2026). Kept so call sites compile. */
export function Twinkle(_props: { className?: string; fill?: PopColor; style?: CSSProperties }) {
  return null;
}


