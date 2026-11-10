'use client';

import { useEffect, useRef } from 'react';
import { Dialog } from 'radix-ui';
import { useReturnFocus } from '../useReturnFocus';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { useUI } from '../ui-store';
import { useQuote } from './store';
import { QuoteList, useQuoteWhatsApp } from './QuoteList';
import { ReceiptFoot } from './ReceiptParts';
import { PopArt } from '../pop/Art';
import { Ticket } from '../pop/Shapes';
import { Button } from '../primitives/Button';
import { IconClose } from '../icons';
import { waHref } from '@/lib/whatsapp';
import { track } from '@/lib/analytics';

/**
 * Quote drawer (§4.4): slides from the right on desktop (left in RTL), bottom sheet with a
 * drag handle on mobile. Torn off a till roll: zigzag along the open edge.
 */
export function QuoteDrawer({ open }: { open: boolean }) {
  const returnFocus = useReturnFocus();
  const t = useTranslations('quote');
  const tc = useTranslations('common');
  const setOpen = useUI((s) => s.setQuoteOpen);
  const items = useQuote((s) => s.items);
  const buildWa = useQuoteWhatsApp();
  const pathname = usePathname();
  const sheet = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; dy: number } | null>(null);
  const lastPath = useRef(pathname);

  // Close on navigation (not on mount: this component mounts lazily on first open).
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      setOpen(false);
    }
  }, [pathname, setOpen]);

  const count = items.length;

  // Drag-to-dismiss on the mobile handle.
  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { y: e.clientY, dy: 0 };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !sheet.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    sheet.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const onPointerUp = () => {
    if (!drag.current || !sheet.current) return;
    const close = drag.current.dy > 90;
    sheet.current.style.transform = '';
    drag.current = null;
    if (close) setOpen(false);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="quote-overlay fixed inset-0 z-[75] bg-night/80" />
        <Dialog.Content
          {...returnFocus}
          ref={sheet}
          className="quote-drawer on-light fixed inset-x-0 bottom-0 z-[76] flex max-h-[88svh] flex-col md:inset-y-0 md:start-auto md:end-0 md:max-h-none md:w-[460px]"
          aria-describedby={undefined}
        >
          <DrawerZig />
          <div
            className="flex h-8 shrink-0 cursor-grab touch-none items-center justify-center bg-yellow md:hidden"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            aria-hidden
          >
            <span className="h-2 w-14 rounded-full bg-ink" />
          </div>
          <div className="flex shrink-0 items-center justify-between border-b-[3px] border-ink bg-yellow px-5 pb-4 md:min-h-24 md:px-7 md:pt-4">
            <Dialog.Title className="flex items-baseline gap-3 text-[2.25rem] leading-none font-black tracking-[-0.05em] rtl:font-normal rtl:tracking-normal">
              {t('drawerTitle')} <span className="font-retro text-2xl font-normal tracking-normal">({count})</span>
            </Dialog.Title>
            <Dialog.Close
              className="grid size-12 place-items-center rounded-full border-[3px] border-ink bg-white transition-transform duration-200 hover:rotate-90 hover:bg-red hover:text-white"
              aria-label={tc('close')}
            >
              <IconClose size={22} />
            </Dialog.Close>
          </div>

          {count === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
              <PopArt name="aloom/think" ratio={0.7} sizes="200px" className="boil !w-40" />
              <p className="mt-6 type-h3">{t('empty')}</p>
              <p className="mt-2 max-w-[30ch] type-body">{t('emptySub')}</p>
              <span className="mt-7" onClick={() => setOpen(false)}>
                <Ticket href="/products" size="lg" fill="red" ink="white" tilt={-2}>
                  {tc('browseProducts')}
                </Ticket>
              </span>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6 md:px-7">
                <QuoteList variant="compact" />
                <ReceiptFoot count={count} />
              </div>
              <div className="grid shrink-0 gap-2.5 border-t-[3px] border-ink bg-cream px-5 pt-4 md:px-7 pb-[calc(16px+env(safe-area-inset-bottom))]">
                <Button href="/quote" full size="lg" onClick={() => setOpen(false)}>
                  {t('review')}
                </Button>
                <Button
                  href={waHref(buildWa())}
                  variant="whatsapp"
                  full
                  onClick={() => track('quote_whatsapp', { itemCount: count })}
                >
                  {t('sendWhatsApp')}
                </Button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Pinking-shear edge: along the top on mobile, down the open side on desktop. */
function DrawerZig() {
  return (
    <>
      <svg className="drawer-zig -top-[13px] start-0 h-[14px] w-full md:hidden" aria-hidden focusable="false">
        <defs>
          <pattern id="dz-h" width="22" height="14" patternUnits="userSpaceOnUse">
            <path d="M0 14L11 2L22 14V15H0Z" fill="var(--color-yellow)" />
            <path d="M-11 2L0 14L11 2L22 14L33 2" fill="none" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dz-h)" />
      </svg>
      <svg className="drawer-zig -start-[13px] top-0 hidden h-full w-[14px] md:block rtl:-scale-x-100" aria-hidden focusable="false">
        <defs>
          <pattern id="dz-v" width="14" height="22" patternUnits="userSpaceOnUse">
            <path d="M14 0L2 11L14 22H15V0Z" fill="var(--color-white)" />
            <path d="M2 -11L14 0L2 11L14 22L2 33" fill="none" stroke="var(--color-ink)" strokeWidth="3" strokeLinejoin="round" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dz-v)" />
      </svg>
    </>
  );
}
