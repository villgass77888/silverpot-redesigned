'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useQuoteCount } from '../quote/store';
import { useUI } from '../ui-store';
import { cn } from '@/lib/cn';

/** Lidded-tray glyph used for the Quote button. */
export function TrayGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M3 9.5h18" />
      <path d="M4.5 9.5l-1-3h17l-1 3" />
      <path d="M5 12.5h14l-1.6 7H6.6z" />
    </svg>
  );
}

/**
 * Header Quote ticket (§6.2): red admission ticket with the item count on its tear-off stub.
 * `data-quote-target` is where the fly-to-quote ghost lands (§4.3-3).
 */
export function QuoteButton() {
  const t = useTranslations('nav');
  const count = useQuoteCount();
  const bump = useUI((s) => s.quoteBump);
  const setOpen = useUI((s) => s.setQuoteOpen);
  const [stamp, setStamp] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStamp(false);
    const r = requestAnimationFrame(() => setStamp(true));
    return () => cancelAnimationFrame(r);
  }, [bump]);

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      data-quote-target
      aria-label={t('quoteLabel', { count })}
      className="tix tix-red tix-press rotate-2 font-extrabold"
    >
      <span className="flex items-center gap-2 ps-2.5 pe-2 lg:ps-4 lg:pe-3">
        <TrayGlyph className="size-6" />
        <span className="hidden lg:inline">{t('quote')}</span>
      </span>
      <span
        aria-hidden
        onAnimationEnd={() => setStamp(false)}
        className={cn('tix-stub tabular', count === 0 && 'max-lg:hidden', stamp && 'badge-stamp')}
      >
        {count}
      </span>
    </button>
  );
}
