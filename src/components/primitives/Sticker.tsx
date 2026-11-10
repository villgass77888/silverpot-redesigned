import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { burstPath } from '@/components/pop/paths';

export type StickerTone = 'yellow' | 'red' | 'blue' | 'white' | 'pink' | 'sky' | 'mint' | 'orange';
export type StickerShape = 'rounded' | 'oval' | 'circle' | 'burst' | 'spiky' | 'ticket';

/**
 * Printed sticker: flat colour, ink outline, always a little crooked.
 *  - `oval` the retro ellipse with an inner keyline
 *  - `spiky` wide inward-curve burst; `burst` is its square sibling
 *  - `ticket` bitten corners; `circle`; `rounded` (pill)
 * Rotation is passed in (deterministic per index), never random at render.
 */
export function Sticker({
  children,
  shape = 'rounded',
  tone = 'yellow',
  rotate = -3,
  hand,
  className,
  style,
}: {
  children: ReactNode;
  shape?: StickerShape;
  tone?: StickerTone;
  rotate?: number;
  hand?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={cn(
        'pop-sticker',
        `pop-tone--${tone}`,
        `pop-sticker--${shape === 'rounded' ? 'pill' : shape}`,
        shape === 'ticket' && 'pop-ticket',
        hand && 'pop-sticker--hand',
        className,
      )}
      style={{ transform: `rotate(${rotate}deg)`, ...style }}
    >
      {shape === 'oval' && (
        <svg
          viewBox="0 0 120 44"
          preserveAspectRatio="none"
          className="pop-sticker-bg"
          aria-hidden
          focusable="false"
        >
          <ellipse
            cx="60"
            cy="22"
            rx="59"
            ry="21.2"
            fill="var(--st-fill)"
            stroke="var(--color-ink)"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
          <ellipse
            cx="60"
            cy="22"
            rx="53.5"
            ry="17.2"
            fill="none"
            stroke="var(--st-ink)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {shape === 'spiky' && (
        <svg
          viewBox="0 0 120 52"
          preserveAspectRatio="none"
          className="pop-sticker-bg"
          aria-hidden
          focusable="false"
        >
          <path
            d={SPIKY}
            fill="var(--st-fill)"
            stroke="var(--color-ink)"
            strokeWidth="2"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}
      {shape === 'burst' && (
        <svg viewBox="0 0 100 100" className="pop-sticker-bg" aria-hidden focusable="false">
          <path d={BURST} fill="var(--color-ink)" transform="translate(3 3)" />
          <path
            d={BURST}
            fill="var(--st-fill)"
            stroke="var(--color-ink)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      )}
      {children}
    </span>
  );
}

const SPIKY = burstPath(120, 52, 20, 0.22, 4);
const BURST = burstPath(100, 100, 18, 0.2, 7);
