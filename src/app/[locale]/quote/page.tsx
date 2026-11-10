import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { QuotePage } from '@/components/quote/QuotePage';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Opposing, PosterTitle } from '@/components/pages/Poster';
import { PopArt } from '@/components/pop/Art';
import { Twinkle } from '@/components/pop/Shapes';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/data/site';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.quote' });
  return pageMetadata({
    locale,
    path: '/quote',
    title: t('title'),
    description: t('description'),
    noindex: true,
  });
}

/** Your quote (§7.11). noindex. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('quote');
  return (
    <section className="on-light relative overflow-hidden bg-sky pt-8 pb-28 text-ink md:pt-10 lg:pb-40" data-reveal-skip>
        <div className="shell">
          <Breadcrumbs items={[{ name: t('drawerTitle'), path: '/quote' }]} />
          <div className="relative mt-8 mb-14 lg:mt-10 lg:mb-20">
            <PosterTitle
              text={t('title')}
              mark={t('titleMark')}
              markClassName="text-blue"
              className="mx-auto max-w-[8ch] text-center"
            />
            <Opposing
              className="mx-auto mt-8 max-w-[760px]"
              start={t('pageSubA')}
              tab={<Twinkle className="size-12" fill="yellow" />}
              end={t('pageSubB')}
            />
            <div aria-hidden className="pointer-events-none absolute start-0 -bottom-20 hidden w-[11%] max-w-[155px] lg:block">
              <PopArt name="aloom/stack" ratio={0.7} sizes="160px" priority className="rtl:-scale-x-100" />
            </div>
            <div aria-hidden className="pointer-events-none absolute end-0 -bottom-6 hidden w-[19%] max-w-[270px] lg:block">
              <PopArt name="misc/hands" ratio={1.2} sizes="270px" className="rtl:-scale-x-100" />
            </div>
          </div>
          <QuotePage
            turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || undefined}
            responseTimeHours={site.responseTimeHours}
          />
        </div>
    </section>
  );
}
