'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import type { CardProduct } from '@/lib/catalog';
import { ProductCard } from '../catalogue/ProductCard';
import { IconWhatsApp } from '../icons';
import { GiantTicket, Opposing, PosterTitle, StickerLink } from '../pages/Poster';
import { PopArt } from '../pop/Art';
import { EdgeChecker, EdgeZigzag, RuleZigzag } from '../pop/Edges';
import { burstPath } from '../pop/paths';
import { Burst, Ticket, YearTab, type PopColor } from '../pop/Shapes';
import { waHref } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/cn';

type Opt = { id: string; label: string };
export type FinderOutcome = { productIds: string[]; reason: string; needsConfirm: boolean };
type Answers = { food?: string; servings?: string; comp?: string };

const NUM_BURSTS = [1, 2, 3].map((seed) => burstPath(100, 100, 18, 0.2, seed, 0.3));

/**
 * Size finder (§7.5): the red and white split poster, three numbered steps, URL-synced so results
 * can be shared and Back works. Outcomes are precomputed on the server from §9.6.
 */
export function SizeFinder({
  foods,
  servings,
  comps,
  outcomes,
  catalog,
  skipCompFor,
  breadcrumbs,
}: {
  foods: Opt[];
  servings: Opt[];
  comps: Opt[];
  outcomes: Record<string, FinderOutcome>;
  catalog: Record<string, CardProduct>;
  skipCompFor: string[];
  breadcrumbs: ReactNode;
}) {
  const t = useTranslations('finder');
  const [a, setA] = useState<Answers>({});

  useEffect(() => {
    const read = () => {
      const sp = new URLSearchParams(window.location.search);
      const pick = (k: string, opts: Opt[]) =>
        opts.some((o) => o.id === sp.get(k)) ? sp.get(k)! : undefined;
      setA({ food: pick('food', foods), servings: pick('servings', servings), comp: pick('comp', comps) });
    };
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [foods, servings, comps]);

  const skipComp = !!a.food && skipCompFor.includes(a.food);
  const step = !a.food ? 0 : !a.servings ? 1 : !a.comp && !skipComp ? 2 : 3;
  const total = skipComp ? 2 : 3;
  const key = `${a.food}|${a.servings}|${skipComp ? 'no' : a.comp}`;
  const outcome = step === 3 ? outcomes[key] : undefined;

  const set = (patch: Answers) => {
    const next = { ...a, ...patch };
    setA(next);
    const sp = new URLSearchParams();
    if (next.food) sp.set('food', next.food);
    if (next.servings) sp.set('servings', next.servings);
    if (next.comp) sp.set('comp', next.comp);
    window.history.pushState(null, '', `${window.location.pathname}${sp.size ? `?${sp}` : ''}`);
    const done = next.food && next.servings && (next.comp || skipCompFor.includes(next.food));
    if (done) {
      const o =
        outcomes[`${next.food}|${next.servings}|${skipCompFor.includes(next.food!) ? 'no' : next.comp}`];
      track('size_finder_complete', {
        food: next.food!,
        servings: next.servings!,
        compartments: next.comp ?? 'no',
        resultCount: o?.productIds.length ?? 0,
      });
    }
  };
  const restart = () => {
    setA({});
    window.history.pushState(null, '', window.location.pathname);
  };

  const label = (opts: Opt[], id?: string) => opts.find((o) => o.id === id)?.label ?? '—';
  const stations = [t('stations.food'), t('stations.servings'), t('stations.comp')].slice(0, total);
  const waMsg = t('answersMsg', {
    food: label(foods, a.food),
    servings: label(servings, a.servings),
    comp: skipComp ? label(comps, 'no') : label(comps, a.comp),
  });

  const people = t('people', { label: label(servings, a.servings) });

  return (
    <>
      <section className="marker-brush on-red relative bg-red text-white lg:grid lg:min-h-[calc(100svh-var(--header-h)-50px)] lg:grid-cols-[1.12fr_1fr]" data-reveal-skip>
        {/* Left: the poster */}
        <div className="relative flex min-w-0 flex-col overflow-hidden">
          <div className="mx-auto flex w-full max-w-[920px] flex-1 flex-col px-4 pt-8 md:px-6 md:pt-10 lg:px-10">
            {breadcrumbs}
            <div className="my-auto py-12 lg:py-16">
              <PosterTitle
                text={t('h1')}
                mark={t('h1Mark')}
                markClassName="text-yellow"
                className="finder-title mx-auto max-w-[8.4ch] text-center"
              />
              <Opposing
                className="mx-auto mt-9 max-w-[820px]"
                start={t('subA')}
                tab={
                  <YearTab
                    ink="white"
                    top={t('stepTab')}
                    year={
                      <>
                        {Math.min(step + 1, total)}/{total}
                      </>
                    }
                    color="yellow"
                  />
                }
                end={t('subB')}
              />
            </div>
          </div>
          <RuleZigzag color="yellow" />
          {/* Progress: a real sequence, so the stations are numbered */}
          <div className="mx-auto flex w-full max-w-[920px] items-end gap-4 px-4 md:px-6 lg:px-10">
            <div className="hidden w-36 shrink-0 self-end sm:block xl:w-48" aria-hidden>
              <PopArt name="aloom/measure" ratio={0.7} sizes="200px" priority className="-mb-1 pt-4" />
            </div>
            <ol
              className="grid flex-1 gap-2 py-8 lg:py-10"
              style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }}
              aria-label={t('progressLabel')}
            >
              {stations.map((s, i) => {
                const state = i < step ? 'done' : i === step ? 'current' : 'todo';
                return (
                  <li
                    key={s}
                    className="flex flex-col items-center gap-2.5 text-center"
                    aria-current={state === 'current' ? 'step' : undefined}
                  >
                    <span
                      key={state}
                      className={cn('finder-num', state === 'current' && 'kapow-in')}
                      style={{ rotate: `${[-7, 5, -4][i]}deg` }}
                    >
                      <svg viewBox="0 0 100 100" aria-hidden focusable="false">
                        <path
                          d={NUM_BURSTS[i]}
                          fill={state === 'done' ? 'var(--color-yellow)' : state === 'current' ? '#fff' : 'none'}
                          stroke={state === 'todo' ? '#fff' : 'none'}
                          strokeWidth="3"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span
                        className={cn(
                          'relative font-retro',
                          state === 'done' ? 'text-blue' : state === 'current' ? 'text-red' : 'text-white',
                        )}
                      >
                        {i + 1}
                      </span>
                    </span>
                    <span className="text-[0.9375rem] leading-tight font-extrabold tracking-[-0.02em] rtl:tracking-normal">
                      {s}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Right: the question */}
        <div className="on-light relative min-w-0 bg-white text-ink">
          <VerticalZig />
          <div className="lg:hidden">
            <EdgeZigzag top="red" bottom="white" line="yellow" />
          </div>
          <p
            aria-hidden
            className="edge-caption absolute right-4 top-8 rtl:right-auto rtl:left-4 hidden max-h-[15rem] xl:block"
          >
            {t.rich('edge', { b: (c) => <strong className="font-extrabold">{c}</strong> })}
          </p>
          <div className="flex h-full flex-col justify-center px-4 pt-12 pb-16 md:px-10 lg:ps-10 lg:pe-8 lg:pt-16 xl:ps-12 xl:pe-20">
            {step < 3 && (
              <p className="mb-4 text-center type-hand text-red">{t('stepOf', { n: step + 1, total })}</p>
            )}
            {step === 0 && (
              <Step title={t('step1')} mark={t('step1Mark')} key="food">
                {foods.map((f, i) => (
                  <Answer key={f.id} i={i} onClick={() => set({ food: f.id })}>
                    {f.label}
                  </Answer>
                ))}
              </Step>
            )}
            {step === 1 && (
              <Step
                title={t('step2')}
                mark={t('step2Mark')}
                key="servings"
                onBack={() => set({ food: undefined })}
                back={t('change')}
              >
                {servings.map((s, i) => (
                  <Answer key={s.id} i={i} big onClick={() => set({ servings: s.id })}>
                    <bdi dir="ltr">{s.label}</bdi>
                  </Answer>
                ))}
              </Step>
            )}
            {step === 2 && (
              <Step
                title={t('step3')}
                mark={t('step3Mark')}
                key="comp"
                onBack={() => set({ servings: undefined })}
                back={t('change')}
              >
                {comps.map((c, i) => (
                  <Answer key={c.id} i={i} onClick={() => set({ comp: c.id })}>
                    {c.label}
                  </Answer>
                ))}
              </Step>
            )}

            {step === 3 && (
              <div className="text-center">
                <p className="poster-title poster-title--sm">{t('yourAnswers')}</p>
                <RuleZigzag color="ink" className="mt-7" />
                <ul className="mt-10 flex flex-col items-center gap-6">
                  <li>
                    <Answer
                      i={0}
                      pressed
                      label={`${label(foods, a.food)}. ${t('change')}`}
                      onClick={() => set({ food: undefined, servings: undefined, comp: undefined })}
                    >
                      {label(foods, a.food)}
                    </Answer>
                  </li>
                  <li>
                    <Answer
                      i={1}
                      pressed
                      label={`${people}. ${t('change')}`}
                      onClick={() => set({ servings: undefined, comp: undefined })}
                    >
                      {people}
                    </Answer>
                  </li>
                  {!skipComp && (
                    <li>
                      <Answer
                        i={2}
                        pressed
                        label={`${label(comps, a.comp)}. ${t('change')}`}
                        onClick={() => set({ comp: undefined })}
                      >
                        {label(comps, a.comp)}
                      </Answer>
                    </li>
                  )}
                </ul>
                <button
                  type="button"
                  onClick={restart}
                  className="mt-9 min-h-11 font-extrabold underline decoration-[3px] underline-offset-[6px]"
                >
                  {t('startAgain')}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {outcome && (
        <>
          <EdgeChecker a="ink" b="white" />
          <section className="on-yellow bg-yellow pt-14 pb-24 text-ink lg:pt-24 lg:pb-32" aria-live="polite">
            <div className="shell">
              <div className="flex flex-col items-center text-center">
                <PosterTitle
                  as="h2"
                  text={t('result')}
                  mark={t('resultMark')}
                  markClassName="text-blue"
                  className="poster-title--md max-w-[12ch]"
                />
                <p className="mt-6 max-w-[40ch] text-xl leading-snug font-bold">{outcome.reason}</p>
              </div>
              <ul className="mt-12 flex flex-wrap justify-center gap-4 md:gap-7">
                {outcome.productIds
                  .map((id) => catalog[id])
                  .filter(Boolean)
                  .map((p) => (
                    <li key={p.id} className="w-[calc(50%-8px)] md:w-[calc(33.3%-20px)] lg:w-[calc(25%-21px)]">
                      <ProductCard product={p} />
                    </li>
                  ))}
              </ul>
              {outcome.needsConfirm && (
                <GiantTicket className="mx-auto mt-16 max-w-[980px]">
                  <div className="flex flex-col items-center gap-7 text-center sm:flex-row sm:justify-between sm:text-start">
                    <p className="max-w-[16ch] text-[clamp(1.22rem,2.1vw,1.92rem)] leading-[0.98] font-black tracking-[-0.05em] rtl:leading-[1.2] rtl:font-normal rtl:tracking-normal">
                      {t('confirmLine')}
                    </p>
                    <StickerLink href={waHref(waMsg)} external track="whatsapp_click" trackLocation="size-finder">
                      <Burst fill="blue" ink="yellow" tilt={-4} className="!px-[2.2em] !py-[1.4em] text-lg">
                        <span className="inline-flex max-w-[12ch] flex-col items-center gap-1.5 text-center">
                          <IconWhatsApp size={26} />
                          {t('sendAnswers')}
                        </span>
                      </Burst>
                    </StickerLink>
                  </div>
                </GiantTicket>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}

/** Answers alternate ticket, burst, ticket… and never share a tilt with a neighbour. */
const ANSWERS: { shape: 'ticket' | 'burst'; fill: PopColor; ink: PopColor; tilt: number }[] = [
  { shape: 'ticket', fill: 'yellow', ink: 'blue', tilt: -5 },
  { shape: 'burst', fill: 'blue', ink: 'yellow', tilt: 6 },
  { shape: 'burst', fill: 'blue', ink: 'yellow', tilt: 3 },
  { shape: 'ticket', fill: 'yellow', ink: 'blue', tilt: -4 },
  { shape: 'ticket', fill: 'yellow', ink: 'blue', tilt: 7 },
  { shape: 'burst', fill: 'blue', ink: 'yellow', tilt: -6 },
  { shape: 'burst', fill: 'blue', ink: 'yellow', tilt: 4 },
  { shape: 'ticket', fill: 'yellow', ink: 'blue', tilt: -3 },
];

function Answer({
  i,
  big,
  pressed,
  label,
  onClick,
  children,
}: {
  i: number;
  big?: boolean;
  pressed?: boolean;
  label?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const s = ANSWERS[i % ANSWERS.length];
  const text = (
    <span className={cn('block max-w-[7em] text-center', big && 'font-retro text-[1.5em] font-normal')}>{children}</span>
  );
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
      className="sticker-btn answer-in"
      style={{ '--i': i, '--nudge': `${s.tilt > 0 ? -4 : 4}deg` } as CSSProperties}
    >
      {s.shape === 'ticket' ? (
        <Ticket fill={s.fill} ink={s.ink} tilt={s.tilt} size="lg" className="finder-answer">
          {text}
        </Ticket>
      ) : (
        <Burst
          fill={s.fill}
          ink={s.ink}
          tilt={s.tilt}
          seed={i + 1}
          className="finder-answer !px-[2.15em] !py-[1.5em]"
        >
          {text}
        </Burst>
      )}
    </button>
  );
}

function Step({
  title,
  mark,
  children,
  onBack,
  back,
}: {
  title: string;
  mark: string;
  children: ReactNode;
  onBack?: () => void;
  back?: string;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mx-auto block w-full px-0">
        <PosterTitle
          as="span"
          text={title}
          mark={mark}
          markClassName="text-red"
          className="poster-title--sm mx-auto block max-w-[11ch] text-center"
        />
      </legend>
      <RuleZigzag color="ink" className="mt-8" />
      <div className="finder-answers mt-9">{children}</div>
      {onBack && (
        <div className="mt-9 text-center">
          <button
            type="button"
            onClick={onBack}
            className="min-h-11 font-extrabold underline decoration-[3px] underline-offset-[6px]"
          >
            {back}
          </button>
        </div>
      )}
    </fieldset>
  );
}

/** The pinking-shear seam between the red poster and the white question (reference (2)). */
function VerticalZig() {
  return (
    <svg
      aria-hidden
      focusable="false"
      className="absolute inset-y-0 -start-[15px] z-[2] hidden h-full w-[16px] lg:block rtl:-scale-x-100"
    >
      <defs>
        <pattern id="finder-zig" width="16" height="22" patternUnits="userSpaceOnUse">
          <path d="M16 0L3 11L16 22H17V0Z" fill="#fff" />
          <path
            d="M3 -11L15 0L3 11L15 22L3 33"
            fill="none"
            stroke="var(--color-yellow)"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#finder-zig)" />
    </svg>
  );
}
