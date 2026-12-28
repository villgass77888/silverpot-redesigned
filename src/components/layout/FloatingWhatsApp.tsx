'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { waHref } from '@/lib/whatsapp';
import { IconWhatsApp } from '../icons';
import { burstPath } from '../pop/paths';
import { cn } from '@/lib/cn';

const SPIKES = burstPath(100, 100, 22, 0.13, 5);

/**
 * Floating WhatsApp sticker (§6.4): a spiky yellow round, bottom-end; appears after 30% scroll,
 * when the visitor scrolls back up (never over the text being read);
 * hidden on product/category pages (bottom bar) and while the home scroll story is playing.
 */
export function FloatingWhatsApp() {
  const t = useTranslations('common');
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const suppressed = pathname.startsWith('/products') || pathname.startsWith('/quote');

  useEffect(() => {
    if (suppressed) return;
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const deep = max > 0 && y / max > 0.3;
      // Reading on (scrolling down) it steps aside, so it never sits on the text; scrolling back up it returns.
      // At the very end the footer has its own WhatsApp link and the language switch sits in that corner.
      if (!deep || y > max - 140) setShow(false);
      else if (y < last - 4) setShow(true);
      else if (y > last + 4) setShow(false);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [suppressed]);

  if (suppressed) return null;
  return (
    <a
      href={waHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('chatWhatsApp')}
      data-track="whatsapp_click"
      data-track-location="float"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={cn('wa-sticker', show ? 'is-on' : 'pointer-events-none')}
    >
      <svg viewBox="-3 -3 109 109" aria-hidden focusable="false" className="wa-burst">
        <path d={SPIKES} transform="translate(4 4)" fill="var(--color-ink)" />
        <path
          d={SPIKES}
          fill="var(--color-yellow)"
          stroke="var(--color-ink)"
          strokeWidth="3.4"
          strokeLinejoin="round"
        />
      </svg>
      <IconWhatsApp size={30} className="relative" />
    </a>
  );
}
