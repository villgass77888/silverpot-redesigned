'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import type { CardProduct } from '@/lib/catalog';
import { ProductCard } from '../catalogue/ProductCard';
import { PosterTitle } from '../pages/Poster';
import { PopArt } from '../pop/Art';
import { EdgeZigzag, SeamZigzag } from '../pop/Edges';
import { Button } from '../primitives/Button';
import { waHref } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';
import { cn } from '@/lib/cn';

type Opt = { id: string; label: string };
export type FinderOutcome = { productIds: string[]; reason: string; needsConfirm: boolean };
type Answers = { food?: string; servings?: string; comp?: string };

/**
 * Size finder (§7.5): red poster, white question. Three steps, URL-synced so results can be shared
 * and Back works. The question and its answers sit on the first phone screen; focus follows the step. Outcomes are precomputed on the server from §9.6.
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
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  /** True after a press, so focus and scroll only move for the visitor's own steps. */
  const pressed = useRef(false);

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

  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    heading.current?.focus({ preventScroll: true });
    if ((root.current?.getBoundingClientRect().top ?? 0) < 0 || step === 3)
      root.current?.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      });
  }, [step]);

  const set = (patch: Answers) => {
    pressed.current = true;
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
    pressed.current = true;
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

  const back: Answers[] = [
    { food: undefined, servings: undefined, comp: undefined },
    { servings: undefined, comp: undefined },
    { comp: undefined },
  ];
  const questions = [t('step1'), t('step2'), t('step3')];
  const chosen = [label(foods, a.food), people, ...(skipComp ? [] : [label(comps, a.comp)])];

  return (
    <>
      <section ref={root} className="fd on-red scroll-mt-24 bg-red" data-done={step === 3 || undefined} data-reveal-skip>
        <div className="fd-red on-red marker-brush bg-red text-white">
          {breadcrumbs}
          <PosterTitle text={t('h1')} mark={t('h1Mark')} markClassName="text-yellow" className="fd-h1" />
          <p className="fd-sub">{t('subA')}</p>
          <div className="fd-art" aria-hidden>
            <PopArt name="hero/box-full" ratio={1.4} sizes="360px" />
          </div>
          {/* Progress: finished steps are links back to their question */}
          <ol className="fd-steps" aria-label={t('progressLabel')}>
            {stations.map((s, i) => {
              const state = i < step ? 'done' : i === step ? 'current' : 'todo';
              const text = (
                <>
                  <span className="font-retro text-lg font-normal" dir="ltr">
                    {i + 1}
                  </span>
                  {s}
                </>
              );
              return (
                <li key={s} data-state={state} aria-current={state === 'current' ? 'step' : undefined}>
                  {state === 'done' ? (
                    <button type="button" className="fd-step" onClick={() => set(back[i])}>
                      {text}
                    </button>
                  ) : (
                    <span className="fd-step">{text}</span>
                  )}
                </li>
              );
            })}
          </ol>
          <SeamZigzag fill="red" line="yellow" className="fd-seam" />
        </div>
        <div className="lg:hidden">
          <EdgeZigzag top="red" bottom="white" line="yellow" />
        </div>

        <div className="fd-white on-light">
          {step < 3 ? (
            <div role="group" aria-labelledby="fd-q" key={step}>
              <h2 id="fd-q" ref={heading} tabIndex={-1} className="poster-title fd-q">
                {questions[step]}
              </h2>
              <div className={cn('fd-opts', step === 1 && 'fd-opts--big', step === 2 && 'fd-opts--comp')}>
                {step === 0 &&
                  foods.map((f) => (
                    <Option key={f.id} onClick={() => set({ food: f.id })}>
                      {f.label}
                    </Option>
                  ))}
                {step === 1 &&
                  servings.map((s) => (
                    <Option key={s.id} onClick={() => set({ servings: s.id })}>
                      <bdi dir="ltr">{s.label}</bdi>
                    </Option>
                  ))}
                {step === 2 &&
                  comps.map((c) => (
                    <Option key={c.id} onClick={() => set({ comp: c.id })}>
                      {c.label}
                    </Option>
                  ))}
              </div>
            </div>
          ) : (
            <div>
              <h2 ref={heading} tabIndex={-1} className="poster-title fd-q">
                {t('yourAnswers')}
              </h2>
              <ul className="fd-answers">
                {chosen.map((c, i) => (
                  <li key={i}>
                    <button type="button" className="fd-answer" onClick={() => set(back[i])}>
                      <span className="fd-answer-k">{stations[i]}</span>
                      <span className="fd-answer-v">{c}</span>
                      <span className="fd-answer-c">{t('change')}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={restart} className="ip-link mt-4">
                {t('startAgain')}
              </button>
            </div>
          )}
        </div>
      </section>

      {outcome && (
        <>
          <EdgeZigzag top="white" bottom="yellow" line="ink" />
          <section className="on-yellow bg-yellow text-ink" aria-live="polite" data-reveal-skip>
            <div className="shell ip-wrap ip-pad">
              <div className="ip-ruled">
                <h2 className="ip-h2">{t('result')}</h2>
                <p className="text-lg !font-semibold">{outcome.reason}</p>
              </div>
              <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-7 lg:mt-12 lg:grid-cols-4">
                {outcome.productIds
                  .map((id) => catalog[id])
                  .filter(Boolean)
                  .map((p) => (
                    <li key={p.id}>
                      <ProductCard product={p} />
                    </li>
                  ))}
              </ul>
              {outcome.needsConfirm && (
                <div className="ip-band mt-12 border-t-[3px] border-ink pt-8 lg:mt-16">
                  <p className="type-h3 max-w-[24ch]">{t('confirmLine')}</p>
                  <Button
                    href={waHref(waMsg)}
                    variant="whatsapp"
                    size="lg"
                    track="whatsapp_click"
                    trackLocation="size-finder"
                  >
                    {t('sendAnswers')}
                  </Button>
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}

function Option({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="fd-opt" onClick={onClick}>
      <span>{children}</span>
    </button>
  );
}
