import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Catalogue } from '@/components/catalogue/Catalogue';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema, itemListSchema } from '@/components/seo/schemas';
import { Button } from '@/components/primitives/Button';
import { FactsBox, type FactRow } from '@/components/catalogue/FactsBox';
import { EdgeWaves } from '@/components/pop/Edges';
import { Marker } from '@/components/pop/Shapes';
import { richTags } from '@/components/primitives/Pending';
import { FaqAccordion } from '@/components/primitives/FaqAccordion';
import { categories, categoryBySlug, isCategorySlug } from '@/data/categories';
import { productsIn } from '@/data/products';
import { familyFaqIds } from '@/data/faq';
import { toCard } from '@/lib/catalog';
import { faqEntries, faqSchemaItems } from '@/lib/faq';
import { tx } from '@/lib/l10n';
import { pageMetadata } from '@/lib/seo';
import { FooterBand } from '@/components/catalogue/FooterBand';

// Only the known families/products exist: anything else is a real 404 (not a soft 200).
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => categories.map((c) => ({ locale, category: c.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale, category } = await params;
  if (!isCategorySlug(category)) return {};
  const t = await getTranslations({ locale, namespace: `meta.${category}` });
  return pageMetadata({
    locale,
    path: `/products/${category}`,
    title: t('title'),
    description: t('description'),
  });
}

/** Marker colour per header tone. */
const MARKER = {
  containers: '[&_.marker-word]:text-red',
  platters: '[&_.marker-word]:text-yellow',
  foil: '[&_.marker-word]:text-yellow',
} as const;

/** Category pages: the catalogue with the family pre-selected, intro, family FAQ. */
export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}) {
  const { locale, category } = await params;
  if (!isCategorySlug(category)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('catalogue');
  const tc = await getTranslations('common');
  const cat = categoryBySlug.get(category)!;
  const list = productsIn(category);
  const items = list.map((p) => toCard(p, locale));
  const faqIds = familyFaqIds[category];
  const faqItems = faqEntries(faqIds, locale);
  const schemaFaqs = faqSchemaItems(faqIds);
  const tp = await getTranslations('product');
  const count =
    category === 'foil' ? tc('productsCount', { count: list.length }) : tc('modelsCount', { count: list.length });
  const foilSub = (st: string) => list.filter((p) => p.subtype === st);
  const sqft = foilSub('household-roll').flatMap((p) => (p.specs.rollLengths.value ?? []).map((l) => l.value));
  // True values only (src/data): counts, lids, compartments, widths, lengths, material, Ajman.
  const facts: Record<typeof category, FactRow[]> = {
    containers: [
      { label: t('facts.range'), value: count },
      { label: tp('lid'), value: tp('lidIncluded') },
      { label: t('facts.trays'), value: t('facts.traysValue') },
      { label: t('facts.specialty'), value: t('facts.broast') },
    ],
    platters: [
      { label: t('facts.range'), value: count },
      { label: t('facts.shape'), value: t('facts.oval') },
      { label: t('facts.use'), value: t('facts.platterUse') },
      { label: t('facts.supplied'), value: t('facts.byCarton') },
    ],
    foil: [
      { label: t('facts.range'), value: count },
      { label: t('facts.widths'), value: <bdi>{t('facts.widthsValue')}</bdi> },
      {
        label: t('facts.household'),
        value: <bdi>{t('facts.householdValue', { min: Math.min(...sqft), max: Math.max(...sqft) })}</bdi>,
      },
      { label: t('facts.catering'), value: <bdi>{t('facts.cateringValue')}</bdi> },
      { label: t('facts.promo'), value: foilSub('promo-pack').length },
    ],
  };
  const rich = { m: (chunks: React.ReactNode) => <Marker>{chunks}</Marker> };

  return (
    <>
      <JsonLd data={itemListSchema(locale, list)} />
      {schemaFaqs.length > 0 && <JsonLd data={faqSchema(locale, schemaFaqs)} />}
      <Catalogue
        items={items}
        fixedFamily={category}
        headerTone={cat.tone}
        next={faqItems.length > 0 ? 'white' : 'blue'}
        aside={
          <FactsBox
            title={t('facts.familyTitle')}
            rows={[...facts[category], { label: tp('material'), value: tp('aluminium') }]}
            foot={t('facts.foot')}
          />
        }
        header={
          <>
            <Breadcrumbs
              items={[
                { name: tc('products'), path: '/products' },
                { name: tx(cat.shortName, locale), path: `/products/${category}` },
              ]}
              className="mb-6"
            />
            <h1 className={`cat-h1 max-w-[16ch] ${MARKER[category]}`}>{t.rich(`${category}.h1`, rich)}</h1>
            <p className="cat-intro">
              {t(`${category}.intro`)}
              {category === 'platters' && <> {t.rich('platters.lidsTemp', richTags())}</>}
            </p>
            <p className="mt-6 flex flex-wrap gap-x-4 gap-y-3">
              <Button href="/size-finder" variant={cat.tone === 'yellow' ? 'blue' : 'yellow'} shape="ticket" size="sm">
                {t('finderLink')}
              </Button>
              <Button href="/wholesale" variant="secondary" shape="ticket" size="sm">
                {t('wholesaleLink')}
              </Button>
            </p>
          </>
        }
      />
      {faqItems.length > 0 && (
        <>
          <section className="on-light bg-white py-16 text-ink lg:py-28">
            <div className="shell grid gap-10 lg:grid-cols-12">
              <h2 className="pd-section-title lg:col-span-4 [&_.marker-word]:text-red">{t.rich('familyFaq', rich)}</h2>
              <FaqAccordion items={faqItems} className="lg:col-span-8" />
            </div>
          </section>
          <EdgeWaves top="white" bottom="blue" line="blue" />
        </>
      )}
      <FooterBand label={t('footerBand')} cta={tc('chatWhatsApp')} />
    </>
  );
}
