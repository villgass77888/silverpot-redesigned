import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { getLocale, getTranslations, setRequestLocale } from 'next-intl/server';
import { SlideInMascot } from '@/components/brand/SlideInMascot';
import { LeadForm } from '@/components/forms/LeadForm';
import { IconWhatsApp } from '@/components/icons';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { GiantTicket, Opposing, PosterTitle, StickerLink } from '@/components/pages/Poster';
import { PopArt, PopFilm } from '@/components/pop/Art';
import { EdgeScallop, EdgeTorn, EdgeZigzag } from '@/components/pop/Edges';
import { Burst, Ticket, YearTab, type PopColor } from '@/components/pop/Shapes';
import { StampFrame } from '@/components/pop/StampFrame';
import { DataPlate } from '@/components/primitives/DataPlate';
import { Pending, Placeholder, richTags } from '@/components/primitives/Pending';
import { segments } from '@/data/segments';
import { site } from '@/data/site';
import { cn } from '@/lib/cn';
import { tx } from '@/lib/l10n';
import { SHOW_UNCONFIRMED } from '@/lib/review-mode';
import { pageMetadata } from '@/lib/seo';
import { waHref } from '@/lib/whatsapp';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.wholesale' });
  return pageMetadata({ locale, path: '/wholesale', title: t('title'), description: t('description') });
}

/** Terms at a glance (§7.6-4): every value [CONFIRM]; production hides it until ≥ 3 are confirmed. */
const TERMS: { key: 'moq' | 'lead' | 'areas' | 'payment' | 'samples'; value: string | null }[] = [
  { key: 'moq', value: null },
  { key: 'lead', value: null },
  { key: 'areas', value: null },
  { key: 'payment', value: null },
  { key: 'samples', value: null },
];

/** The four order tickets: paper, resting tilt, where they sit on the dotted route, numeral burst. */
const STEPS: {
  n: '1' | '2' | '3' | '4';
  paper: PopColor;
  tilt: number;
  drop: string;
  burst: PopColor;
  ink: PopColor;
  side: 'start' | 'end';
}[] = [
  { n: '1', paper: 'yellow', tilt: -2.5, drop: 'lg:mt-0', burst: 'red', ink: 'white', side: 'start' },
  { n: '2', paper: 'white', tilt: 1.8, drop: 'lg:mt-24', burst: 'yellow', ink: 'ink', side: 'end' },
  { n: '3', paper: 'pink', tilt: -1.6, drop: 'lg:mt-6', burst: 'white', ink: 'blue', side: 'start' },
  { n: '4', paper: 'orange', tilt: 2.6, drop: 'lg:mt-28', burst: 'yellow', ink: 'ink', side: 'end' },
];
const STAMPS: { fill: PopColor; ink: 'white' | 'ink'; tilt: number }[] = [
  { fill: 'blue', ink: 'white', tilt: -1.8 },
  { fill: 'yellow', ink: 'ink', tilt: 1.4 },
  { fill: 'red', ink: 'white', tilt: -1.1 },
  { fill: 'pink', ink: 'ink', tilt: 2 },
  { fill: 'mint', ink: 'ink', tilt: -2.2 },
  { fill: 'blue', ink: 'white', tilt: 1.2 },
];

