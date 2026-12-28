'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { PageHead } from '../pages/PageHead';
import { EdgeScallop } from '../pop/Edges';
import { Button } from '../primitives/Button';
import { chipClasses } from '../primitives/Chip';
import { FaqAccordion, type FaqEntry } from '../primitives/FaqAccordion';
import { IconSearch } from '../icons';

export type FaqGroupData = { id: string; title: string; items: FaqEntry[] };

/** FAQ page (§7.9): search and topics sit in the head; search filters live; one open item per group. */
export function FaqBrowser({ groups, crumbs }: { groups: FaqGroupData[]; crumbs: ReactNode }) {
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
      <PageHead
        className="on-light bg-mint"
        crumbs={crumbs}
        title={t('h1')}
        mark={t('h1Mark')}
        markClassName="text-blue"
      >
        <div className="ip-find">
          <label htmlFor="faq-search" className="sr-only">
            {t('searchLabel')}
          </label>
          <IconSearch size={24} />
          <input
            id="faq-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="pop-control"
          />
        </div>
        <div className="sr-only" aria-live="polite">
          {q ? count : ''}
        </div>
        {filtered.length > 0 && (
          <nav aria-label={t('tabsLabel')}>
            <ul className="ip-topics">
              {filtered.map((g) => (
                <li key={g.id}>
                  <a href={`#faq-${g.id}`} className={chipClasses()}>
                    {g.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </PageHead>
      <EdgeScallop top="mint" bottom="white" line="ink" />
      <section className="on-light bg-white text-ink" data-reveal-skip>
        <div data-faq-results className="shell ip-wrap ip-pad">
          {count === 0 ? (
            <div>
              <p className="type-h3 max-w-[30ch]">{t('noResults', { q })}</p>
              <Button variant="secondary" className="mt-6" onClick={() => setQ('')}>
                {t('clear')}
              </Button>
            </div>
          ) : (
            <div className="ip-groups">
              {filtered.map((g) => (
                <section key={g.id} aria-labelledby={`faq-${g.id}`} className="ip-group">
                  <div className="ip-group-side">
                    <h2 id={`faq-${g.id}`} className="ip-h2">
                      {g.title}
                    </h2>
                  </div>
                  <FaqAccordion items={g.items} />
                </section>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
