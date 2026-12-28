import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import { getProduct, productById, productHref, products } from '@/data/products';
import { categoryBySlug } from '@/data/categories';
import { familyFaqIds } from '@/data/faq';
import { useCaseLabels } from '@/data/usecases';
import { site } from '@/data/site';
import {
  productDescription,
  productName,
  productTagline,
  plainDescription,
  productCopyPending,
  productCopyPlaceholder,
  tx,
  isArDraft,
} from '@/lib/l10n';
import { productDisplayName, toCard } from '@/lib/catalog';
import { faqEntries, faqSchemaItems } from '@/lib/faq';
import { pageMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Gallery } from '@/components/catalogue/Gallery';
import { ProductPurchase } from '@/components/catalogue/ProductPurchase';
import { ProductSpecs } from '@/components/catalogue/ProductSpecs';
import { ProductCard } from '@/components/catalogue/ProductCard';
import { EdgeScallop, EdgeTorn, EdgeWaves, EdgeZigzag } from '@/components/pop/Edges';
import { Marker, type PopColor } from '@/components/pop/Shapes';
import { PopArt } from '@/components/pop/Art';
import { Sticker } from '@/components/primitives/Sticker';
import { StaticChip } from '@/components/primitives/Chip';
import { Pending, Placeholder, ArDraftBadge } from '@/components/primitives/Pending';
import { FaqAccordion } from '@/components/primitives/FaqAccordion';
import { Button } from '@/components/primitives/Button';
import { ViewQuoteButton } from '@/components/quote/QuoteAwareLink';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema, productSchema } from '@/components/seo/schemas';
import { IconDownload } from '@/components/icons';
import { chipClasses } from '@/components/primitives/Chip';
import { cn } from '@/lib/cn';

// Only the known families/products exist: anything else is a real 404 (not a soft 200).
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    products.map((p) => ({ locale, category: p.category, slug: p.slug })),
  );
}

type Params = { params: Promise<{ locale: string; category: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, category, slug } = await params;
  const p = getProduct(category, slug);
  if (!p) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });
  const name = productName(p, locale);
  const full = t('productTitle', { name });
  const title = full.length > 60 && p.seoTitle && locale === 'en' ? p.seoTitle : full;
  const first = plainDescription(p, locale).split(/(?<=\.)\s/)[0];
  let description = `${first} ${t('productSuffix')}`;
  if (description.length > 155) description = description.slice(0, 152).replace(/\s+\S*$/, '') + '…';
  return pageMetadata({ locale, path: productHref(p), title, description });
}

const LOOK: Record<'containers' | 'platters' | 'foil', { field: PopColor; cls: string }> = {
  containers: { field: 'yellow', cls: 'on-yellow bg-yellow text-ink' },
  platters: { field: 'red', cls: 'on-red bg-red text-white' },
  foil: { field: 'sky', cls: 'on-light bg-sky text-ink' },
};

