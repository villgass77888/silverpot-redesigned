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
 * Header Quote button (§6.2): the bar's one accent. The count shows once there is something in it.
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
      className="bar-quote"
    >
      <TrayGlyph className="size-[22px]" />
      <span className="hidden lg:inline">{t('quote')}</span>
      {count > 0 && (
        <span
          aria-hidden
          onAnimationEnd={() => setStamp(false)}
          className={cn('bar-quote-n tabular', stamp && 'badge-stamp')}
        >
          {count}
        </span>
      )}
    </button>
  );
}
