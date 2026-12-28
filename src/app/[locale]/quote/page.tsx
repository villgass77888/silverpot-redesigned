import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { QuotePage } from '@/components/quote/QuotePage';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { categories } from '@/data/categories';
import { products } from '@/data/products';
import { toCard } from '@/lib/catalog';
import { tx } from '@/lib/l10n';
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
  // The empty state offers the three families, each with its own product cutout.
  const families = categories.map((c) => {
    const p = products.find((x) => x.id === c.heroProductId);
    return {
      href: `/products/${c.slug}`,
      name: tx(c.shortName, locale),
      line: tx(c.tagline, locale),
      tone: c.tone,
      image: p ? (toCard(p, locale).image?.src ?? null) : null,
    };
  });
  return (
    <section className="on-light bg-sky text-ink" data-reveal-skip>
      <div className="shell ip-wrap pt-7 pb-20 md:pt-9 lg:pb-32">
        <Breadcrumbs items={[{ name: t('drawerTitle'), path: '/quote' }]} />
        <QuotePage
          families={families}
          turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || undefined}
          responseTimeHours={site.responseTimeHours}
        />
      </div>
    </section>
  );
}
