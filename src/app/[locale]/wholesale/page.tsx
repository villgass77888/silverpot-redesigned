import type { Metadata } from 'next';
import { getLocale, getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { LeadForm } from '@/components/forms/LeadForm';
import { IconPhone } from '@/components/icons';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageHead, Slip } from '@/components/pages/PageHead';
import { PopArt, PopFilm } from '@/components/pop/Art';
import { EdgeScallop, EdgeZigzag } from '@/components/pop/Edges';
import { Button } from '@/components/primitives/Button';
import { DataPlate } from '@/components/primitives/DataPlate';
import { Pending, Placeholder, richTags } from '@/components/primitives/Pending';
import { segments } from '@/data/segments';
import { site, telHref } from '@/data/site';
import { tx } from '@/lib/l10n';
import { SHOW_UNCONFIRMED } from '@/lib/review-mode';
import { pageMetadata } from '@/lib/seo';
import { waHref } from '@/lib/whatsapp';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.wholesale' });
  return pageMetadata({ locale, path: '/wholesale', title: t('title'), description: t('description') });
}

/** Terms at a glance (§7.6-4): every value [CONFIRM]; production hides it until ≥ 3 are confirmed. */
const TERMS: { key: 'moq' | 'lead' | 'areas' | 'payment' | 'samples'; value: string | null }[] = [
  { key: 'moq', value: null },
  { key: 'lead', value: null },
  { key: 'areas', value: null },
  { key: 'payment', value: null },
  { key: 'samples', value: null },
];

const STEPS = ['1', '2', '3', '4'] as const;

/** Wholesale (§7.6). */
export default async function WholesalePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('wholesale');
  const tc = await getTranslations('common');
  const tn = await getTranslations('nav');
  const ts = await getTranslations('home.bulk.slip');
  const loc = await getLocale();
  const confirmedTerms = TERMS.filter((x) => x.value).length;
  const showTerms = site.flags.showWholesaleTerms || confirmedTerms >= 3 || SHOW_UNCONFIRMED;
  const supply = segments.filter(
    (s) => s.wholesaleLine && (s.confirmed || s.placeholder || SHOW_UNCONFIRMED),
  );

  return (
    <>
      {/* 1. Head: what we do, and the two ways to order, on the first screen */}
      <PageHead
        className="on-yellow bg-orange"
        crumbs={<Breadcrumbs items={[{ name: tn('wholesale'), path: '/wholesale' }]} />}
        title={t('h1')}
        mark={t('h1Mark')}
        markClassName="text-blue"
        sub={t.rich('sub', richTags())}
        aside={
          <div className="ip-art">
            <PopFilm name="bulk/stride" ratio={16 / 9} className="w-full" />
          </div>
        }
      >
        <div className="ip-actions">
          <Button href="#quote" size="lg">
            {t('send')}
          </Button>
          <Button href={waHref()} variant="whatsapp" size="lg" track="whatsapp_click" trackLocation="wholesale">
            {tc('chatWhatsApp')}
          </Button>
        </div>
      </PageHead>
      <EdgeScallop top="orange" bottom="cream" line="ink" />

      {/* 2. How ordering works: a real sequence, on one label */}
      <section className="on-light bg-cream text-ink">
        <div className="shell ip-wrap ip-pad">
          <div className="ip-ruled">
            <h2 className="ip-h2">{t('howH2')}</h2>
            <p>{t('subB')}</p>
          </div>
          <ol className="ip-steps">
            {STEPS.map((n) => (
              <li key={n}>
                <span className="ip-step-n" aria-hidden dir="ltr">
                  {n}
                </span>
                <h3>{t(`steps.${n}.title`)}</h3>
                <p>{t.rich(`steps.${n}.body`, richTags())}</p>
                {n === '1' && (
                  <Link href="/products" className="ip-link">
                    {tc('browseProducts')}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>
      <EdgeZigzag top="cream" bottom="white" line="ink" />

      {/* 3. Who we supply */}
      <section className="on-light bg-white text-ink">
        <div className="shell ip-wrap ip-pad">
          <div className="ip-ruled">
            <h2 className="ip-h2">{t('whoH2')}</h2>
          </div>
          <ul className="ip-who" data-reveal-stagger="up">
            {supply.map((s) => (
              <li key={s.id}>
                <div className="ip-who-field">
                  <PopArt name={`seg/${s.id}`} ratio={1.33} sizes="(min-width:768px) 28vw, 44vw" />
                </div>
                <div className="ip-who-text">
                  <h3>{tx(s.label, loc)}</h3>
                  <p>
                    {tx(s.wholesaleLine, loc)}
                    {!s.confirmed &&
                      (s.placeholder ? (
                        <Placeholder note={s.note} className="mt-2" />
                      ) : (
                        <Pending note={s.note} className="mt-2" />
                      ))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Terms at a glance */}
      {showTerms && (
        <section className="on-light bg-white pb-24 text-ink">
          <div className="shell ip-wrap grid gap-8 lg:grid-cols-12">
            <h2 className="ip-h2 lg:col-span-5">{t('termsH2')}</h2>
            <DataPlate
              className="lg:col-span-7"
              rows={TERMS.map((x) => ({
                label: t(`terms.${x.key}`),
                value: x.value,
                confirmed: !!x.value,
                note: t(`terms.${x.key}`),
              }))}
            />
          </div>
        </section>
      )}

      {/* 5. Private label (flag off) */}
      {site.flags.privateLabel && (
        <section className="on-light bg-pink section-pad text-ink">
          <div className="shell">
            <h2 className="ip-h2 text-center">{t('privateH2')}</h2>
          </div>
        </section>
      )}

      {/* 6. Quote / distributor form: the order slip */}
      <EdgeScallop top="white" bottom="yellow" line="ink" />
      <section id="quote" className="on-yellow scroll-mt-16 bg-yellow text-ink" data-reveal-skip>
        <div className="shell ip-wrap ip-pad ip-order">
          <div className="ip-order-side">
            <h2 className="ip-h2">{t('formH2')}</h2>
            <p className="ip-sub">{t.rich('steps.3.body', richTags())}</p>
            <p className="mt-7 font-bold">{t('talk')}</p>
            <div className="ip-actions !mt-3">
              <Button href={waHref()} variant="whatsapp" track="whatsapp_click" trackLocation="wholesale-form">
                {tc('chatWhatsApp')}
              </Button>
            </div>
            <a
              href={telHref(site.phones.landline.e164)}
              className="ip-link mt-2"
              data-track="call_click"
              data-track-location="wholesale-form"
            >
              <IconPhone size={18} />
              <bdi dir="ltr">{site.phones.landline.display}</bdi>
            </a>
          </div>
          <Slip title={<p className="ip-slip-title">{ts('title')}</p>} from={ts('from')}>
            <LeadForm
              mode="wholesale"
              turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || undefined}
              responseTimeHours={site.responseTimeHours}
            />
          </Slip>
        </div>
      </section>
    </>
  );
}
