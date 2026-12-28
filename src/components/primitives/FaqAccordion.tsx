'use client';

import { useId, useState, type ReactNode } from 'react';
import { Placeholder } from './Pending';
import { burstPath } from '../pop/paths';
import { pc, type PopColor } from '../pop/Shapes';
import { cn } from '@/lib/cn';

export type FaqEntry = { id: string; q: string; a: ReactNode; pending?: boolean; placeholder?: boolean };

/** Toggle burst, its ink, the answer slab. Neighbours never share a colour. */
const TONES: { burst: PopColor; ink: PopColor; panel: PopColor }[] = [
  { burst: 'blue', ink: 'yellow', panel: 'yellow' },
  { burst: 'red', ink: 'white', panel: 'sky' },
  { burst: 'yellow', ink: 'ink', panel: 'pink' },
  { burst: 'blue', ink: 'white', panel: 'mint' },
  { burst: 'red', ink: 'yellow', panel: 'cream' },
];
const BURSTS = [1, 2, 3].map((seed) => burstPath(100, 100, 18, 0.22, seed, 0.3));
const TILT = [-7, 5, -3, 8];

/**
 * Accordion (§4.4) in poster clothes: big type between thick ink rules, a spiky burst that spins
 * from plus to minus, the answer on a flat colour slab. Height animates via grid-template-rows
 * 0fr→1fr. One open at a time. Closed panels are `inert`; without JS every answer is open.
 */
export function FaqAccordion({
  items,
  className,
  headingLevel = 3,
}: {
  items: FaqEntry[];
  className?: string;
  headingLevel?: 2 | 3;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const base = useId();
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <div className={cn('border-y-[5px] border-ink text-ink', className)}>
      {items.map((it, i) => {
        const isOpen = open === it.id;
        const bid = `${base}-${it.id}-b`;
        const pid = `${base}-${it.id}-p`;
        const tone = TONES[i % TONES.length];
        return (
          <div
            key={it.id}
            data-open={isOpen || undefined}
            className={cn('pop-faq', i > 0 && 'border-t-[3px] border-ink', it.pending && 'review-mark !outline-offset-[-2px]')}
          >
            <H className="font-[family-name:var(--font-heading)]">
              <button
                id={bid}
                type="button"
                aria-expanded={isOpen}
                aria-controls={pid}
                onClick={() => setOpen(isOpen ? null : it.id)}
                className="pop-faq-q flex min-h-20 w-full items-center justify-between gap-4 py-4 text-start md:min-h-24 md:gap-8 md:py-5"
              >
                <span className="pop-faq-label">{it.q}</span>
                <span className="pop-faq-burst" style={{ rotate: `${TILT[i % TILT.length]}deg` }} aria-hidden>
                  <svg viewBox="0 0 100 100" focusable="false">
                    <path className="pop-faq-spikes" d={BURSTS[i % BURSTS.length]} fill={pc(tone.burst)} />
                    <g fill={pc(tone.ink)}>
                      <rect x="29" y="44" width="42" height="12" rx="3" />
                      <rect className="pop-faq-bar" x="44" y="29" width="12" height="42" rx="3" />
                    </g>
                  </svg>
                </span>
              </button>
            </H>
            <div
              id={pid}
              role="region"
              aria-labelledby={bid}
              inert={!isOpen}
              className="pop-faq-panel grid"
              style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
            >
              <div className="overflow-hidden">
                <div className="pop-faq-a" style={{ background: pc(tone.panel) }}>
                  <div className="max-w-[58ch] type-body-l font-medium">
                    {it.placeholder ? <Placeholder>{it.a}</Placeholder> : it.a}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