/** Product detail: split poster, then the ruled spec table, pairs, FAQ. */
export default async function ProductPage({ params }: Params) {
  const { locale, category, slug } = await params;
  const p = getProduct(category, slug);
  if (!p) notFound();
  setRequestLocale(locale);
  const t = await getTranslations('product');
  const tc = await getTranslations('common');
  const tcat = await getTranslations('catalogue');
  const cat = categoryBySlug.get(p.category)!;
  const name = productName(p, locale);
  const tagline = productTagline(p, locale);
  const pending = productCopyPending(p);
  const nameTemp = productCopyPlaceholder(p, 'name');
  const taglineTemp = productCopyPlaceholder(p, 'tagline');
  const desc = productDescription(p, locale);
  const faqIds = familyFaqIds[p.category];
  const faqItems = faqEntries(faqIds, locale);
  const schemaFaqs = faqSchemaItems(faqIds);
  const siblings = (p.siblings ?? []).map((id) => productById.get(id)!).filter(Boolean);
  const pairs = (p.pairsWith ?? [])
    .map((id) => productById.get(id))
    .filter((x): x is NonNullable<typeof x> => !!x)
    .slice(0, 3);
  const lengths =
    p.subtype === 'catering-roll'
      ? (p.specs.rollLengths.value ?? []).map((l) => (l.unit === 'm' ? `${l.value} m` : `${l.value} sq ft`))
      : [];
  const images = p.images.map((img) => ({
    src: img.src,
    width: img.width ?? 2000,
    height: img.height ?? 2000,
    alt: tx(img.alt, locale),
    blur: img.blurDataURL,
  }));

  const look = LOOK[p.category];
  const rich = { m: (chunks: React.ReactNode) => <Marker>{chunks}</Marker> };
  const compartments = p.specs.compartments;
  const spiky =
    compartments.value && compartments.value > 1 && (compartments.confirmed || compartments.placeholder)
      ? t('compartmentSticker', { count: compartments.value })
      : p.subtype === 'specialty'
        ? t('broast')
        : null;
  // Plain name first (productDisplayName); the code sits in its own small "Model" cell.
  const display = productDisplayName(p, locale);

  return (
    <>
      <JsonLd data={productSchema(locale, p)} />
      {schemaFaqs.length > 0 && <JsonLd data={faqSchema(locale, schemaFaqs)} />}

      <section className={cn('relative overflow-x-clip pt-6 pb-16 md:pt-10 lg:pb-24', look.cls)}>
        <div className="relative shell">
          <Breadcrumbs
            className="mb-4 md:mb-6"
            items={[
              { name: tc('products'), path: '/products' },
              { name: tx(cat.shortName, locale), path: `/products/${p.category}` },
              { name: p.modelCode ?? name, path: productHref(p) },
            ]}
          />
          <div className="grid items-start gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-x-14">
            <div className="min-w-0 lg:col-span-7">
              <div className="relative lg:sticky lg:top-[calc(var(--header-h)+16px)]">
                <Gallery images={images} code={p.modelCode} name={name} category={p.category} />
              </div>
            </div>

            <div className="pd-panel min-w-0 lg:col-span-5">
              <div className="pd-stickers">
                <Sticker shape="oval" tone="white" rotate={-4}>
                  {tx(cat.shortName, locale)}
                </Sticker>
                {spiky && (
                  <Sticker shape="oval" tone="red" rotate={3}>
                    {spiky}
                  </Sticker>
                )}
              </div>
              <h1 className="pd-title">
                {pending ? (
                  <Pending note={p.fallback?.note}>{display}</Pending>
                ) : nameTemp ? (
                  <Placeholder note={nameTemp}>{display}</Placeholder>
                ) : (
                  display
                )}
                {p.modelCode && <span className="sr-only">{`, ${t('model')} ${p.modelCode}`}</span>}
                <ArDraftBadge show={isArDraft(p.name, locale)} />
              </h1>
              <div className="pd-split">
                <p className="pd-tagline">
                  {taglineTemp ? <Placeholder note={taglineTemp}>{tagline}</Placeholder> : tagline}
                </p>
                {p.modelCode && (
                  <p className="pd-code" aria-hidden>
                    <span>{t('model')}</span>
                    <bdi dir="ltr">{p.modelCode}</bdi>
                  </p>
                )}
              </div>
              <p className="pd-desc">
                {desc.map((seg, i) =>
                  seg.pending ? (
                    <Pending key={i} note={seg.pending}>
                      {seg.text}
                    </Pending>
                  ) : seg.placeholder ? (
                    <Placeholder key={i} note={seg.placeholder}>
                      {seg.text}
                    </Placeholder>
                  ) : (
                    <span key={i}>{seg.text}</span>
                  ),
                )}
              </p>

              {p.goodFor.length > 0 && (
                <div className="pd-row">
                  <p className="mb-3 font-bold">
                    {t('goodFor')} <Placeholder note="Editorial suggestions" />
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {p.goodFor.map((g) => (
                      <li key={g}>
                        <StaticChip>{tx(useCaseLabels[g], locale)}</StaticChip>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {siblings.length > 0 && (
                <nav aria-label={t('variants')} className="pd-row">
                  <p className="mb-3 font-bold">{t('variants')}</p>
                  <div className="flex flex-wrap gap-3">
                    {[p, ...siblings]
                      .sort((x, y) => x.sortKey - y.sortKey)
                      .map((v) => (
                        <Link
                          key={v.id}
                          href={productHref(v)}
                          aria-current={v.id === p.id ? 'page' : undefined}
                          className={chipClasses({ shape: 'ticket', selected: v.id === p.id })}
                        >
                          {v.siblingLabel ? tx(v.siblingLabel, locale) : v.modelCode}
                        </Link>
                      ))}
                  </div>
                </nav>
              )}

              <ProductPurchase
                productId={p.id}
                code={p.modelCode}
                name={name}
                thumb={p.images[0]?.src ?? null}
                lengths={lengths}
              />

              {site.flags.specSheets && (
                <Button href="#" variant="ghost" icon={<IconDownload />} className="mt-4">
                  {t('specSheet')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
      <EdgeZigzag top={look.field} bottom="cream" line="ink" />

      <ProductSpecs product={p} />

      {pairs.length > 0 && (
        <>
          <EdgeScallop top="cream" bottom="mint" line="ink" />
          <section className="on-light bg-mint section-pad text-ink">
            <div className="shell">
              <h2 className="pd-section-title text-center [&_.marker-word]:text-blue">{t.rich('pairs', rich)}</h2>
              <ul
                className="mx-auto mt-10 grid max-w-[920px] grid-cols-2 justify-center gap-x-4 gap-y-8 md:grid-cols-[repeat(auto-fit,minmax(0,270px))] md:gap-x-8 lg:mt-12"
                data-reveal-stagger="deal"
              >
                {pairs.map((x) => (
                  <li key={x.id} className="min-w-0">
                    <ProductCard product={toCard(x, locale)} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}

      {faqItems.length > 0 && (
        <>
          <EdgeTorn top={pairs.length > 0 ? 'mint' : 'cream'} bottom="white" line="ink" />
          <section className="on-light bg-white section-pad text-ink">
            <div className="shell grid gap-10 lg:grid-cols-12">
              <h2 className="pd-section-title lg:col-span-4 [&_.marker-word]:text-red">{tcat.rich('familyFaq', rich)}</h2>
              <FaqAccordion items={faqItems} className="lg:col-span-8" />
            </div>
          </section>
        </>
      )}

      <EdgeWaves top={faqItems.length > 0 ? 'white' : pairs.length > 0 ? 'mint' : 'cream'} bottom="pink" line="ink" />
      <section className="on-light relative overflow-x-clip bg-pink text-ink">
        <div className="shell grid items-end gap-x-10 md:grid-cols-[1fr_auto]">
          <div className="self-center pt-14 pb-6 md:py-24">
            <p className="max-w-[18ch] pd-band-title">{t('bulkBand')}</p>
            <div className="mt-8">
              <ViewQuoteButton />
            </div>
          </div>
          <div className="mx-auto w-28 md:w-36 lg:w-44">
            <PopArt name="aloom/walk" ratio={0.7} sizes="176px" />
          </div>
        </div>
      </section>
    </>
  );
}
