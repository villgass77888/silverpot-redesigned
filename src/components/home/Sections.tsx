import { useLocale, useTranslations } from 'next-intl';
import { teaserFoods } from '@/data/usecases';
import { tx } from '@/lib/l10n';
import { faqEntries, homeTeaserIds } from '@/lib/faq';
import { EdgeTorn, EdgeWaves, EdgeZigzag, RuleZigzag, SeamZigzag } from '../pop/Edges';
import { PopArt } from '../pop/Art';
import { Burst, Ticket, YearTab } from '../pop/Shapes';
import { richTags } from '../primitives/Pending';
import { FaqAccordion } from '../primitives/FaqAccordion';
import { RecycleStage } from './RecycleStage';
import { SideCaption, markerTags, popTags } from './bits';

export { WhoWePackFor } from './Segments';

/* H7 Size finder teaser: reference (2).png */
const FOOD_TILTS = [-6, 7, 5, -4, 9, -7, -3, 6];

export function FinderTeaser() {
  const t = useTranslations('home.finder');
  const locale = useLocale();
  return (
    <section className="hm-finder marker-brush">
      <div className="hm-finder-red on-red">
        <p className="hm-corner hm-finder-corner">{t.rich('corner', popTags)}</p>
        <div className="hm-finder-top">
          <h2 className="hm-finder-h2">{t.rich('h2', markerTags('text-yellow'))}</h2>
          <div className="hm-subs">
            <p>{t.rich('subA', popTags)}</p>
            <YearTab ink="white" top={t('yearTop')} year="1997" />
            <p>{t.rich('subB', popTags)}</p>
          </div>
        </div>
        <RuleZigzag color="yellow" className="hm-finder-rule" />
        <p className="hm-finder-poster text-poster">
          {t.rich('body', popTags)} {t.rich('poster', popTags)}
        </p>
        <SeamZigzag fill="red" line="yellow" className="hm-seam" />
      </div>
      <div className="lg:hidden">
        <EdgeZigzag top="red" bottom="white" line="yellow" />
      </div>
      <div className="hm-finder-white on-light">
        <SideCaption className="hm-finder-side">{t.rich('side', popTags)}</SideCaption>
        <p id="finder-chips" className="hm-finder-q">
          {t.rich('chipsLabel', popTags)}
        </p>
        <RuleZigzag color="ink" className="hm-finder-rule2" />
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
      {/* The edge above ends in red; over the white half it must end in white. The same edge,
          full width (so its teeth line up exactly), clipped to the white column. */}
      <div aria-hidden className="hm-finder-cap">
        <EdgeTorn top="mint" bottom="white" line="ink" />
      </div>
      {/* Into "Who we pack for": the yellow rises over both halves */}
      <div aria-hidden className="hm-finder-foot">
        <EdgeWaves top="none" bottom="yellow" line="ink" />
      </div>
    </section>
  );
}

/* H9 Use once. Recycle forever.: reference (4).png and sketch (4) */
export function RecycleBand() {
  const t = useTranslations('home.recycle');
  const [bubbleA, ...bubbleB] = t('bubble').split(/(?<=\.)\s+/);
  return (
    <section className="hm-recycle">
      <div className="hm-recycle-blue on-blue">
        <p className="hm-corner hm-recycle-corner">{t.rich('corner', popTags)}</p>
        <h2 className="hm-recycle-h2">{t.rich('h2', popTags)}</h2>
        <div className="hm-subs text-yellow">
          <p>
            {bubbleA}
            <br />
            {bubbleB.join(' ')}
          </p>
          <YearTab top={t('yearTop')} year="1997" />
          <p>{t.rich('subB', popTags)}</p>
        </div>
      </div>
      <EdgeWaves top="blue" bottom="yellow" />
      <div className="hm-recycle-yellow on-yellow">
        <div className="hm-recycle-text">
          <p className="hm-recycle-lead text-poster">{t.rich('body', popTags)}</p>
          <div className="hm-recycle-wrap">
            <p className="text-poster">
              <span aria-hidden className="hm-wrap hm-wrap--end" />
              {t.rich('left', popTags)}
            </p>
            <p className="text-poster">
              <span aria-hidden className="hm-wrap hm-wrap--start" />
              {t.rich('right', popTags)}
            </p>
            <Burst
              href="/sustainability"
              fill="white"
              ink="blue"
              tilt={-4}
              spikes={52}
              depth={0.13}
              className="hm-recycle-btn"
            >
              {t('cta')}
            </Burst>
          </div>
          <hr className="hm-rule" />
          <div className="hm-recycle-cols">
            <p className="text-poster">{t.rich('colA', popTags)}</p>
            <p className="text-poster">{t.rich('colB', popTags)}</p>
          </div>
        </div>
      </div>
      <RecycleStage />
    </section>
  );
}

/* H10 Why order from the factory?: four factory tags hanging from one cord, one reason each. */
export function WhyFactory() {
  const t = useTranslations('home.why');
  const tags = [
    { k: 'factory', icon: 'factory', tone: 'yellow', body: t('factory.body') },
    {
      k: 'delivered',
      icon: 'truck',
      tone: 'red',
      body: t.rich('delivered.body', richTags(t('delivered.note'))),
    },
    { k: 'bulk', icon: 'pallet', tone: 'blue', body: t.rich('bulk.body', richTags()) },
    { k: 'people', icon: 'people', tone: 'orange', body: t('people.body') },
  ] as const;
  return (
    <section className="hm-why on-light relative overflow-clip bg-pink text-ink">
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
                      <span aria-hidden className="hm-tag-icon">
                        <PopArt name={`icon/${r.icon}`} ratio={1.2} sizes="160px" />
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

/* H12 Quick answers: title and Aloom on the start side, the accordion on the end side. */
export function QuickAnswers() {
  const t = useTranslations('home.faq');
  const locale = useLocale();
  const items = faqEntries(homeTeaserIds, locale);
  return (
    <section className="hm-faq on-light relative overflow-clip bg-white text-ink">
      <div className="hm-narrow hm-faq-grid shell">
        <div className="hm-faq-side">
          <h2 className="type-display">{t.rich('h2', markerTags('text-red'))}</h2>
          <p className="hm-faq-cap">{t.rich('side', popTags)}</p>
          <div className="hm-faq-figure" data-reveal-skip>
            <p className="hm-faq-note type-hand">{t('aside')}</p>
            <PopArt
              name="aloom/think"
              ratio={0.8}
              className="hm-faq-art"
              sizes="(min-width:1024px) 240px, 40vw"
            />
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
