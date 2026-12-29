import type { CSSProperties } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { segments, type SegmentId } from '@/data/segments';
import { segmentTitles } from '@/data/segment-titles.generated';
import { tx } from '@/lib/l10n';
import { SHOW_UNCONFIRMED } from '@/lib/review-mode';
import { cn } from '@/lib/cn';
import { PopArt } from '../pop/Art';
import { StampFrame } from '../pop/StampFrame';
import { Ticket, type PopColor } from '../pop/Shapes';
import { Pending, Placeholder } from '../primitives/Pending';
import { SegmentDeck } from './SegmentDeck';
import { markerTags } from './bits';

/* Stamp colours: never yellow (the section is yellow), never the same twice in a row,
   and never the main colour of the drawing on it. */
const TONE: Record<SegmentId, { fill: PopColor; ink: string; mark: PopColor }> = {
  restaurants: { fill: 'red', ink: 'text-white on-red', mark: 'yellow' },
  'cloud-kitchens': { fill: 'blue', ink: 'text-white on-blue', mark: 'yellow' },
  caterers: { fill: 'pink', ink: 'text-ink on-light', mark: 'red' },
  hotels: { fill: 'white', ink: 'text-ink on-light', mark: 'red' },
  bakeries: { fill: 'blue', ink: 'text-white on-blue', mark: 'yellow' },
  distributors: { fill: 'sky', ink: 'text-ink on-light', mark: 'blue' },
  home: { fill: 'pink', ink: 'text-ink on-light', mark: 'red' },
};

/**
 * The title runs up the stamp in two lines of exactly the same length, one solid block like old
 * poster lettering. Sizes and font widths are fitted to the ink by scripts/segment-titles.py.
 */
function StampTitle({ id, locale }: { id: SegmentId; locale: string }) {
  const ar = locale === 'ar';
  const { length, depth, lines } = segmentTitles[id][ar ? 'ar' : 'en'];
  return (
    <svg
      aria-hidden
      className="hm-seg-title"
      viewBox={`0 0 ${depth} ${length}`}
      style={{ width: `${depth}cqh`, height: `${length}cqh` }}
    >
      <g transform={`translate(0 ${length}) rotate(-90)`}>
        {lines.map(({ text, size, x, y, wdth, track }) => {
          const and = !ar && text.endsWith(' and');
          return (
            <text
              key={text}
              x={x}
              y={y}
              direction={ar ? 'rtl' : undefined}
              style={{ fontSize: `${size}px`, fontStretch: wdth ? `${wdth}%` : undefined, letterSpacing: track && `${track}em` }}
            >
              {and ? text.slice(0, -3) : text}
              {and && <tspan className="hm-seg-and">and</tspan>}
            </text>
          );
        })}
      </g>
    </svg>
  );
}

/* H8 Who we pack for: a calm rail of postage stamps, one per customer (reference (3)). */
export function WhoWePackFor() {
  const t = useTranslations('home.segments');
  const locale = useLocale();
  const items = segments.filter((s) => s.confirmed || s.placeholder || SHOW_UNCONFIRMED);
  return (
    <section className="hm-segments lt on-yellow relative overflow-clip bg-yellow text-ink">
      <div className="shell hm-narrow">
        <div className="hm-head">
          <h2 className="type-display">{t.rich('h2', markerTags('text-red'))}</h2>
          <p className="hm-head-sub">{t('sub')}</p>
        </div>
      </div>
      <div data-reveal-skip>
        <SegmentDeck
          label={t('deck')}
          prev={t('prev')}
          next={t('next')}
          hint={t('dragHint')}
          aside={
            <Ticket href="/wholesale" fill="blue" ink="yellow" size="md">
              {t('cta')}
            </Ticket>
          }
        >
          {items.map((s) => {
            const tone = TONE[s.id];
            return (
              <li key={s.id} data-seg={s.id} className="hm-seg">
                <StampFrame fill={tone.fill} wave={40} amp={7} className={cn('hm-seg-stamp', tone.ink)}>
                  <div aria-hidden className="hm-seg-art">
                    <PopArt name={`seg/${s.id}`} ratio={1.05} sizes="(min-width:1024px) 380px, 70vw" />
                  </div>
                  <div className="hm-seg-copy" style={{ '--mark': `var(--color-${tone.mark})` } as CSSProperties}>
                    <h3>
                      <span className="sr-only">{tx(s.label, locale)}</span>
                      <StampTitle id={s.id} locale={locale} />
                    </h3>
                    <div className="hm-seg-line">
                      <p>{tx(s.line, locale)}</p>
                      {s.confirmed ? null : s.placeholder ? (
                        <Placeholder note={s.note} className="mt-2 !text-[0.6875rem]" />
                      ) : (
                        <Pending note={s.note} className="mt-2 !text-[0.6875rem]" />
                      )}
                    </div>
                  </div>
                </StampFrame>
              </li>
            );
          })}
        </SegmentDeck>
      </div>
    </section>
  );
}
