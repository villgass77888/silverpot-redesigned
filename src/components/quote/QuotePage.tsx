'use client';

import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import { useQuote, useQuoteHydrated } from './store';
import { QuoteList } from './QuoteList';
import { ReceiptFoot, ReceiptHead } from './ReceiptParts';
import { LeadForm } from '../forms/LeadForm';
import { Receipt } from '../pages/Poster';
import { PopArt } from '../pop/Art';
import { OvalBadge, Ticket } from '../pop/Shapes';

/** /quote body (§7.11): the list as a till receipt + the form, or the empty roll. */
export function QuotePage({
  turnstileSiteKey,
  responseTimeHours,
}: {
  turnstileSiteKey?: string;
  responseTimeHours: number | null;
}) {
  const t = useTranslations('quote');
  const tc = useTranslations('common');
  const hydrated = useQuoteHydrated();
  const count = useQuote((s) => s.items.length);

  // The list lives in localStorage, so only it waits for hydration; the skeleton holds the
  // empty state's height and the form renders straight away, so nothing below it shifts.
  return (
    <div className="grid items-start gap-14 lg:grid-cols-12 lg:gap-12">
      <section aria-labelledby="quote-list" className="relative lg:col-span-6 lg:-rotate-[0.8deg] rtl:lg:rotate-[0.8deg]">
        <Receipt>
          <ReceiptHead />
          <h2 id="quote-list" className="mt-6 text-center text-xl leading-tight font-extrabold tracking-[-0.03em] rtl:tracking-normal">
            {t('listHeading')} <span className="font-retro text-lg font-normal">({count})</span>
          </h2>
          <div className="dash-rule mt-5" />
          {!hydrated ? (
            <div
              className="shimmer mt-6 min-h-[26rem] rounded-[24px]"
              aria-busy="true"
              aria-label={tc('loading')}
            />
          ) : count === 0 ? (
            <div className="flex min-h-[26rem] flex-col items-center justify-center px-2 py-8 text-center">
              <PopArt name="aloom/think" ratio={0.7} sizes="220px" className="boil !w-44" />
              <p className="mt-6 type-h3">{t('empty')}</p>
              <p className="mt-2 max-w-[34ch] type-body">{t('emptySub')}</p>
              <Ticket href="/products" size="lg" fill="red" ink="white" tilt={-2} className="mt-7">
                {tc('browseProducts')}
              </Ticket>
            </div>
          ) : (
            <QuoteList variant="full" />
          )}
          <ReceiptFoot count={count} />
        </Receipt>
        {count > 0 && (
          <span className="absolute -end-3 -top-7 hidden sm:block" aria-hidden>
            <OvalBadge fill="red" ink="white" tilt={8} className="text-sm">
              <bdi>{t('items', { count })}</bdi>
            </OvalBadge>
          </span>
        )}
      </section>
      <section aria-labelledby="quote-details" className="lg:col-span-6">
        <div className="pop-card p-6 sm:p-9" style={{ '--slab': 'var(--color-red)' } as CSSProperties}>
          <h2 id="quote-details" className="poster-title poster-title--sm mb-8">
            {t('detailsHeading')}
          </h2>
          <LeadForm mode="quote" turnstileSiteKey={turnstileSiteKey} responseTimeHours={responseTimeHours} />
        </div>
      </section>
    </div>
  );
}
