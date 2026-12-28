'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Dialog } from 'radix-ui';
import { useReturnFocus } from '../useReturnFocus';
import { Command } from 'cmdk';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useCatalog } from '../catalog-context';
import { useUI } from '../ui-store';
import { useQuote } from '../quote/store';
import { IconSearch, IconWhatsApp } from '../icons';
import { PopArt } from '../pop/Art';
import { Ticket } from '../pop/Shapes';
import { ProductThumbFallback } from '../catalogue/PhotoComingSoon';
import { waHref } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';
import type { CardProduct } from '@/lib/catalog';
import { searchCatalog } from '@/lib/search';
import { makeFuse } from '@/lib/fuse';

export function CommandSearch({ open }: { open: boolean }) {
  const returnFocus = useReturnFocus();
  const t = useTranslations('search');
  const tq = useTranslations('quote');
  const { list, ready } = useCatalog();
  const router = useRouter();
  const setOpen = useUI((s) => s.setSearchOpen);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('');
  const fuse = useMemo(() => makeFuse(list), [list]);
  const results = useMemo(
    () => (q.trim() ? searchCatalog(list, fuse, q) : list.filter((p) => p.featured)),
    [q, list, fuse],
  );

  const finish = (nextOpen: boolean) => {
    if (!nextOpen && q.trim()) {
      const r = results;
      track('search_used', {
        queryLength: q.trim().length,
        resultCount: r.length,
        hitModelCode: r.some((p) => p.code?.toUpperCase() === q.trim().toUpperCase()),
      });
    }
    setOpen(nextOpen);
    if (!nextOpen) setQ('');
  };

  const go = (p: CardProduct) => {
    finish(false);
    router.push(p.href);
  };
  const addActive = () => {
    const p = results.find((r) => r.id === active) ?? results[0];
    if (!p) return;
    useQuote.getState().add(p.id);
    const ui = useUI.getState();
    ui.bumpQuote();
    ui.announce(tq('announceAdded', { code: p.code ?? p.name }));
    ui.toast(tq('toastAdded'), 'success');
    track('add_to_quote', { productId: p.id, modelCode: p.code, category: p.category, source: 'search' });
  };

  return (
    <Dialog.Root open={open} onOpenChange={finish}>
      <Dialog.Portal>
        <Dialog.Overlay className="search-overlay fixed inset-0 z-[85] bg-night/80" />
        <Dialog.Content
          {...returnFocus}
          className="search-panel pop-search on-light fixed inset-x-3 top-3 z-[86] mx-auto max-w-[680px] md:top-[12vh]"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">{t('label')}</Dialog.Title>
          <Command
            label={t('label')}
            shouldFilter={false}
            loop
            value={active}
            onValueChange={setActive}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.shiftKey) {
                e.preventDefault();
                addActive();
              }
            }}
          >
            <div className="flex items-center gap-3 rounded-t-[27px] border-b-[3px] border-ink bg-yellow px-5">
              <IconSearch size={28} className="shrink-0" />
              <Command.Input
                value={q}
                onValueChange={setQ}
                placeholder={t('placeholder')}
                className="h-18 w-full min-w-0 bg-transparent text-xl font-extrabold tracking-[-0.03em] outline-none placeholder:text-ink/60 md:h-20 md:text-[1.625rem] rtl:tracking-normal"
              />
              <kbd className="hidden shrink-0 rounded-[8px] border-[2.5px] border-ink bg-white px-2 py-0.5 text-xs font-extrabold sm:inline">
                Esc
              </kbd>
            </div>
            <Command.List className="max-h-[min(58vh,540px)] overflow-y-auto overscroll-contain p-3">
              {!ready && (
                <Command.Loading>
                  <div className="space-y-2 p-2" aria-hidden>
                    {[0, 1, 2].map((i) => (
                      <div key={i} className="shimmer h-16 rounded-[18px]" />
                    ))}
                  </div>
                </Command.Loading>
              )}
              {ready && (
                <Command.Empty className="flex flex-col items-center px-4 py-8 text-center">
                  <PopArt name="aloom/think" ratio={0.7} sizes="120px" className="!w-28" />
                  <p className="mt-4 max-w-[34ch] text-lg leading-snug font-bold">{t('empty', { q })}</p>
                  <a
                    href={waHref(q)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pop-shape-link mt-5 inline-block"
                    data-track="whatsapp_click"
                    data-track-location="search"
                  >
                    <Ticket size="sm" fill="blue" ink="yellow" tilt={-2}>
                      <span className="inline-flex items-center gap-2">
                        <IconWhatsApp size={20} />
                        WhatsApp
                      </span>
                    </Ticket>
                  </a>
                </Command.Empty>
              )}
              {results.length > 0 && (
                <Command.Group heading={q.trim() ? t('results') : t('suggested')} className="search-group">
                  {results.map((p) => (
                    <Command.Item
                      key={p.id}
                      value={p.id}
                      onSelect={() => go(p)}
                      className="flex cursor-pointer items-center gap-4 px-2 py-2"
                    >
                      <span className="pop-thumb size-14 shrink-0">
                        {p.image ? (
                          <Image
                            src={p.image.src}
                            alt=""
                            fill
                            sizes="56px"
                            className="object-contain product-cutout"
                            quality={78}
                          />
                        ) : (
                          <ProductThumbFallback category={p.category} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        {p.code && (
                          <span className="block font-retro text-xl leading-none">
                            <bdi dir="ltr">{p.code}</bdi>
                          </span>
                        )}
                        <span className="mt-1 block truncate text-[0.9375rem] leading-tight font-semibold">{p.name}</span>
                      </span>
                      <span className="hidden shrink-0 rounded-full border-[2.5px] border-ink bg-white px-2.5 py-1 text-xs font-extrabold sm:inline">
                        {p.familyLabel}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              )}
            </Command.List>
            <p className="rounded-b-[27px] border-t-[3px] border-ink bg-cream px-5 py-3 text-[0.8125rem] leading-tight font-semibold">
              {t('hint')}
            </p>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
