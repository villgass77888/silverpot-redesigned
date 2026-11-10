'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import type { CardProduct } from '@/lib/catalog';
import { ProductCard } from '../catalogue/ProductCard';
import { cn } from '@/lib/cn';

/**
 * H6 rail: horizontal scroll-snap, 1.4 cards on a phone to 4 on desktop, two round ink arrows
 * and a thin ruled progress track.
 */
export function FeaturedRail({
  items,
  action,
  badge,
}: {
  items: CardProduct[];
  action?: ReactNode;
  badge?: ReactNode;
}) {
  const t = useTranslations('common');
  const rail = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ progress: 0, ratio: 0.3, atStart: true, atEnd: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const pos = Math.abs(el.scrollLeft); // RTL scrollLeft is negative
      setState({
        progress: max > 0 ? pos / max : 0,
        ratio: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1,
        atStart: pos < 4,
        atEnd: pos > max - 4,
      });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector('li');
    const w = card ? card.getBoundingClientRect().width + 28 : el.clientWidth * 0.8;
    const rtl = document.documentElement.dir === 'rtl';
    el.scrollBy({ left: dir * w * (rtl ? -1 : 1), behavior: 'smooth' });
  };

  const blockW = Math.max(0.12, Math.min(1, state.ratio));
  const arrow = (dir: 1 | -1) => (
    <button
      type="button"
      onClick={() => step(dir)}
      disabled={dir < 0 ? state.atStart : state.atEnd}
      aria-label={dir < 0 ? t('previous') : t('next')}
      className="rail-arrow"
    >
      <svg
        viewBox="0 0 24 24"
        className={cn('size-5', dir < 0 ? 'ltr:-scale-x-100' : 'rtl:-scale-x-100')}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M4 12h15M13 6l6 6-6 6" />
      </svg>
    </button>
  );

  return (
    <div>
      {badge && <div className="mb-5 text-center md:hidden">{badge}</div>}
      <ul
        ref={rail}
        data-reveal-stagger="start"
        className="-mx-4 scrollbar-none flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pt-3 pb-8 md:-mx-6 md:scroll-px-6 md:gap-6 md:px-6 lg:-mx-8 lg:scroll-px-8 lg:gap-7 lg:px-8"
      >
        {items.map((p) => (
          <li
            key={p.id}
            className="w-[66%] max-w-[290px] shrink-0 snap-start sm:w-[42%] md:w-[31%] lg:w-[calc((100%-84px)/4)]"
          >
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-5">
        <div className="rail-track order-2 max-sm:order-1" aria-hidden>
          <span
            className="rail-thumb"
            style={{
              width: `${blockW * 100}%`,
              transform: `translateX(calc(${state.progress * (1 / blockW - 1) * 100}% * var(--dirx, 1)))`,
            }}
          />
        </div>
        <div className="order-1 flex gap-2 max-sm:order-2">
          {arrow(-1)}
          {arrow(1)}
        </div>
        {action && <div className="order-3">{action}</div>}
      </div>
    </div>
  );
}
