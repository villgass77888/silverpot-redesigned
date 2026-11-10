import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AfterlifeSteps } from '@/components/sustainability/AfterlifeSteps';
import { CollectScene } from '@/components/sustainability/CollectScene';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PopArt } from '@/components/pop/Art';
import { EdgeScallop, EdgeWaves, EdgeZigzag } from '@/components/pop/Edges';
import { Marker, Ticket, YearTab } from '@/components/pop/Shapes';
import { Pending, richTags } from '@/components/primitives/Pending';
import { site } from '@/data/site';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.sustainability' });
  return pageMetadata({ locale, path: '/sustainability', title: t('title'), description: t('description') });
}

/**
 * Sustainability (§7.8), v2: the About page's label language. General, true statements about
 * aluminium only; no company claims.
 */
export default async function SustainabilityPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('sustainability');
  const tc = await getTranslations('common');
  const tn = await getTranslations('nav');
  const rich = {
    ...richTags(),
    ln: (c: ReactNode) => <span className="ab-ln">{c}</span>,
    hl: (c: ReactNode) => <Marker className="text-blue">{c}</Marker>,
  };
  const marker = (cls: string) => ({ ...rich, mk: (c: ReactNode) => <Marker className={cls}>{c}</Marker> });
  const steps = (['1', '2', '3', '4', '5'] as const).map((n) => t(`afterlife.${n}`));

  return (
    <>
      {/* 1. Hero: use once, recycle forever */}
      <section className="su-hero on-light bg-mint text-ink" data-reveal-skip>
        <div className="ab-wrap">
          <Breadcrumbs items={[{ name: tn('sustainability'), path: '/sustainability' }]} className="ab-crumbs" />
          <p className="ab-label su-hero-label">{t('heroLabel')}</p>
          <h1 className="su-h1">{t.rich('h1', rich)}</h1>
          <div className="su-sub">
            {t.rich('sub', {
              ...rich,
              l: (c) => <p className="su-sub-l">{c}</p>,
              r: (c) => (
                <>
                  <YearTab top={t('tabTop')} year={t('tabYear')} color="ink" className="su-tab" />
                  <p className="su-sub-r">{c}</p>
                </>
              ),
            })}
          </div>
        </div>
        <CollectScene speech={t('bubble')} alt={t('collectAlt')} />
      </section>
      <EdgeWaves top="mint" bottom="blue" line="ink" />

      {/* 2. The afterlife of a container: five stamps, round again */}
      <section className="su-cycle on-blue bg-blue text-white">
        <div className="ab-wrap">
          <h2 className="ab-h2 su-h2">{t.rich('afterlifeH2', marker('text-yellow'))}</h2>
          <AfterlifeSteps steps={steps} note={t('loopNote')} />
        </div>
      </section>
      <EdgeZigzag top="blue" bottom="yellow" line="ink" />

      {/* 3. How to recycle us properly */}
      <section className="su-how on-yellow bg-yellow text-ink">
        <div className="ab-wrap">
          <div className="su-how-head">
            <h2 className="ab-h2">{t.rich('howH2', marker('text-blue'))}</h2>
            <PopArt name="scrap/1" ratio={586 / 565} sizes="200px" className="su-how-art" />
          </div>
          <ol className="su-list" role="list" data-reveal-stagger="up">
            {(['1', '2', '3', '4'] as const).map((n, i) => (
              <li key={n} className="su-item">
                <span className="su-check" aria-hidden>
                  <svg viewBox="0 0 48 48" focusable="false">
                    <circle cx="24" cy="24" r="22.5" fill={`var(--color-${i % 2 ? 'red' : 'blue'})`} stroke="var(--color-ink)" strokeWidth="3" />
                    <path
                      d="M14 25l7 7l13-15"
                      fill="none"
                      stroke="var(--color-yellow)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <p className="su-item-text">
                  {t.rich(`how.${n}`, rich)}
                  {n === '2' && (
                    <>
                      {' '}
                      <Pending note={t('how.2note')} />
                    </>
                  )}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <EdgeScallop top="yellow" bottom="red" line="ink" />

      {/* 4. What we're doing (flag off until the client supplies initiatives) */}
      {site.flags.showSustainabilityActions && (
        <section className="on-light bg-white section-pad text-ink">
          <div className="ab-wrap">
            <h2 className="type-h2">{t('doingH2')}</h2>
          </div>
        </section>
      )}

      {/* 5. CTA */}
      <section className="su-cta on-red bg-red text-white">
        <div className="ab-wrap su-cta-grid">
          <div className="su-cta-copy">
            <h2 className="ab-h2 su-cta-h2">{t.rich('ctaH2', marker('text-yellow'))}</h2>
            <Ticket href="/contact" size="lg" fill="yellow" ink="blue" stroke="ink" className="su-cta-btn">
              {tc('askUs')}
            </Ticket>
          </div>
          <PopArt name="aloom/phone" ratio={572 / 707} sizes="(min-width:1024px) 300px, 50vw" className="su-cta-art" />
        </div>
      </section>
    </>
  );
}
