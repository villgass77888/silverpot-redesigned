import { useLocale, useTranslations } from 'next-intl';
import { teaserFoods } from '@/data/usecases';
import { tx } from '@/lib/l10n';
import { faqEntries, homeTeaserIds } from '@/lib/faq';
import { SeamZigzag } from '../pop/Edges';
import { PopArt } from '../pop/Art';
import { Burst, Ticket } from '../pop/Shapes';
import { richTags } from '../primitives/Pending';
import { FaqAccordion } from '../primitives/FaqAccordion';
import { markerTags, popTags } from './bits';

export { WhoWePackFor } from './Segments';

/* H7 Size finder teaser: reference (2).png */
const FOOD_TILTS = [-6, 7, 5, -4, 9, -7, -3, 6];

export function FinderTeaser() {
  const t = useTranslations('home.finder');
  const locale = useLocale();
  return (
    <section className="hm-finder lt">
      <div className="hm-finder-red on-red">
        <div aria-hidden className="hm-finder-art">
          <PopArt name="seg/home" sizes="(min-width:1024px) 34vw, 70vw" />
        </div>
        <div className="hm-finder-copy">
          <h2 className="hm-finder-h2">{t.rich('h2', markerTags('text-yellow'))}</h2>
          <p className="hm-finder-body">{t.rich('body', popTags)}</p>
          <p className="hm-finder-more">{t.rich('poster', popTags)}</p>
        </div>
      </div>
      <SeamZigzag fill="red" className="hm-seam" />
      <div className="hm-finder-white on-light">
        <p id="finder-chips" className="hm-finder-q">
          {t.rich('chipsLabel', markerTags('text-red'))}
        </p>
        <ul className="hm-foods" aria-labelledby="finder-chips" data-reveal-stagger="stamp">
          {teaserFoods.map((f, i) => {
            // Ticket, burst / burst, ticket / ticket, burst … so no neighbour shares a shape.
            const ticket = (i + (i >> 1)) % 2 === 0;
            const shape = {
              href: `/size-finder?food=${f.id}`,
              tilt: FOOD_TILTS[i % FOOD_TILTS.length],
            };
            return (
              <li key={f.id}>
                {ticket ? (
                  <Ticket {...shape} fill="yellow" ink="blue" className="hm-food hm-food--ticket">
                    {tx(f.label, locale)}
                  </Ticket>
                ) : (
                  <Burst {...shape} fill="blue" ink="yellow" seed={i + 2} className="hm-food hm-food--burst">
                    {tx(f.label, locale)}
                  </Burst>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Star of the ring, drawn between the words. */
const STAR = 'M0-10 2.9-3.1 10.2-2.6 4.6 2.2 6.4 9.4 0 5.4-6.4 9.4-4.6 2.2-10.2-2.6-2.9-3.1Z';

/* H9 Use once. Recycle forever.: the brandbook's platter with the words going round it. */
export function RecycleBand() {
  const t = useTranslations('home.recycle');
  const locale = useLocale();
  const steps = ['left', 'right', 'colA', 'colB'] as const;
  return (
    <section className="hm-recycle lt on-blue relative overflow-clip bg-blue text-white">
      <div className="shell hm-narrow">
        <div className="rc-top">
          <div>
            <h2 className="rc-h2">{t.rich('h2', markerTags('text-yellow'))}</h2>
            <p className="rc-lead">{t.rich('lead', popTags)}</p>
            <p className="rc-body">{t.rich('body', popTags)}</p>
            <Ticket href="/sustainability" fill="yellow" ink="ink" stroke="ink" size="md" className="rc-cta">
              {t('cta')}
            </Ticket>
          </div>
          <div aria-hidden className="rc-ring" data-reveal-skip>
            <svg viewBox="0 0 600 600" focusable="false" className="rc-words">
              {locale === 'ar' ? (
                Array.from({ length: 12 }, (_, i) => (
                  <path key={i} d={STAR} transform={`rotate(${i * 30} 300 300) translate(300 46) scale(2.1)`} fill={i % 2 ? 'var(--color-white)' : 'var(--color-yellow)'} />
                ))
              ) : (
                <>
                  <defs>
                    <path id="rc-circle" d="M300 300m-236 0a236 236 0 1 1 472 0a236 236 0 1 1-472 0" />
                  </defs>
                  <text className="rc-word">
                    <textPath href="#rc-circle" startOffset="0" textLength="1440" lengthAdjust="spacing">
                      <tspan>USE ONCE</tspan>
                      <tspan className="rc-star"> ★ </tspan>
                      <tspan className="rc-word-b">RECYCLE FOREVER</tspan>
                      <tspan className="rc-star"> ★ </tspan>
                    </textPath>
                  </text>
                </>
              )}
            </svg>
            <PopArt name="tray/platter" className="rc-platter" sizes="(min-width:1024px) 380px, 60vw" />
          </div>
        </div>

        <h3 className="rc-steps-h">{t('steps')}</h3>
        <ol className="rc-steps" data-reveal-stagger="up">
          {steps.map((k, i) => (
            <li key={k}>
              <span aria-hidden className="rc-n" dir="ltr">
                {i + 1}
              </span>
              <p>{t.rich(k, popTags)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* H10 Why order from the factory?: four factory tags hanging from one cord, one reason each. */
export function WhyFactory() {
  const t = useTranslations('home.why');
  const tags = [
    { k: 'factory', art: 'tray/plain', tone: 'red', body: t('factory.body') },
    {
      k: 'delivered',
      art: 'seg/hotels',
      tone: 'yellow',
      body: t.rich('delivered.body', richTags(t('delivered.note'))),
    },
    { k: 'bulk', art: 'seg/distributors', tone: 'blue', body: t.rich('bulk.body', richTags()) },
    { k: 'people', art: 'seg/caterers', tone: 'orange', body: t('people.body') },
  ] as const;
  return (
    <section className="hm-why lt on-light relative overflow-clip bg-pink text-ink">
      <div className="hm-narrow shell">
        <div className="hm-why-head">
          <h2 className="type-display">{t.rich('h2', markerTags('text-red'))}</h2>
          <p className="hm-head-sub">{t('aside')}</p>
        </div>
        <ul className="hm-tags" data-reveal-stagger="up">
          {tags.map((r) => (
            <li key={r.k} className={`hm-tag hm-tag--${r.tone}`}>
              <div className="hm-tag-swing">
                <div className="hm-tag-slab">
                  <div className="hm-tag-card">
                    <div className="hm-tag-field">
                      <span aria-hidden className="hm-tag-eye" />
                      <span aria-hidden className={`hm-tag-art hm-tag-art--${r.k}`}>
                        <PopArt name={r.art} ratio={1.2} sizes="(min-width:1024px) 280px, 160px" />
                      </span>
                    </div>
                    <div className="hm-tag-text">
                      <h3>{t(`${r.k}.title`)}</h3>
                      <p>{r.body}</p>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* H12 Quick answers: title and a cook on the start side, the accordion on the end side. */
export function QuickAnswers() {
  const t = useTranslations('home.faq');
  const locale = useLocale();
  const items = faqEntries(homeTeaserIds, locale);
  return (
    <section className="hm-faq lt on-light relative overflow-clip bg-white text-ink">
      <div className="hm-narrow hm-faq-grid shell">
        <div className="hm-faq-side">
          <h2 className="type-display">{t.rich('h2', markerTags('text-red'))}</h2>
          <p className="hm-faq-cap">{t.rich('side', popTags)}</p>
          <div aria-hidden className="hm-faq-figure" data-reveal-skip>
            <PopArt name="seg/bakeries" className="hm-faq-art" sizes="(min-width:1024px) 320px, 40vw" />
          </div>
          <Ticket href="/faq" fill="yellow" ink="blue" stroke="ink" size="md" className="hm-faq-all">
            {t('all')}
          </Ticket>
        </div>
        <FaqAccordion items={items} />
      </div>
    </section>
  );
}
