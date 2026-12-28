'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { IconWhatsApp } from '@/components/icons';
import { PosterTitle, StickerLink } from '@/components/pages/Poster';
import { PopArt } from '@/components/pop/Art';
import { Burst, Kapow, Ticket } from '@/components/pop/Shapes';
import { waHref } from '@/lib/whatsapp';

/** Error boundary (§7.13): "Try again" calls reset(); WhatsApp as the human fallback. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations('error');
  const tc = useTranslations('common');
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="on-light relative overflow-hidden bg-sky pt-12 text-center text-ink" data-reveal-skip>
      <div className="relative z-[2] shell">
        <PosterTitle
          text={t('h1')}
          mark={t('mark')}
          markClassName="text-red"
          className="poster-title--md mx-auto max-w-[13ch]"
        />
        <p className="mx-auto mt-7 max-w-[44ch] text-lg leading-snug font-semibold md:text-xl">{t('body')}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-5">
          <button type="button" onClick={reset} className="sticker-btn">
            <Ticket size="lg" fill="red" ink="white" tilt={-3}>
              {t('retry')}
            </Ticket>
          </button>
          <StickerLink href={waHref()} external track="whatsapp_click" trackLocation="error">
            <Burst fill="blue" ink="yellow" tilt={4} className="!px-[2.3em] !py-[1.2em] text-xl">
              <span className="inline-flex items-center gap-2">
                <IconWhatsApp size={24} />
                {tc('chatWhatsApp')}
              </span>
            </Burst>
          </StickerLink>
        </div>
      </div>
      <div aria-hidden className="relative mt-12">
        <div className="floor-404 checker" />
        <div className="relative mx-auto w-[min(60%,300px)]">
          <PopArt name="aloom/think" ratio={0.7} sizes="300px" />
          <span className="absolute -end-[38%] top-[2%] text-[clamp(1.22rem,2.8vw,2.1rem)]">
            <Kapow fill="yellow" ink="red" tilt={-8} className="kapow-in">
              <span className="font-retro">{t('kapow')}</span>
            </Kapow>
          </span>
        </div>
      </div>
    </section>
  );
}
