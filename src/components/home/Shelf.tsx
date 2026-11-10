import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { categories, categoryCount } from '@/data/categories';
import { productById, products, productsIn } from '@/data/products';
import { site } from '@/data/site';
import type { CategorySlug } from '@/data/types';
import { tx } from '@/lib/l10n';
import { toCard } from '@/lib/catalog';
import { CategoryTile, type FamilySpec } from '../catalogue/CategoryTile';
import { EdgeScallop, EdgeTorn } from '../pop/Edges';
import { Marker, Ticket, type PopColor } from '../pop/Shapes';
import { FeaturedRail } from './FeaturedRail';
import { richTags } from '../primitives/Pending';

const marker = { m: (chunks: ReactNode) => <Marker>{chunks}</Marker> };

/** Reference (5): the seam card on yellow and sky, the panel card on red; blue slabs throughout. */
const LOOK: Record<CategorySlug, { variant: 'seam' | 'panel'; colour: PopColor; slab: PopColor }> = {
  containers: { variant: 'seam', colour: 'yellow', slab: 'blue' },
  platters: { variant: 'panel', colour: 'red', slab: 'blue' },
  foil: { variant: 'seam', colour: 'sky', slab: 'blue' },
};

/** Everything on a family card comes from the catalogue data: counts, compartments, widths, lengths. */
function useFamilySpecs(): Record<CategorySlug, FamilySpec> {
  const t = useTranslations('home.families');
  const foil = productsIn('foil');
  const sub = (s: string) => foil.filter((p) => p.subtype === s);
  const lengths = sub('household-roll').flatMap((p) => (p.specs.rollLengths.value ?? []).map((l) => l.value));
  const mid = (slug: CategorySlug) => ({ value: t(`${slug}.midValue`), unit: t(`${slug}.midUnit`) });
  return {
    containers: {
      a: { title: t('containers.aTitle'), text: t('containers.aText') },
      mid: mid('containers'),
      b: { title: t('containers.bTitle'), text: t('containers.bText') },
    },
    platters: {
      a: { title: t('platters.aTitle'), text: t('platters.aText') },
      mid: mid('platters'),
      b: { title: t('platters.bTitle'), text: t('platters.bText') },
    },
    foil: {
      a: {
        title: t('foil.aTitle', { count: sub('household-roll').length }),
        text: t('foil.aText', { min: Math.min(...lengths), max: Math.max(...lengths) }),
      },
      mid: mid('foil'),
      b: {
        title: t('foil.bTitle', { count: sub('catering-roll').length }),
        text: t('foil.bText', { count: sub('promo-pack').length }),
      },
    },
  };
}

/* H5: Pick your family */
export function Families() {
  const t = useTranslations('home.families');
  const tc = useTranslations('common');
  const locale = useLocale();
  const specs = useFamilySpecs();
  return (
    <>
      <section className="on-light relative overflow-x-clip bg-white py-20 text-ink lg:py-32">
        <div className="shell">
          <h2 className="text-center type-h2 [&_.marker-word]:text-red">{t.rich('h2', marker)}</h2>
          <div className="fam-grid" data-reveal-stagger="deal">
            {categories.map((c, i) => {
              const img = productById.get(c.heroProductId)!.images[0];
              const count = categoryCount(c.slug);
              return (
                <CategoryTile
                  key={c.slug}
                  index={i}
                  slug={c.slug}
                  {...LOOK[c.slug]}
                  title={t(`${c.slug}.name`)}
                  line={t(`${c.slug}.line`)}
                  spec={specs[c.slug]}
                  countLabel={
                    c.slug === 'foil' ? tc('productsCount', { count }) : tc('modelsCount', { count })
                  }
                  image={img ? { src: img.src, alt: tx(img.alt, locale) } : null}
                />
              );
            })}
          </div>
        </div>
      </section>
      <EdgeScallop top="white" bottom="mint" line="ink" />
    </>
  );
}

/* H6: Start with these */
export function Featured() {
  const t = useTranslations('home.featured');
  const locale = useLocale();
  const items = products.filter((p) => p.featured).map((p) => toCard(p, locale));
  return (
    <section className="on-light relative overflow-x-clip bg-mint pt-20 text-ink lg:pt-28">
      <div className="shell pb-20 lg:pb-28">
        <div className="feat-head">
          <h2 className="type-h2 [&_.marker-word]:text-blue">{t.rich('h2', marker)}</h2>
          <p className="feat-sub">
            {site.bestsellersConfirmed ? t('sub') : t.rich('subSafe', richTags())}
          </p>
          <p className="feat-count" aria-hidden>
            {t('picks', { count: items.length })}
          </p>
        </div>
        <div className="mt-10 lg:mt-12">
          <FeaturedRail
            items={items}
            action={
              <Ticket href="/products" fill="yellow" ink="ink" stroke="ink" size="sm">
                {t('seeAll', { count: products.length })}
              </Ticket>
            }
          />
        </div>
      </div>
      <EdgeTorn top="mint" bottom="red" line="ink" />
    </section>
  );
}
