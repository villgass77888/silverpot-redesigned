'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { PopArt } from '../pop/Art';
import { Kapow, Twinkle } from '../pop/Shapes';
import { richTags } from '../primitives/Pending';

/** Success state (§7.6, §7.11): a Kapow, Aloom waving, title, subline, reply time (once confirmed). */
export function FormSuccess({
  title,
  sub,
  responseTimeHours,
  children,
}: {
  title: string;
  sub?: string;
  responseTimeHours: number | null;
  children?: ReactNode;
}) {
  const t = useTranslations('quote');
  const tf = useTranslations('forms');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="flex flex-col items-center py-10 text-center outline-none"
    >
      <div aria-hidden className="relative w-[min(72%,250px)]">
        <PopArt name="aloom/wave" ratio={0.7} sizes="250px" className="boil" />
        <span className="absolute -start-[42%] -top-5 text-[clamp(1.05rem,2.8vw,1.4rem)] md:-start-[78%]">
          <Kapow fill="yellow" ink="red" tilt={-9} className="kapow-in">
            <span className="font-retro">{tf('kapow')}</span>
          </Kapow>
        </span>
        <Twinkle className="float-a absolute -end-6 top-[12%] size-12" fill="pink" />
        <Twinkle className="float-b absolute -end-12 top-[46%] size-7" fill="sky" />
      </div>
      <p className="poster-title poster-title--sm mt-7 max-w-[14ch]">{title}</p>
      {sub && (
        <p className="mt-4 max-w-[40ch] text-lg leading-snug font-medium">
          {sub}{' '}
          {responseTimeHours
            ? t('responseTime', { hours: responseTimeHours })
            : t.rich('replyTimeTemp', richTags())}
        </p>
      )}
      {children && <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
