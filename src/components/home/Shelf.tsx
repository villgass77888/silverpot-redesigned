import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { categories, categoryCount } from '@/data/categories';
import { products, productsIn } from '@/data/products';
import { site } from '@/data/site';
import type { CategorySlug } from '@/data/types';
import { toCard } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { PopArt } from '../pop/Art';
import { Marker, Ticket } from '../pop/Shapes';
import { FeaturedRail } from './FeaturedRail';
import { richTags } from '../primitives/Pending';
import { markerTags } from './bits';

const marker = { m: (chunks: ReactNode) => <Marker>{chunks}</Marker> };

type Fact = { title: string; text: string };

/** Everything on a family tile comes from the catalogue data: counts, widths, lengths. */
function useFamilyFacts(): Record<CategorySlug, [Fact, Fact]> {
  const t = useTranslations('home.families');
  const foil = productsIn('foil');
  const sub = (s: string) => foil.filter((p) => p.subtype === s);
  const lengths = sub('household-roll').flatMap((p) => (p.specs.rollLengths.value ?? []).map((l) => l.value));
  const plain = (k: 'containers' | 'platters'): [Fact, Fact] => [
    { title: t(`${k}.aTitle`), text: t(`${k}.aText`) },
    { title: t(`${k}.bTitle`), text: t(`${k}.bText`) },
  ];
  return {
    containers: plain('containers'),
    platters: plain('platters'),
    foil: [
      {
        title: t('foil.aTitle', { count: sub('household-roll').length }),
        text: t('foil.aText', { min: Math.min(...lengths), max: Math.max(...lengths) }),
      },
      {
        title: t('foil.bTitle', { count: sub('catering-roll').length }),
        text: t('foil.bText', { count: sub('promo-pack').length }),
      },
    ],
  };
}

/** Flat colour, big real product. The broast box is packed; the platter and the roll stay bare. */
const TILE: Record<CategorySlug, { tone: string; art: string }> = {
  containers: { tone: 'fl--yellow on-yellow', art: 'tray/chicken' },
  platters: { tone: 'fl--red on-red', art: 'tray/platter' },
  foil: { tone: 'fl--blue on-blue', art: 'tray/foil' },
};

/**
 * The shelf: "Light metal. Heavy duty.", the three families as flat colour tiles with the product
 * as big as it goes, then a few places to start.
 */
export function Shelf() {
  const t = useTranslations('home');
  const tc = useTranslations('common');
  const locale = useLocale();
  const facts = useFamilyFacts();
  const items = products.filter((p) => p.featured).map((p) => toCard(p, locale));
  return (
    <section className="hm-shelf lt on-light relative overflow-clip bg-cream text-ink">
      <div className="shell hm-narrow">
        <div className="sh-head">
          <h2 className="sh-h2">{t.rich('bento.h2', markerTags('text-red'))}</h2>
          <div className="sh-intro">
            <p>{t.rich('bento.body', richTags(t('bento.bodyNote')))}</p>
            <p className="sh-count">
              <strong dir="ltr">{products.length}</strong> {t('bento.countLabel')}
            </p>
          </div>
        </div>

        <h3 className="sr-only">{t.rich('families.h2', marker)}</h3>
        <ul className="fl-grid" data-reveal-stagger="up">
          {categories.map((c) => {
            const count = categoryCount(c.slug);
            return (
              <li key={c.slug} className={`fl-item fl-item--${c.slug}`}>
                <Link href={`/products/${c.slug}`} className={cn('fl', TILE[c.slug].tone)}>
                  <span className="fl-copy">
                    <span className="fl-count">
                      {c.slug === 'foil' ? tc('productsCount', { count }) : tc('modelsCount', { count })}
                    </span>
                    <strong className="fl-name">{t(`families.${c.slug}.name`)}</strong>
                    <span className="fl-line">{t(`families.${c.slug}.line`)}</span>
                    <span className="fl-facts">
                      {facts[c.slug].map((f) => (
                        <span key={f.title}>
                          <b>{f.title}</b> {f.text}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span aria-hidden className="fl-art">
                    <PopArt
                      name={TILE[c.slug].art}
                      ratio={2}
                      sizes={c.slug === 'containers' ? '(min-width:900px) 680px, 92vw' : '(min-width:900px) 520px, 92vw'}
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="sh-picks">
          <div className="sh-picks-head">
            <h3 className="type-h2">{t.rich('featured.h2', markerTags('text-blue'))}</h3>
            <p className="feat-sub">
              {site.bestsellersConfirmed ? t('featured.sub') : t.rich('featured.subSafe', richTags())}
            </p>
          </div>
          <FeaturedRail
            items={items}
            action={
              <Ticket href="/products" fill="yellow" ink="ink" stroke="ink" size="sm">
                {t('featured.seeAll', { count: products.length })}
              </Ticket>
            }
          />
        </div>
      </div>
    </section>
  );
}
