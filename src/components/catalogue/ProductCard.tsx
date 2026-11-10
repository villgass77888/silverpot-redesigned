import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { CardProduct } from '@/lib/catalog';
import { cn } from '@/lib/cn';
import { Sticker } from '../primitives/Sticker';
import { Pending, Placeholder } from '../primitives/Pending';
import { AddToQuote } from '../quote/AddToQuote';
import { PhotoComingSoon } from './PhotoComingSoon';

export const CARD_SIZES = '(min-width:1280px) 280px, (min-width:768px) 30vw, 46vw';

/**
 * ProductCard (references/ (3).jpeg, second drawing; v2 calm label): photo on white, one small
 * retro oval for the family (plus one for compartments or broast), offset colour slab, and an
 * inset family-coloured box ruled into: plain name / small "Model 8325" + one true fact / Add to
 * quote. One stretched link; Add to quote is the only nested control.
 */
export function ProductCard({
  product: p,
  priority,
  className,
}: {
  product: CardProduct;
  priority?: boolean;
  className?: string;
}) {
  const t = useTranslations('product');
  const extra = p.compartmentSticker
    ? t('compartmentSticker', { count: p.compartmentSticker })
    : p.subtype === 'specialty'
      ? t('broast')
      : null;
  const length = p.rollLengths
    .map((l) => (l.unit === 'm' ? t('m', { n: l.value }) : t('sqft', { n: l.value })))
    .join(' / ');
  // Left cell: the code (containers, platters) or the roll width (foil). Right cell: one more true fact.
  const left = p.code
    ? { k: t('model'), v: <bdi dir="ltr">{p.code}</bdi> }
    : p.rollWidth
      ? { k: t('rollWidth'), v: <bdi>{t('cm', { n: p.rollWidth })}</bdi> }
      : null;
  const right =
    p.category === 'containers' && p.lidIncluded
      ? { k: t('lid'), v: t('lidIncluded') }
      : p.category === 'foil' && length
        ? { k: t('rollLength'), v: <bdi>{length}</bdi> }
        : p.category === 'platters'
          ? { k: t('family'), v: p.familyShort }
          : null;
  const name = p.namePending ? (
    <Pending>{p.name}</Pending>
  ) : p.namePlaceholder ? (
    <Placeholder>{p.name}</Placeholder>
  ) : (
    p.name
  );
  return (
    <div className={cn('pc-wrap', className)}>
      <article className={cn('pc group/card', `pc--${p.category}`)}>
        <div className="pc-photo">
          {p.image ? (
            <Image
              src={p.image.src}
              alt={p.image.alt}
              fill
              sizes={CARD_SIZES}
              quality={78}
              priority={priority}
              placeholder={p.image.blur ? 'blur' : 'empty'}
              blurDataURL={p.image.blur}
              className="pc-img"
            />
          ) : (
            <PhotoComingSoon category={p.category} compact />
          )}
        </div>
        <div className="pc-stickers">
          <Sticker shape="oval" tone="white" rotate={-4} className="pc-sticker">
            {p.familyShort}
          </Sticker>
          {extra && (
            <Sticker shape="oval" tone="red" rotate={3} className="pc-sticker pc-sticker--extra">
              {extra}
            </Sticker>
          )}
        </div>

        <div className="pc-box">
          <h3 className="pc-name">
            <Link href={p.href} className="card-link pc-link">
              <span className="pc-name-text">{name}</span>
              {/* The code is in the ruled row below; screen readers get it with the name. */}
              {p.code && <span className="sr-only">{`, ${t('model')} ${p.code}`}</span>}
            </Link>
          </h3>
          {(left || right) && (
            <dl className="pc-meta">
              {left && (
                <div className="pc-cell">
                  <dt>{left.k}</dt>
                  <dd className={p.code ? 'pc-code' : undefined}>{left.v}</dd>
                </div>
              )}
              {right && (
                <div className="pc-cell">
                  <dt>{right.k}</dt>
                  <dd>{right.v}</dd>
                </div>
              )}
            </dl>
          )}
          <AddToQuote
            productId={p.id}
            code={p.code}
            name={p.name}
            source="card"
            thumb={p.image?.src}
            bare
            className="pc-add"
          />
        </div>
      </article>
    </div>
  );
}
