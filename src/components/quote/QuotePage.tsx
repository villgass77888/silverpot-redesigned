'use client';

import { useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { waHref } from '@/lib/whatsapp';
import { useQuote, useQuoteHydrated } from './store';
import { QuoteList } from './QuoteList';
import { ReceiptFoot } from './ReceiptParts';
import { LeadForm } from '../forms/LeadForm';
import { IconPlus } from '../icons';
import { Slip } from '../pages/PageHead';
import { PosterTitle, Receipt } from '../pages/Poster';
import { Button } from '../primitives/Button';

type Family = { href: string; name: string; line: string; tone: string; image: string | null };

/**
 * /quote body (§7.11). With products: the till receipt beside the details slip. Empty: the three
 * families and the size finder, and no form, because an empty list can't be sent.
 */
export function QuotePage({
  families,
  turnstileSiteKey,
  responseTimeHours,
}: {
  families: Family[];
  turnstileSiteKey?: string;
  responseTimeHours: number | null;
}) {
  const t = useTranslations('quote');
  const tc = useTranslations('common');
  const tn = useTranslations('nav');
  const hydrated = useQuoteHydrated();
  const count = useQuote((s) => s.items.length);
  // Sending clears the list; keep the form mounted so its confirmation stays on screen.
  const [sent, setSent] = useState(false);
  const empty = hydrated && count === 0 && !sent;

  return (
    <>
      <div className="mt-6 md:mt-10">
        <PosterTitle text={t('title')} mark={t('titleMark')} markClassName="text-blue" className="ip-h1" />
        <p className="ip-sub">{empty ? t('emptySub') : t('pageSub')}</p>
      </div>

      {empty ? (
        <div className="ip-empty mt-9 lg:mt-14">
          <section aria-labelledby="quote-start">
            <h2 id="quote-start" className="type-h3">
              {t('emptyStart')}
            </h2>
            <ul className="ip-fams">
              {families.map((f) => (
                <li key={f.href}>
                  <Link href={f.href}>
                    <span className="ip-fam-field" style={{ '--tone': `var(--color-${f.tone})` } as CSSProperties}>
                      {f.image && (
                        <Image
                          src={f.image}
                          alt=""
                          width={320}
                          height={240}
                          sizes="(min-width:768px) 300px, 100px"
                          quality={78}
                          className="product-cutout h-auto max-h-40 w-full object-contain"
                        />
                      )}
                    </span>
                    <span className="ip-fam-text">
                      <strong>{f.name}</strong>
                      <span className="mt-1 block text-[0.9375rem] leading-snug">{f.line}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <div className="ip-actions !mt-0">
            <Button href="/size-finder" variant="yellow" size="lg">
              {tn('megaFinderCta')}
            </Button>
            <Button href={waHref()} variant="whatsapp" size="lg" track="whatsapp_click" trackLocation="quote-empty">
              {tc('chatWhatsApp')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="ip-quote mt-9 lg:mt-14">
          {!sent && (
            <section aria-labelledby="quote-list">
              <Receipt>
                <div className="ip-list-head">
                  <h2 id="quote-list" className="type-h3">
                    {t('listHeading')} <span className="font-retro text-lg font-normal">({count})</span>
                  </h2>
                  <Link href="/products" className="ip-link">
                    <IconPlus size={18} />
                    {t('addMore')}
                  </Link>
                </div>
                <div className="dash-rule mt-4" />
                {hydrated ? (
                  <QuoteList variant="full" />
                ) : (
                  <div className="shimmer my-6 min-h-60 rounded-[18px]" aria-busy="true" aria-label={tc('loading')} />
                )}
                <ReceiptFoot count={count} />
              </Receipt>
            </section>
          )}
          <section aria-labelledby="quote-details" className={sent ? 'lg:col-span-2' : undefined}>
            <Slip
              title={
                <h2 id="quote-details" className="ip-slip-title">
                  {t('detailsHeading')}
                </h2>
              }
            >
              <LeadForm
                mode="quote"
                turnstileSiteKey={turnstileSiteKey}
                responseTimeHours={responseTimeHours}
                onSent={() => setSent(true)}
              />
            </Slip>
          </section>
        </div>
      )}
    </>
  );
}
