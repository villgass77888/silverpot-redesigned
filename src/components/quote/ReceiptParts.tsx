'use client';

import { useTranslations } from 'next-intl';
import { Twinkle } from '../pop/Shapes';
import { Logo } from '../brand/Logo';

/** Receipt header: the shop's name, the town, the year. Latin on purpose (it's the brand block). */
export function ReceiptHead() {
  return (
    <div className="flex flex-col items-center text-center" aria-hidden>
      <Logo symbol decorative className="h-auto w-36" />
      <span className="mt-3 flex items-center gap-2 font-retro text-sm" dir="ltr">
        <Twinkle className="size-4" fill="yellow" />
        AJMAN · SINCE 1997
        <Twinkle className="size-4" fill="yellow" />
      </span>
    </div>
  );
}

/** Receipt total: how many products are on the list. */
export function ReceiptFoot({ count }: { count: number }) {
  const t = useTranslations('quote');
  return (
    <div aria-hidden>
      <div className="dash-rule" />
      <div className="mt-1.5 dash-rule" />
      <div className="flex items-end justify-between gap-4 pt-4">
        <span className="text-xl leading-none font-black tracking-[-0.03em] rtl:tracking-normal">{t('total')}</span>
        <span className="font-retro text-[2.75rem] leading-[0.8]">{count}</span>
      </div>
      <p className="mt-5 text-center type-hand">{t('receiptThanks')}</p>
    </div>
  );
}
