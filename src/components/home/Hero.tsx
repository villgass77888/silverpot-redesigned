import type { ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { PopArt } from '../pop/Art';
import { HeroDirector } from '../hero/HeroDirector';
import { HeroTicket } from '../hero/HeroTicket';

/** The burger's layers, bottom to top: the order they drop and stack. */
const BURGER = [
  ['bun-bottom', 2],
  ['patty', 2],
  ['cheese', 1.8],
  ['tomato', 2.2],
  ['lettuce', 2],
  ['bun-top', 1.6],
] as const;

/** Foods in step order (food1…food5). Their slots in the tray live in pop/hero.css. */
const FOODS = ['burger', 'pizza', 'biryani', 'salad', 'fries'] as const;

const b = (chunks: ReactNode) => <strong className="font-extrabold">{chunks}</strong>;

function Food({ k }: { k: (typeof FOODS)[number] }) {
  return (
    <span data-food={k} className={cn('hs-food', `hs-food-${k}`)}>
      {k === 'burger' ? (
        <span className="hs-burger">
          {BURGER.map(([name, ratio]) => (
            <span key={name} data-layer className={`hs-layer hs-${name}`}>
              <PopArt name={`hero/${name}`} ratio={ratio} sizes="(min-width:768px) 22vw, 50vw" />
            </span>
          ))}
        </span>
      ) : (
        <PopArt name={`hero/${k}`} sizes="(min-width:768px) 22vw, 50vw" />
      )}
    </span>
  );
}

/**
 * Home hero (docs/POP_DESIGN.md v2, choreography after references/ (1).mp4).
 *
 *  1. Landing: yellow label with the SCROLL ticket, the eyebrow, side text and the ruled strip.
 *  2. The landing drifts up and out while the field blends yellow → amber → deep red.
 *  3. The burger builds layer by layer near the top, drops to the centre, and the other foods join
 *     it one by one as the step pills advance ("We can seal anything." sits bottom-start).
 *  4. The foil tray slides in from the bottom-start corner, the foods settle into it, the lid claps
 *     shut, the packed tray turns and settles centred, SEALED lands.
 *  5. The field blends back to yellow, the label scrolls back in, the H1 assembles line by line,
 *     then the sub copy and the tickets, with the sealed tray in its place.
 *
 * Everything is server markup. The default CSS is the final label (no JS, reduced motion);
 * `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)` in pop/hero.css makes
 * the section tall and sticky, and HeroDirector scrubs the story. The H1 is always in the HTML and
 * in the accessibility tree; in the story it is only clipped until the last beat.
 */
export function Hero() {
  const t = useTranslations('home.hero');
  const tc = useTranslations('common');

  let row = 0;
  const h1 = t.rich('h1', {
    row: (chunks: ReactNode) => {
      const i = row++;
      return (
        <span className="hs-row hs-mask">
          <span data-in={String(148 + i * 2.5)}>{chunks}</span>
        </span>
      );
    },
    l: (chunks: ReactNode) => <span className="hs-line">{chunks}</span>,
    badge: () => null,
    hot: (chunks: ReactNode) => <span className="hs-hot">{chunks}</span>,
  });

  const steps = (['food1', 'food2', 'food3', 'food4', 'food5'] as const).map((k) => t(k));

  return (
    <section data-reveal-skip aria-labelledby="hero-h1" className="hero-story on-yellow bg-yellow text-ink">
      <HeroDirector />
      <div className="hs-stage">
        <div className="hs-safe" data-safe data-h="cam">
          {/* The fields blend over the yellow: orange, then red */}
          <div aria-hidden className="hs-field hs-amber" data-h="amber" />
          <div aria-hidden className="hs-field hs-red" data-h="red" />
          <div aria-hidden className="hs-field hs-vignette" data-h="vignette" />

          {/* ── The label: landing, ending and the static composition ── */}
          <div className="hs-label">
            <p aria-hidden className="hs-side hs-side-a" dir="ltr" data-h="chrome">
              {t('stamp').replace(/[\s·]+$/, '')}
            </p>
            <p aria-hidden className="hs-side hs-side-b" dir="ltr" data-h="chrome">
              silverpot.org
            </p>

            <div className="hs-frame">
              <p className="hs-head" data-h="chrome">
                <span>{t('eyebrow')}</span>
              </p>

              <div className="hs-grid">
                <div className="hs-cue" data-h="cue">
                  <HeroTicket label={t('scroll')} aria={t('scrollLabel')} stub={t('admit')} />
                  <p className="hs-cue-note">{t.rich('landB', { b })}</p>
                  <Link href="/products" className="hs-cue-skip">
                    {t('hurry')}
                  </Link>
                </div>

                <div className="hs-copy">
                  <h1 id="hero-h1" className="hs-h1">
                    {h1}
                  </h1>
                  <p className="hs-sub" data-up="155.5">
                    {t('sub')}
                  </p>
                  <div className="hs-cta" data-up="157.5">
                    <Link href="/products" className="tix tix-red tix-press hs-btn">
                      {tc('browseProducts')}
                    </Link>
                    <Link href="/wholesale#quote" prefetch={false} className="tix tix-white tix-press hs-btn">
                      {tc('getBulkQuote')}
                    </Link>
                  </div>
                </div>

                {/* The tray's home. Its parts share one film; the foods sit between back and front. */}
                <div aria-hidden className="hs-spot" data-spot="land">
                  <span className="hs-tp hs-tp-back" data-tray>
                    <PopArt name="hero/box" ratio={1.66} sizes="(min-width:768px) 40vw, 86vw" />
                  </span>
                  {FOODS.map((k) => (
                    <Food key={k} k={k} />
                  ))}
                  <span className="hs-tp hs-tp-front" data-tray>
                    <PopArt name="hero/box-front" ratio={1.66} sizes="(min-width:768px) 40vw, 86vw" />
                  </span>
                  <span className="hs-tp hs-tp-lid" data-tray>
                    <span className="hs-lid" data-h="lid">
                      <PopArt name="hero/lid" ratio={2.16} sizes="(min-width:768px) 42vw, 90vw" />
                    </span>
                  </span>
                  <span className="hs-tp hs-tp-stamp" data-tray>
                    <span className="hs-stamp" data-h="stamp">
                      <span className="hs-stamp-in">{t('sealed')}</span>
                    </span>
                  </span>
                </div>
              </div>

              <div className="hs-strip" data-h="chrome">
                <p className="hs-cell">
                  {t('since')}{' '}
                  <span className="hs-year" dir="ltr">
                    1997
                  </span>
                </p>
                <p className="hs-cell">{t('made')}</p>
                <p className="hs-cell hs-cell-direct">{t('direct')}</p>
                <p className="hs-cell hs-cell-range">{t('range')}</p>
              </div>
            </div>
          </div>

          {/* ── Story words, bottom-start (decorative: the H1 says it all) ── */}
          <div aria-hidden className="hs-story">
            <div className="hs-frame">
              <div className="hs-zone" data-spot="zone">
                <span className="hs-story-tray" data-spot="story" />
              </div>
              <div className="hs-words">
                <p className="hs-mask hs-title">
                  <span data-in="24" data-out="136">
                    {t.rich('seal', { m: (c: ReactNode) => <span className="hs-title-m">{c}</span> })}
                  </span>
                </p>
                <ol className="hs-pills">
                  {steps.map((s, i) => (
                    <li key={i} className="hs-mask" data-step={i}>
                      <span data-in={String(25.5 + i * 0.6)} data-out={String(136.4 + i * 0.3)}>
                        <span className="hs-pill">
                          <span className="hs-pill-n" dir="ltr">
                            {i + 1}
                          </span>
                          <span className="hs-pill-name">
                            <span>{s}</span>
                          </span>
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
