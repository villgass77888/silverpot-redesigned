import { useId } from 'react';
import { pc, type PopColor } from '../pop/Shapes';

export type SheetCut = 'zigzag' | 'scallop' | 'wave';

/* [tile width, height, open path along the cut]; each path runs a full period past both tile ends */
const CUTS: Record<SheetCut, [number, number, string]> = {
  zigzag: [32, 18, 'M-16 16L0 3L16 16L32 3L48 16'],
  scallop: [40, 22, 'M-40 20A20 17 0 0 1 0 20A20 17 0 0 1 40 20A20 17 0 0 1 80 20'],
  wave: [
    64,
    22,
    'M-64 12C-56 4 -40 4 -32 12S-8 20 0 12S24 4 32 12S56 20 64 12S88 4 96 12S120 20 128 12',
  ],
};

/** The cut along the top of a poster in the book: poster colour below, 3px ink on the cut, clear above. */
export function SheetEdge({ cut, fill }: { cut: SheetCut; fill: PopColor }) {
  const id = useId().replace(/:/g, '');
  const [w, h, d] = CUTS[cut];
  return (
    <svg className="pb-cut" style={{ height: h }} width="100%" height={h} aria-hidden focusable="false">
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">
          <path d={`${d}V${h + 4}H-80Z`} fill={pc(fill)} />
          <path d={d} fill="none" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
        </pattern>
      </defs>
      <rect width="100%" height={h} fill={`url(#${id})`} />
    </svg>
  );
}