/** Wholesale (§7.6). */
export default async function WholesalePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('wholesale');
  const tc = await getTranslations('common');
  const tn = await getTranslations('nav');
  const loc = await getLocale();
  const confirmedTerms = TERMS.filter((x) => x.value).length;
  const showTerms = site.flags.showWholesaleTerms || confirmedTerms >= 3 || SHOW_UNCONFIRMED;
  const supply = segments.filter(
    (s) => s.wholesaleLine && (s.confirmed || s.placeholder || SHOW_UNCONFIRMED),
  );

  return (
    <>
      {/* 1. Hero: the poster */}
      <section className="on-yellow relative overflow-hidden bg-orange text-ink" data-reveal-skip>
        <div
          aria-hidden
          className="sunrays absolute inset-0 [--ray-b:rgb(255_233_59/0.34)] [--ray-x:50%] [--ray-y:104%]"
        />
        <div className="relative shell pt-8 pb-10 md:pt-10 lg:pb-14">
          <Breadcrumbs items={[{ name: tn('wholesale'), path: '/wholesale' }]} />
          <PosterTitle
            text={t('h1')}
            mark={t('h1Mark')}
            markClassName="text-blue"
            className="mx-auto mt-10 max-w-[13ch] text-center md:mt-12"
          />
          <Opposing
            className="mx-auto mt-10 max-w-[1060px] lg:mt-12"
            start={t.rich('sub', richTags())}
            tab={<YearTab top={t('since')} year="1997" color="ink" className="bg-orange" />}
            end={t('subB')}
          />
          <div className="relative mt-10 grid items-end gap-x-6 gap-y-10 md:mt-12 lg:-mb-2 lg:grid-cols-[1fr_auto_1.25fr]">
            <div className="order-3 hidden lg:order-1 lg:block">
              <PopArt name="icon/pallet" ratio={1.2} sizes="300px" className="!w-[min(290px,100%)] -rotate-3" />
            </div>
            <div className="order-1 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-6 lg:order-2 lg:flex-col lg:pb-10">
              <Ticket href="#quote" size="lg" fill="yellow" ink="blue" tilt={-3}>
                {t('send')}
              </Ticket>
              <StickerLink href={waHref()} external track="whatsapp_click" trackLocation="wholesale">
                <Burst fill="blue" ink="yellow" tilt={3} className="!px-[2.3em] !py-[1.2em] text-lg md:text-xl">
                  <span className="inline-flex items-center gap-2">
                    <IconWhatsApp size={22} />
                    {tc('chatWhatsApp')}
                  </span>
                </Burst>
              </StickerLink>
            </div>
            <div className="relative order-2 lg:order-3">
              <PopFilm name="bulk/stride" ratio={16 / 9} className="mx-auto w-full max-w-[560px]" />
            </div>
          </div>
        </div>
      </section>
      <EdgeScallop top="orange" bottom="blue" line="ink" />

      {/* 2. How ordering works: a real sequence, so the tickets are numbered */}
      <section className="on-blue relative overflow-hidden bg-blue pt-16 pb-24 text-white lg:pt-24 lg:pb-36">
        <div className="shell">
          <PosterTitle
            as="h2"
            text={t('howH2')}
            mark={t('howMark')}
            markClassName="text-yellow"
            className="poster-title--md mx-auto max-w-[12ch] text-center"
          />
          <div className="relative mt-14 lg:mt-20">
            {/* The route: one dotted line, ticket to ticket */}
            <svg
              aria-hidden
              focusable="false"
              viewBox="0 0 1200 420"
              preserveAspectRatio="none"
              className="absolute inset-0 hidden size-full overflow-visible lg:block rtl:-scale-x-100"
            >
              <path
                d="M-140 60C40 40 90 250 200 210S330 20 480 150S640 400 780 250S930 60 1060 190S1200 420 1360 330"
                fill="none"
                stroke="#fff"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray="0.1 18"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              aria-hidden
              className="absolute inset-y-0 start-1/2 border-s-[7px] border-dotted border-white lg:hidden"
            />
            <ol className="relative grid items-start gap-12 sm:gap-14 lg:grid-cols-4 lg:gap-7" data-reveal-stagger="deal">
              {STEPS.map(({ n, paper, tilt, drop, burst, ink, side }) => (
                <li
                  key={n}
                  className={cn('mx-auto w-full max-w-[380px]', drop)}
                  style={{ rotate: `${tilt}deg` }}
                >
                  <GiantTicket
                    className="[--bite:18px] [--slab:var(--color-ink)] [--sx:8px] [--sy:8px] rtl:[--sx:-8px]"
                    style={{ '--paper': `var(--color-${paper})` } as CSSProperties}
                  >
                    <Burst
                      fill={burst}
                      ink={ink}
                      dots={false}
                      spikes={26}
                      depth={0.2}
                      seed={Number(n)}
                      tilt={side === 'start' ? -9 : 8}
                      className={cn(
                        '!absolute -top-9 size-[104px] !p-0',
                        side === 'start' ? '-start-4 sm:-start-8 lg:-start-5' : '-end-4 sm:-end-8 lg:-end-5',
                      )}
                      aria-hidden
                    >
                      <span className="font-retro text-[2.9rem] leading-none font-normal">{n}</span>
                    </Burst>
                    <h3
                      className={cn(
                        'text-[2rem] leading-[0.95] font-black tracking-[-0.05em] rtl:leading-[1.2] rtl:font-normal rtl:tracking-normal',
                        side === 'start' ? 'ps-16 lg:ps-14' : 'pe-16 lg:pe-14',
                      )}
                    >
                      {t(`steps.${n}.title`)}
                    </h3>
                    <p className="mt-4 text-[1.0625rem] leading-snug font-medium">
                      {t.rich(`steps.${n}.body`, richTags())}
                    </p>
                  </GiantTicket>
                </li>
              ))}
            </ol>
            <div aria-hidden className="truck-roll relative mx-auto mt-12 w-44 lg:absolute lg:end-[-2%] lg:-bottom-32 lg:mt-0 lg:w-56">
              <PopArt name="icon/truck" ratio={1.2} sizes="230px" className="rtl:-scale-x-100" />
            </div>
          </div>
        </div>
      </section>
      <EdgeTorn top="blue" bottom="cream" />

      {/* 3. Who we supply: a sheet of stamps */}
      <section className="on-light bg-cream pt-16 pb-20 text-ink lg:pt-24 lg:pb-32">
        <div className="shell">
          <PosterTitle
            as="h2"
            text={t('whoH2')}
            mark={t('whoMark')}
            markClassName="text-red"
            className="poster-title--md text-center"
          />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 sm:gap-7 lg:mt-16 lg:grid-cols-3 lg:gap-9" data-reveal-stagger="stamp">
            {supply.map((s, i) => {
              const { fill, ink, tilt } = STAMPS[i % STAMPS.length];
              return (
                <li key={s.id} style={{ rotate: `${tilt}deg` }}>
                  <StampFrame fill={fill} wave={38} amp={7} className="aspect-[4/3.35] w-full" innerClassName="rounded-[10px]">
                    <PopArt
                      name={`seg/${s.id}`}
                      ratio={1.33}
                      sizes="(min-width:1024px) 22vw, (min-width:480px) 34vw, 62vw"
                      className="absolute end-[-4%] bottom-[-2%] !w-[60%] ltr:-scale-x-100"
                    />
                    <div
                      className={cn(
                        'absolute inset-0 flex flex-col justify-between p-[9%]',
                        ink === 'white' ? 'text-white' : 'text-ink',
                      )}
                    >
                      <h3 className="max-w-[12ch] text-[clamp(1.5rem,2.3vw,2.25rem)] leading-[0.95] font-black tracking-[-0.05em] rtl:leading-[1.2] rtl:font-normal rtl:tracking-normal">
                        {tx(s.label, loc)}
                      </h3>
                      <p className="max-w-[13ch] text-[0.9375rem] leading-[1.15] font-semibold">
                        {tx(s.wholesaleLine, loc)}
                        {!s.confirmed &&
                          (s.placeholder ? (
                            <Placeholder note={s.note} className="mt-2" />
                          ) : (
                            <Pending note={s.note} className="mt-2" />
                          ))}
                      </p>
                    </div>
                  </StampFrame>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 4. Terms at a glance */}
      {showTerms && (
        <section className="on-light bg-cream pb-24 text-ink">
          <div className="shell grid gap-8 lg:grid-cols-12">
            <h2 className="poster-title poster-title--sm lg:col-span-5">{t('termsH2')}</h2>
            <DataPlate
              className="lg:col-span-7"
              rows={TERMS.map((x) => ({
                label: t(`terms.${x.key}`),
                value: x.value,
                confirmed: !!x.value,
                note: t(`terms.${x.key}`),
              }))}
            />
          </div>
        </section>
      )}

      {/* 5. Private label (flag off) */}
      {site.flags.privateLabel && (
        <section className="on-light bg-pink section-pad text-ink">
          <div className="shell">
            <h2 className="poster-title poster-title--md text-center">{t('privateH2')}</h2>
          </div>
        </section>
      )}

      {/* 6. Quote / distributor form: one giant order ticket */}
      <EdgeZigzag top="cream" bottom="yellow" line="ink" />
      <section
        id="quote"
        className="on-yellow relative scroll-mt-24 overflow-hidden bg-yellow pt-14 pb-24 text-ink lg:pt-24 lg:pb-36"
      >
        <div className="shell">
          <GiantTicket
            className="order-ticket"
            stub={
              <div className="relative flex h-full flex-col text-center lg:text-start">
                <span className="type-hand text-yellow max-lg:text-red">{t('ticketLabel')}</span>
                <PosterTitle
                  as="h2"
                  text={t('formH2')}
                  mark={t('formMark')}
                  markClassName="text-red lg:text-yellow"
                  className="poster-title--sm mt-3"
                />
                <p className="mx-auto mt-4 max-w-[20ch] text-lg leading-tight font-semibold lg:mx-0">{t('stubNote')}</p>
                <SlideInMascot className="mx-auto mt-auto hidden w-[78%] pt-10 lg:block">
                  <PopArt name="aloom/hardhat" ratio={0.7} sizes="260px" />
                </SlideInMascot>
              </div>
            }
          >
            <LeadForm
              mode="wholesale"
              turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || undefined}
              responseTimeHours={site.responseTimeHours}
            />
          </GiantTicket>
        </div>
      </section>
    </>
  );
}
