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

/** Six soft petals, centred in a 500 × 500 box: the brandbook's cover shape. */
const FLOWER =
  'M456.8 250.0C456.8 259.2 458.7 268.0 460.6 277.7C462.5 287.5 466.5 297.8 468.3 308.5C470.1 319.2 472.3 331.0 471.3 341.7C470.4 352.4 467.6 363.6 462.4 372.6C457.1 381.6 448.8 389.6 440.1 395.8C431.3 402.0 419.9 406.0 409.8 409.8C399.7 413.6 388.7 415.3 379.3 418.5C369.9 421.7 361.4 424.5 353.4 429.1C345.4 433.7 338.8 439.7 331.3 446.2C323.8 452.8 316.8 461.4 308.5 468.3C300.2 475.2 291.0 483.0 281.3 487.5C271.5 492.0 260.4 495.2 250.0 495.2C239.6 495.2 228.5 492.0 218.7 487.5C209.0 483.0 199.8 475.2 191.5 468.3C183.2 461.4 176.2 452.8 168.7 446.2C161.2 439.7 154.6 433.7 146.6 429.1C138.6 424.5 130.1 421.7 120.7 418.5C111.3 415.3 100.3 413.6 90.2 409.8C80.1 406.0 68.7 402.0 59.9 395.8C51.2 389.6 42.9 381.6 37.6 372.6C32.4 363.6 29.6 352.4 28.7 341.7C27.7 331.0 29.9 319.2 31.7 308.5C33.5 297.8 37.5 287.5 39.4 277.7C41.3 268.0 43.2 259.2 43.2 250.0C43.2 240.8 41.3 232.0 39.4 222.3C37.5 212.5 33.5 202.2 31.7 191.5C29.9 180.8 27.7 169.0 28.7 158.3C29.6 147.6 32.4 136.4 37.6 127.4C42.9 118.4 51.2 110.4 59.9 104.2C68.7 98.0 80.1 94.0 90.2 90.2C100.3 86.4 111.3 84.7 120.7 81.5C130.1 78.3 138.6 75.5 146.6 70.9C154.6 66.3 161.2 60.3 168.7 53.8C176.2 47.2 183.2 38.6 191.5 31.7C199.8 24.8 209.0 17.0 218.7 12.5C228.5 8.0 239.6 4.8 250.0 4.8C260.4 4.8 271.5 8.0 281.3 12.5C291.0 17.0 300.2 24.8 308.5 31.7C316.8 38.6 323.8 47.2 331.3 53.8C338.8 60.3 345.4 66.3 353.4 70.9C361.4 75.5 369.9 78.3 379.3 81.5C388.7 84.7 399.7 86.4 409.8 90.2C419.9 94.0 431.3 98.0 440.1 104.2C448.8 110.4 457.1 118.4 462.4 127.4C467.6 136.4 470.4 147.6 471.3 158.3C472.3 169.0 470.1 180.8 468.3 191.5C466.5 202.2 462.5 212.5 460.6 222.3C458.7 232.0 456.8 240.8 456.8 250.0Z';

function Food({ k }: { k: (typeof FOODS)[number] }) {
  return (
    <span data-food={k} className={cn('hs-food', `hs-food-${k}`)}>
      {k === 'burger' ? (
        <span className="hs-burger">
          {BURGER.map(([name, ratio]) => (
            <span key={name} data-layer className={`hs-layer hs-${name}`}>
              <PopArt name={`hero/${name}`} ratio={ratio} sizes="(min-width:900px) 30vw, 60vw" loading="eager" />
            </span>
          ))}
        </span>
      ) : (
        <PopArt name={`hero/${k}`} sizes="(min-width:900px) 18vw, 40vw" />
      )}
    </span>
  );
}

/**
 * Home hero (docs/POP_DESIGN.md, choreography after references/ (1).mp4). One move, one box:
 *
 *  1. The page arrives on the story: a red field, "We can seal anything." in the brandbook's
 *     lettering, and a burger that builds itself. A SCROLL ticket and a way straight to the products.
 *  2. On scroll the other foods join it, and Silverpot's own container (model 8325, the product
 *     photo) comes up under them. They settle in, the printed lid closes, SEALED lands.
 *  3. A yellow flower opens from behind the box until it is the page. The same box glides to the
 *     chef's counter while he rises behind it, and the headline takes the words' place: the poster.
 *
 * Everything is server markup, the H1 included. The default CSS is the poster alone (no JS, reduced
 * motion, old browsers); `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`
 * in pop/hero.css makes the section tall and sticky, and HeroDirector plays the story.
 */
