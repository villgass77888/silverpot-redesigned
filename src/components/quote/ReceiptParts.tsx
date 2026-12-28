'use client';

import { useTranslations } from 'next-intl';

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
    </div>
  );
}
