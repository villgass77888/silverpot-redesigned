import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BikeStage, Road } from '@/components/about/BikeStage';
import { PosterBook } from '@/components/about/PosterBook';
import { StandPanels } from '@/components/about/StandPanels';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PopArt } from '@/components/pop/Art';
import { EdgeScallop, EdgeWaves, EdgeZigzag } from '@/components/pop/Edges';
import { Marker, Ticket, YearTab } from '@/components/pop/Shapes';
import type { PlateRow } from '@/components/primitives/DataPlate';
import { Pending, Placeholder, richTags } from '@/components/primitives/Pending';
import { JsonLd } from '@/components/seo/JsonLd';
import { aboutPageSchema } from '@/components/seo/schemas';
import { products } from '@/data/products';
import { categories } from '@/data/categories';
import { site } from '@/data/site';
import { SHOW_UNCONFIRMED } from '@/lib/review-mode';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.about' });
  return pageMetadata({ locale, path: '/about', title: t('title'), description: t('description') });
}

/**
 * About (§7.7), v2: a retro packaging label. Calm solid fields, ruled small print, one
 * confident headline per block, every element on the grid (docs/POP_DESIGN.md, v2 block).
 */
export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('about');
  const tc = await getTranslations('common');
  const tn = await getTranslations('nav');
  const tf = await getTranslations('footer');
  const rich = { ...richTags(), mk: (c: ReactNode) => <Marker>{c}</Marker>, ln: (c: ReactNode) => <span className="ab-ln">{c}</span> };
  const marker = (cls: string) => ({ ...rich, mk: (c: ReactNode) => <Marker className={cls}>{c}</Marker> });

  const steps = (['1', '2', '3', '4', '5', '6'] as const).map((n) => ({
    title: t(`steps.${n}.title`),
    line: t.rich(`steps.${n}.line`, rich),
    note: t(`steps.${n}.note`),
    kicker: t('stepOf', { n, total: 6 }),
    aside: n === '3' ? t('heroSpeech') : undefined,
  }));
  const stand = [
    { k: 'heat', art: 'icon/truck', ratio: 800 / 479, body: t.rich('stand.heat.body', richTags(t('stand.heat.note'))) },
    { k: 'stacks', art: 'icon/pallet', ratio: 800 / 595, body: t('stand.stacks.body') },
    { k: 'planet', art: 'icon/factory', ratio: 678 / 687, body: t('stand.planet.body') },
    { k: 'phone', art: 'icon/people', ratio: 564 / 599, body: t('stand.phone.body') },
  ].map((s, i) => ({
    ...s,
    no: t('standNo', { n: String(i + 1).padStart(2, '0') }),
    title: t(`stand.${s.k as 'heat' | 'stacks' | 'planet' | 'phone'}.title`),
  }));
  const numbers = [
    { value: '1997', label: t('numbers.founded'), confirmed: true },
    { value: String(products.length), label: t('numbers.products'), confirmed: true },
    { value: String(categories.length), label: t('numbers.families'), confirmed: true },
    { value: null, label: t('numbers.capacity'), confirmed: false },
    { value: null, label: t('numbers.team'), confirmed: false },
    { value: null, label: t('numbers.countries'), confirmed: false },
  ].filter((n) => n.confirmed || SHOW_UNCONFIRMED);
  const details: PlateRow[] = (
    [
      { label: t('details.legal'), value: site.legalName, confirmed: true },
      { label: t('details.brand'), value: 'Silverpot', confirmed: true },
      { label: t('details.founded'), value: String(site.founded), confirmed: true },
      { label: t('details.location'), value: tf('location'), confirmed: true },
      { label: t('details.licence'), value: null, confirmed: false, note: t('details.licence') },
    ] as PlateRow[]
  ).filter((r) => r.confirmed || r.placeholder || SHOW_UNCONFIRMED);

  return (
    <>
      <JsonLd data={aboutPageSchema(locale)} />

      {/* 1. Hero: the bicycle poster */}
      <section className="ab-hero on-light bg-sky text-ink" data-reveal-skip>
        <div className="ab-wrap ab-hero-grid">
          <Breadcrumbs items={[{ name: tn('about'), path: '/about' }]} className="ab-crumbs" />
          <div className="ab-hero-copy">
            <p className="ab-label ab-hero-label">
              <span>{t('posterSign')}</span>
              <span>{t('posterCaption')}</span>
            </p>
            <h1 className="ab-hero-h1">{t.rich('h1', marker('text-blue'))}</h1>
            <div className="ab-hero-meta">
              <YearTab top={t('since')} year={site.founded} color="ink" className="ab-hero-tab" />
              <p className="ab-hero-note">
                <span>{t('posterFootTop')}</span> <b>{t('posterFoot')}</b>
              </p>
            </div>
          </div>
          <BikeStage alt={t('bikeAlt')} />
        </div>
        <Road />
      </section>
      <EdgeZigzag top="sky" bottom="cream" line="ink" />

      {/* 2. Our story: a newspaper spread */}
      <section className="ab-story on-light bg-cream text-ink">
        <div className="ab-wrap">
          <p className="ab-mast ab-label">
            <span>{tf('location')}</span>
            <span dir="ltr">{site.legalName}</span>
            <span>
              {t('since')} <bdi>{site.founded}</bdi>
            </span>
          </p>
          <h2 className="ab-story-h2">{t.rich('storyH2', marker('text-red'))}</h2>
          <div className="ab-columns">
            <p className="ab-col ab-col-1">{t.rich('story1', rich)}</p>
            <figure className="ab-story-art">
              <PopArt name="about/story" ratio={1227 / 1378} sizes="(min-width:1024px) 340px, 70vw" />
              <figcaption>
                <Placeholder note={t('photoNeeded')} />
              </figcaption>
            </figure>
            <p className="ab-col ab-col-2">{t.rich('story2', rich)}</p>
          </div>
        </div>
        <p className="ab-edge-caption" aria-hidden>
          <b>Silverpot</b> {tf('location')}
        </p>
      </section>
      <EdgeWaves top="cream" bottom="blue" line="ink" />

      {/* 3. From coil to container: the poster book */}
      <section className="ab-process" aria-labelledby="process-h2">
        <PosterBook
          steps={steps}
          cover={
            <div className="ab-cover on-blue bg-blue text-white">
              <p className="ab-label ab-cover-label">{t('processKicker')}</p>
              <h2 id="process-h2" className="ab-cover-h2">
                {t.rich('processH2', marker('text-yellow'))}
              </h2>
              <ol className="ab-cover-index" aria-hidden dir="ltr">
                {steps.map((s, i) => (
                  <li key={s.title}>{i + 1}</li>
                ))}
              </ol>
              <Placeholder note={t('processNote')} />
            </div>
          }
        />
      </section>
      <EdgeScallop top="orange" bottom="white" line="ink" />

      {/* 4. What we stand for: four labels */}
      <section className="ab-stand-sec on-light bg-white text-ink">
        <div className="ab-wrap">
          <h2 className="ab-h2 ab-stand-h2">{t.rich('standH2', marker('text-red'))}</h2>
          <StandPanels items={stand} />
        </div>
      </section>
      <EdgeZigzag top="white" bottom="yellow" line="ink" />

      {/* 5. Numbers: the facts panel */}
      <section className="ab-numbers on-yellow bg-yellow text-ink" aria-labelledby="numbers-h2">
        <div className="ab-wrap">
          <div className="ab-facts">
            <h2 id="numbers-h2" className="ab-facts-h2">
              {t('numbersH2')}
            </h2>
            <ul className="ab-nums" data-reveal-stagger="up">
              {numbers.map((n) => (
                <li key={n.label}>
                  {n.value ? (
                    <>
                      <span className="ab-num-value" dir="ltr">
                        {n.value}
                      </span>
                      <span className="ab-num-label">{n.label}</span>
                    </>
                  ) : (
                    <Pending note={n.label} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <EdgeWaves top="yellow" bottom="blue" line="ink" />

      {/* 6–7. Certifications and factory gallery stay off until supplied */}
      {site.flags.showCerts && (
        <section className="on-light bg-cream section-pad text-ink">
          <div className="ab-wrap">
            <h2 className="type-h2">{t('certsH2')}</h2>
          </div>
        </section>
      )}

      {/* 8. Company details: a ruled ticket */}
      <section className="ab-details on-blue bg-blue">
        <div className="ab-wrap">
          <div className="ab-doc" data-reveal="up">
            <span className="ab-ticket ab-doc-cut" aria-hidden>
              <i />
            </span>
            <div className="ab-doc-main">
              <p className="ab-label ab-doc-label">
                <span dir="ltr">{site.legalName}</span>
              </p>
              <h2 className="ab-h2 ab-doc-h2">{t.rich('detailsH2', marker('text-red'))}</h2>
              <dl className="ab-rows">
                {details.map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd>
                      {r.confirmed ? (
                        <bdi>{r.value}</bdi>
                      ) : r.placeholder ? (
                        <Placeholder note={r.note}>{r.value}</Placeholder>
                      ) : (
                        <Pending note={r.note}>{r.value ?? '—'}</Pending>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="ab-doc-stub" aria-hidden>
              <span className="ab-doc-since">
                <span className="ab-label">{t('since')}</span>
                <span className="ab-doc-year" dir="ltr">
                  {site.founded}
                </span>
              </span>
              <PopArt name="aloom/hardhat" ratio={513 / 900} sizes="160px" className="ab-doc-aloom" />
            </div>
          </div>
        </div>
      </section>
      <EdgeScallop top="blue" bottom="pink" line="ink" />

      {/* 9. CTA: the crowd */}
      <section className="ab-cta on-light bg-pink text-ink">
        <div className="ab-wrap">
          <h2 className="ab-h2 ab-cta-h2">{t.rich('ctaH2', marker('text-blue'))}</h2>
          <div className="ab-cta-row">
            <Ticket href="/products" size="lg" fill="yellow" ink="blue" stroke="ink" className="ab-cta-ticket">
              {tc('browseProducts')}
            </Ticket>
            <Ticket href="/contact" size="lg" fill="blue" ink="yellow" stroke="ink" className="ab-cta-ticket">
              {tc('contactUs')}
            </Ticket>
          </div>
        </div>
        <PopArt name="about/crowd" ratio={1600 / 681} sizes="(min-width:1280px) 1200px, 100vw" className="ab-crowd" />
      </section>
    </>
  );
}
