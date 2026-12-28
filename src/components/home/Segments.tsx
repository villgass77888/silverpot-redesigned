import type { CSSProperties } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { segments, type SegmentId } from '@/data/segments';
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

/** Stack a label into vertical lines: "Hotels / and banquets", "Cloud / kitchens", "المخابز / ومحلات الحلويات". */
function titleLines(label: string, locale: string): { text: string; and?: boolean }[] {
  if (locale === 'ar') {
    const i = label.search(/\sو(?=\S)/);
    const parts = i > 0 ? [label.slice(0, i), label.slice(i + 1)] : label.split(' ');
    return parts.map((text) => ({ text }));
  }
  if (label.includes(' and ')) {
    const [a, b] = label.split(' and ');
    return [{ text: a! }, { text: b!, and: true }];
  }
  return label.split(' ').map((text) => ({ text }));
}

/* H8 Who we pack for: a calm rail of postage stamps, one per customer (reference (3)). */
export function WhoWePackFor() {
  const t = useTranslations('home.segments');
  const locale = useLocale();
  const items = segments.filter((s) => s.confirmed || s.placeholder || SHOW_UNCONFIRMED);
  return (
    <section className="hm-segments lt on-yellow relative overflow-clip bg-yellow text-ink">
      <div className="shell hm-narrow hm-head">
        <h2 className="type-display">{t.rich('h2', markerTags('text-red'))}</h2>
        <p className="hm-head-sub">{t('sub')}</p>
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
          {items.map((s, i) => {
            const tone = TONE[s.id];
            const lines = titleLines(tx(s.label, locale), locale);
            const longest = Math.max(...lines.map((l) => l.text.length + (l.and ? 3.4 : 0)));
            return (
              <li key={s.id} className="hm-seg">
                <StampFrame fill={tone.fill} wave={40} amp={7} className={cn('hm-seg-stamp', tone.ink)}>
                  <div aria-hidden className="hm-seg-art">
                    <PopArt name={`seg/${s.id}`} ratio={1.05} sizes="(min-width:1024px) 380px, 70vw" />
                  </div>
                  <div
                    className="hm-seg-copy"
                    style={{ '--len': longest, '--lines': lines.length, '--mark': `var(--color-${tone.mark})` } as CSSProperties}
                  >
                    <h3 className="hm-seg-title">
                      {lines.map((l) => (
                        <span key={l.text}>
                          {l.and && <span className="hm-seg-and">and </span>}
                          {l.text}{' '}
                        </span>
                      ))}
                    </h3>
                    <div className="hm-seg-line">
                      <span aria-hidden className="hm-seg-no">
                        {String(i + 1).padStart(2, '0')}
                      </span>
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
