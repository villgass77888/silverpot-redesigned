import { useTranslations } from 'next-intl';
import { richTags } from '../primitives/Pending';
import { PopFilm } from '../pop/Art';
import { products } from '@/data/products';
import { markerTags, popTags } from './bits';

/**
 * H4 "Light metal. Heavy duty." as one premium product label (v2 feedback, Dec 2026):
 * a ruled masthead, the headline and body on the start side, a single focal illustration
 * on a solid disc, and the facts in a ruled strip along the bottom. Hierarchy: headline,
 * then art, then numbers; everything else is small print.
 */
export function Bento() {
  const t = useTranslations('home.bento');
  return (
    <section className="hm-bento on-light relative overflow-clip bg-sky text-ink">
      <div className="shell hm-narrow">
        <article className="bt-label">
          <header className="bt-mast">
            <span>{t.rich('side', popTags)}</span>
            <span dir="ltr" className="bt-mast-est">
              Silverpot · Ajman
            </span>
          </header>

          <div className="bt-main">
            <div className="bt-copy">
              <h2 className="bt-h2">{t.rich('h2', markerTags('text-red'))}</h2>
              <p className="bt-body">{t.rich('body', richTags(t('bodyNote')))}</p>
              <p className="bt-note">{t('note')}</p>
            </div>

            <figure className="bt-art" aria-hidden data-reveal-skip>
              <span className="bt-disc" />
              <PopFilm name="aloom/stack" ratio={1} className="bt-film" />
            </figure>
          </div>

          <dl className="bt-facts">
            <div className="bt-fact">
              <dt>{t('yearLabel')}</dt>
              <dd className="bt-num" dir="ltr">
                1997
              </dd>
            </div>
            <div className="bt-fact">
              <dt>{t('countLabel')}</dt>
              <dd className="bt-num" dir="ltr">
                {products.length}
              </dd>
            </div>
            <div className="bt-fact bt-fact--quip">
              <dt className="sr-only">{t('whiteNote')}</dt>
              <dd>
                <span className="bt-quip">{t('whiteNote')}</span>
                <span className="bt-foot">{t('footnote')}</span>
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
