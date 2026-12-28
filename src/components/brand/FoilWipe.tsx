'use client';

import { useLayoutEffect, useState, type CSSProperties } from 'react';
import { Twinkle } from '../pop/Shapes';

/**
 * Page transition (§4.3-7), pop version. Enter-only overlay: on client navigation three flat
 * slabs (yellow, red, blue) with pinking-shear edges cover the new page before paint, then
 * rip off one after another on twos with a few stars (transform only, ≤ 500 ms). Never blocks
 * navigation; skipped on first load and with reduced motion. See docs/DECISIONS.md for why this
 * isn't a ::view-transition.
 */
// First mount = hard load (no wipe). A timestamp, not a boolean, so React Strict Mode's
// dev-only double effect run doesn't count as a navigation.
let firstMountAt = 0;

const SLABS = [
  ['var(--color-yellow)', 110],
  ['var(--color-red)', 55],
  ['var(--color-blue)', 0],
] as const;
const STARS = [
  ['12%', '18%', 92, 60, 'white'],
  ['56%', '62%', 150, 20, 'yellow'],
  ['30%', '74%', 64, 100, 'white'],
  ['74%', '22%', 110, 80, 'pink'],
] as const;

export function FoilWipe() {
  const [play, setPlay] = useState<null | 'ltr' | 'rtl'>(null);

  useLayoutEffect(() => {
    const now = performance.now();
    if (!firstMountAt) {
      firstMountAt = now;
      return;
    }
    if (now - firstMountAt < 600) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must cover before first paint
    setPlay(document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr');
    const t = setTimeout(() => setPlay(null), 510);
    return () => clearTimeout(t);
  }, []);

  if (!play) return null;
  return (
    <div aria-hidden className="pop-wipe" data-dir={play}>
      {SLABS.map(([c, d]) => (
        <i key={c} style={{ '--c': c, '--d': `${d}ms` } as CSSProperties} />
      ))}
      {STARS.map(([x, y, w, d, fill]) => (
        <Twinkle
          key={x}
          fill={fill}
          style={{ insetInlineStart: x, top: y, width: w, '--d': `${d}ms` } as CSSProperties}
        />
      ))}
    </div>
  );
}
