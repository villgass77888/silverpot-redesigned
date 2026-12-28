'use client';

import { useEffect, useRef } from 'react';
import { useUI, type Toast } from '../ui-store';
import { PopArt } from '../pop/Art';
import { IconClose } from '../icons';
import { useTranslations } from 'next-intl';

/**
 * Toasts (§4.4): bottom-left on desktop, above the bottom bar on mobile, slapped on like a
 * sticker with a tiny Aloom, auto-dismiss after 4 s, pause on hover. Announcements go through the
 * Announcer live region, so this stack itself is not a live region.
 */
export function Toaster() {
  const toasts = useUI((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-[calc(84px+env(safe-area-inset-bottom))] z-[70] flex flex-col items-start gap-2 md:inset-x-auto md:start-6 md:bottom-6">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} />
      ))}
    </div>
  );
}

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = useUI((s) => s.dismissToast);
  const t = useTranslations('common');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remaining = useRef(4000);
  const started = useRef(0);

  const start = () => {
    started.current = Date.now();
    timer.current = setTimeout(() => dismiss(toast.id), remaining.current);
  };
  const pause = () => {
    if (timer.current) clearTimeout(timer.current);
    remaining.current -= Date.now() - started.current;
  };

  useEffect(() => {
    start();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="pop-toast pointer-events-auto relative flex min-h-16 items-center gap-3 py-2 ps-[4.75rem] pe-2"
      onMouseEnter={pause}
      onMouseLeave={start}
    >
      <PopArt
        name={toast.tone === 'success' ? 'aloom/wave' : 'aloom/think'}
        ratio={0.7}
        sizes="72px"
        className="absolute start-2 bottom-1 !w-[60px]"
      />
      <span className="text-lg leading-tight font-extrabold tracking-[-0.02em] rtl:tracking-normal">
        {toast.message}
      </span>
      <button
        type="button"
        onClick={() => dismiss(toast.id)}
        className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-ink hover:text-yellow"
        aria-label={t('close')}
      >
        <IconClose size={18} />
      </button>
    </div>
  );
}