export function Hero() {
  const t = useTranslations('home.hero');
  const tc = useTranslations('common');

  /* data-up: the moment a line rises into place (score units) */
  const h1 = t.rich('h1', {
    big: (chunks: ReactNode) => (
      <span className="ho-big" data-up="108.6" data-rise="70">
        {chunks}
      </span>
    ),
    mid: (chunks: ReactNode) => (
      <span className="ho-mid" data-up="110.4" data-rise="50">
        {chunks}
      </span>
    ),
    hot: (chunks: ReactNode) => (
      <span className="ho-hot-line" data-up="112" data-rise="70">
        <span className="ho-hot">{chunks}</span>
      </span>
    ),
  });
  const steps = (['food1', 'food2', 'food3', 'food4', 'food5'] as const).map((k) => t(k));
  const potSizes = '(min-width:900px) 46vw, 92vw';

  return (
    <section data-reveal-skip aria-labelledby="hero-h1" className="hero-story on-yellow bg-yellow text-ink">
      <HeroDirector />
      <div className="hs-stage">
        <div className="hs-safe" data-safe data-h="cam">
          {/* ── The field: red over the page's yellow, until the yellow flower opens ── */}
          <div aria-hidden className="hs-field hs-red" data-h="red" />
          <div aria-hidden className="hs-story hs-behind">
            <div className="hs-frame">
              <div className="hs-zone" data-spot="zone">
                <svg viewBox="0 0 500 500" focusable="false" className="hs-halo" data-h="halo">
                  <path d={FLOWER} fill="#c41620" />
                  <path d={FLOWER} fill="#a90f18" transform="translate(250 250) scale(.8) translate(-250 -250)" />
                  <path d={FLOWER} fill="#c41620" transform="translate(250 250) scale(.6) translate(-250 -250)" />
                </svg>
                <span className="hs-story-tray" data-spot="story" />
              </div>
            </div>
          </div>
          <svg aria-hidden viewBox="0 0 500 500" focusable="false" className="hs-burst" data-h="burst">
            <path d={FLOWER} fill="var(--color-yellow)" />
          </svg>

          {/* ── The words of the story, where the headline will be ── */}
          <div className="hs-story">
            <div className="hs-frame">
              <div className="hs-words">
                <p aria-hidden className="hs-title" data-h="title">
                  {t.rich('seal', { m: (c: ReactNode) => <span className="hs-title-m">{c}</span> })}
                </p>
                <div className="hs-under">
                  <div className="hs-cue" data-h="cue">
                    <HeroTicket label={t('scroll')} aria={t('scrollLabel')} />
                    <Link href="/products" className="tix tix-white tix-press hs-btn">
                      {tc('browseProducts')}
                    </Link>
                  </div>
                  <ol aria-hidden className="hs-pills">
                    {steps.map((s, i) => (
                      <li key={i} className="hs-mask" data-step={i}>
                        <span data-in={String(34.8 + i * 0.5)} data-out={String(102.6 + i * 0.3)}>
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

          {/* ── The poster ── */}
          <div className="hs-label">
            <p aria-hidden className="hs-side hs-side-a" dir="ltr" data-h="side">
              {t('stamp').split('·')[0]!.trim()}
            </p>
            <p aria-hidden className="hs-side hs-side-b" dir="ltr" data-h="side">
              silverpot.org
            </p>

            <div className="hs-frame">
              <p className="hs-head" data-h="chrome">
                <span>{t('eyebrow')}</span>
              </p>

              <div className="ho-grid">
                <div className="ho-copy">
                  <h1 id="hero-h1" className="ho-h1">
                    {h1}
                  </h1>
                  <p className="ho-sub" data-up="114.5">
                    {t('sub')}
                  </p>
                  <div className="hs-cta" data-up="116">
                    <Link href="/products" className="tix tix-red tix-press hs-btn">
                      {tc('browseProducts')}
                    </Link>
                    <Link href="/wholesale#quote" prefetch={false} className="tix tix-white tix-press hs-btn">
                      {tc('getBulkQuote')}
                    </Link>
                  </div>
                  <p className="ho-line" data-up="118">
                    {t.rich('end', { hot: (c: ReactNode) => <span className="ho-luggage">{c}</span> })}
                  </p>
                </div>

                <div aria-hidden className="ho-art">
                  <div className="ho-stand">
                    <svg viewBox="0 0 500 500" focusable="false" className="ho-flower" data-h="flower">
                      <path d={FLOWER} fill="var(--color-red)" />
                      <path d={FLOWER} fill="var(--color-cream)" transform="translate(250 250) scale(.86) translate(-250 -250)" />
                      <path d={FLOWER} fill="var(--color-blue)" transform="translate(250 250) scale(.74) translate(-250 -250)" />
                    </svg>
                    <div className="ho-scene" data-h="scene">
                      <PopArt name="hero/chef" className="ho-person" sizes="(min-width:900px) 44vw, 80vw" />
                    </div>
                    <span className="ho-counter" data-h="counter" />
                  </div>

                  {/* The box's home, on the counter. Its parts share one film; the foods sit between
                      its back and its front, and the crimped box replaces them all as the lid closes. */}
                  <div className="hs-spot" data-spot="land">
                    <span className="hs-tp hs-tp-shadow" data-tray>
                      <span className="hs-shadow" data-h="shadow" />
                    </span>
                    <span className="hs-tp hs-tp-back" data-tray>
                      <span data-h="shell">
                        <PopArt name="hero/pot-open" sizes={potSizes} />
                      </span>
                    </span>
                    {FOODS.map((k) => (
                      <Food key={k} k={k} />
                    ))}
                    <span className="hs-tp hs-tp-front" data-tray>
                      <span data-h="shell">
                        <PopArt name="hero/pot-front" sizes={potSizes} />
                      </span>
                    </span>
                    <span className="hs-tp hs-tp-lid" data-tray>
                      <span className="hs-lid" data-h="lid">
                        <PopArt name="hero/pot-lid" sizes={potSizes} />
                      </span>
                    </span>
                    <span className="hs-tp hs-tp-sealed" data-tray>
                      <span data-h="sealed">
                        <PopArt name="hero/pot-sealed" sizes={potSizes} loading="eager" />
                      </span>
                      <span className="hs-glint">
                        <span data-h="glint" />
                      </span>
                    </span>
                    <span className="hs-tp hs-tp-stamp" data-tray>
                      <span className="hs-stamp" data-h="stamp">
                        <span className="hs-stamp-in">{t('sealed')}</span>
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="hs-strip" data-h="strip">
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
        </div>
      </div>
    </section>
  );
}
