import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Marker } from '../pop/Shapes';
import { Placeholder } from '../primitives/Pending';

/** Rich-text tags shared by the home sections: bold sprinkles, the marker word, line breaks, placeholders. */
export const popTags = {
  b: (c: ReactNode) => <strong className="font-extrabold">{c}</strong>,
  s: (c: ReactNode) => <strong className="font-extrabold">{c}</strong>,
  m: (c: ReactNode) => <Marker>{c}</Marker>,
  br: () => <br />,
  temp: (c: ReactNode) => <Placeholder>{c}</Placeholder>,
};

/** The same, with a coloured marker word. */
export const markerTags = (markerClass: string) => ({
  ...popTags,
  m: (c: ReactNode) => <Marker className={markerClass}>{c}</Marker>,
});

/** Two-line caption turned 90° against a panel edge (reference (2)). */
export function SideCaption({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="hm-side">{children}</p>
    </div>
  );
}

/** One fat dry-brush stroke, for underlining a word. Colour comes from `currentColor`. */
export function BrushStroke({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 300 22"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
      className={cn('hm-brush', flip && '-scale-x-100', className)}
    >
      <path
        d="M4 13C40 5 96 3 150 4S262 3 297 8C299 9 296 11 290 11C262 10 232 11 204 13C238 13 262 14 276 16C279 18 272 19 262 19C216 17 168 18 122 20C88 21 52 21 30 19C24 18 26 16 34 16C22 17 10 18 5 17C1 16 1 14 4 13Z"
        fill="currentColor"
      />
    </svg>
  );
}
