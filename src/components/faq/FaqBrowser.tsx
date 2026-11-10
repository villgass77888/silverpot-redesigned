'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { FaqAccordion, type FaqEntry } from '../primitives/FaqAccordion';
import { OvalBadge, Ticket, type PopColor } from '../pop/Shapes';
import { RuleZigzag } from '../pop/Edges';
import { IconSearch } from '../icons';

export type FaqGroupData = { id: string; title: string; items: FaqEntry[] };

/** Topic stickers: ticket, oval, ticket, oval. */
const TABS: { fill: PopColor; ink: PopColor; tilt: number }[] = [
  { fill: 'yellow', ink: 'blue', tilt: -4 },
  { fill: 'blue', ink: 'yellow', tilt: 3 },
  { fill: 'red', ink: 'white', tilt: -2 },
  { fill: 'pink', ink: 'ink', tilt: 5 },
];

/** FAQ page body (§7.9): search filters questions live; topic stickers jump; one open item per group. */
export function FaqBrowser({ groups }: { groups: FaqGroupData[] }) {
  const t = useTranslations('faqPage');
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return groups;
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter((i) =>
          `${i.q} ${typeof i.a === 'string' ? i.a : ''}`.toLowerCase().includes(needle),
        ),
      }))
      .filter((g) => g.items.length);
  }, [groups, q]);
  const count = filtered.reduce((s, g) => s + g.items.length, 0);

  return (
    <>
      <div className="relative mx-auto max-w-3xl text-ink">
        <label htmlFor="faq-search" className="sr-only">
          {t('searchLabel')}
        </label>
        <IconSearch size={30} className="pointer-events-none absolute start-6 top-1/2 z-[1] -translate-y-1/2" />
        <input
          id="faq-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="pop-control faq-search h-20 w-full ps-[4.25rem] pe-6 outline-none"
        />
      </div>
      <div className="sr-only" aria-live="polite">
        {q ? count : ''}
      </div>

      {filtered.length > 0 && (
        <nav aria-label={t('tabsLabel')} className="mt-10 lg:mt-12">
          <ul className="flex flex-wrap items-center justify-center gap-x-4 gap-y-5 md:gap-x-7">
            {filtered.map((g) => {
              const i = groups.findIndex((x) => x.id === g.id);
              const tab = TABS[i % TABS.length];
              return (
                <li key={g.id}>
                  <a href={`#faq-${g.id}`} className="pop-shape-link inline-block">
                    {i % 2 === 0 ? (
                      <Ticket size="lg" fill={tab.fill} ink={tab.ink} stroke="ink" tilt={tab.tilt}>
                        {g.title}
                      </Ticket>
                    ) : (
                      <OvalBadge
                        fill={tab.fill}
                        ink={tab.ink}
                        stroke="ink"
                        tilt={tab.tilt}
                        className="!w-[20em] text-[0.8125rem] md:text-base"
                      >
                        <span className="text-[0.82em]">{g.title}</span>
                      </OvalBadge>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div data-faq-results className="mt-16 space-y-16 lg:mt-24 lg:space-y-28">
        {count === 0 ? (
          <p className="poster-title poster-title--sm mx-auto max-w-[22ch] text-center">{t('noResults', { q })}</p>
        ) : (
          filtered.map((g, i) => (
            <section
              key={g.id}
              aria-labelledby={`faq-${g.id}`}
              className="grid gap-6 lg:grid-cols-12 lg:gap-10"
            >
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)]">
                  <span aria-hidden className="block font-retro text-[clamp(2.45rem,5.6vw,5.25rem)] leading-[0.8] text-red" dir="ltr">
                    {i + 1}
                  </span>
                  <h2
                    id={`faq-${g.id}`}
                    className="poster-title poster-title--sm mt-4 scroll-mt-32"
                  >
                    {g.title}
                  </h2>
                  <RuleZigzag color="blue" className="mt-6 hidden max-w-[220px] lg:block" />
                </div>
              </div>
              <FaqAccordion items={g.items} className="lg:col-span-8" />
            </section>
          ))
        )}
      </div>
    </>
  );
}
