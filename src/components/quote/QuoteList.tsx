'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCatalog } from '../catalog-context';
import { useQuote, type QuoteItem } from './store';
import { useUI } from '../ui-store';
import { QuantityStepper, UnitToggle } from '../catalogue/QuantityStepper';
import { IconTrash } from '../icons';
import { cn } from '@/lib/cn';
import { buildQuoteMessage, waStrings, type WaLine } from '@/lib/whatsapp';
import type { CardProduct } from '@/lib/catalog';
import { ProductThumbFallback } from '../catalogue/PhotoComingSoon';

/** Editable list of quote items, printed like till-receipt lines (drawer: compact; /quote + wholesale: with notes). */
export function QuoteList({
  variant = 'full',
  className,
}: {
  variant?: 'compact' | 'full';
  className?: string;
}) {
  const items = useQuote((s) => s.items);
  const { byId, ready } = useCatalog();
  const t = useTranslations('quote');
  return (
    <ul
      className={cn('text-ink', className)}
      aria-label={t('listHeading')}
      aria-busy={!ready}
    >
      {items.map((item) => {
        const p = byId.get(item.productId);
        // The catalogue index loads on first open; hold each row's place meanwhile.
        if (!p)
          return ready ? null : (
            <li key={item.productId} className="receipt-row flex gap-3 py-5" aria-hidden>
              <span className="shimmer size-18 shrink-0 rounded-[14px] sm:size-22" />
              <span className="shimmer h-12 flex-1 rounded-[14px]" />
            </li>
          );
        return <QuoteRow key={item.productId} item={item} p={p} variant={variant} />;
      })}
    </ul>
  );
}

function QuoteRow({ item, p, variant }: { item: QuoteItem; p: CardProduct; variant: 'compact' | 'full' }) {
  const t = useTranslations('quote');
  const tc = useTranslations('common');
  const { setQty, setUnit, setNote, remove } = useQuote.getState();
  const close = useUI((s) => s.setQuoteOpen);
  // The note is one tap away; rows stay short until someone needs it.
  const [noteOpen, setNoteOpen] = useState(!!item.note);

  return (
    <li className="receipt-row py-5">
      <div className="flex gap-3 sm:gap-4">
        <Link
          href={p.href}
          onClick={() => close(false)}
          className="pop-thumb size-18 shrink-0 self-start sm:size-22"
          tabIndex={-1}
          aria-hidden
        >
          {p.image ? (
            <Image
              src={p.image.src}
              alt=""
              fill
              sizes="88px"
              className="object-contain product-cutout"
              quality={78}
            />
          ) : (
            <ProductThumbFallback category={p.category} />
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link href={p.href} onClick={() => close(false)} className="min-w-0 hover:underline">
              <span className="block text-lg leading-tight font-extrabold tracking-[-0.02em] rtl:tracking-normal">
                {p.name}
              </span>
              {p.code && (
                <span className="mt-1 block text-[0.9375rem] leading-snug font-semibold">
                  {tc('model')} <bdi dir="ltr">{p.code}</bdi>
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => {
                remove(item.productId);
                useUI.getState().toast(t('toastRemoved'));
              }}
              className="-me-2 -mt-1 grid size-11 shrink-0 place-items-center rounded-full hover:bg-red hover:text-white"
              aria-label={t('removeItem', { name: p.code ?? p.name })}
            >
              <IconTrash size={20} />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <QuantityStepper size="sm" value={item.qty} onChange={(n) => setQty(item.productId, n)} />
            <UnitToggle size="sm" value={item.unit} onChange={(u) => setUnit(item.productId, u)} />
            <span className="sr-only">
              {item.qty}{' '}
              {item.unit === 'cartons'
                ? tc('unitCartons', { count: item.qty })
                : tc('unitPieces', { count: item.qty })}
            </span>
          </div>
          {variant === 'full' && !noteOpen && (
            <button type="button" className="ip-link mt-1 text-[0.9375rem]" onClick={() => setNoteOpen(true)}>
              {t('addNote')}
            </button>
          )}
          {variant === 'full' && noteOpen && (
            <div className="mt-3">
              <label className="mb-1.5 block type-small font-bold" htmlFor={`note-${item.productId}`}>
                {t('note')}
              </label>
              <input
                id={`note-${item.productId}`}
                defaultValue={item.note ?? ''}
                autoFocus={!item.note}
                onBlur={(e) => setNote(item.productId, e.target.value)}
                placeholder={t('notePlaceholder')}
                maxLength={300}
                className="pop-control h-12 w-full px-3 text-[0.9375rem] outline-none"
              />
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

/** Build the §5.4 WhatsApp message from the current list. */
export function useQuoteWhatsApp() {
  const items = useQuote((s) => s.items);
  const { byId } = useCatalog();
  const tc = useTranslations('common');
  const locale = useLocale();
  return (extra: { delivery?: string; name?: string; company?: string; neededBy?: string } = {}) => {
    const lines: WaLine[] = items.flatMap((i) => {
      const p = byId.get(i.productId);
      if (!p) return [];
      return [
        {
          code: p.code,
          name: p.shortName,
          qty: i.qty,
          unitLabel:
            i.unit === 'cartons' ? tc('unitCartons', { count: i.qty }) : tc('unitPieces', { count: i.qty }),
          note: i.note,
        },
      ];
    });
    return buildQuoteMessage(lines, extra, waStrings(locale));
  };
}
