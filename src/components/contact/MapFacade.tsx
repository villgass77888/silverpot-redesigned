'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PopArt } from '../pop/Art';
import { Marker, Ticket } from '../pop/Shapes';
import { StampFrame } from '../pop/StampFrame';
import { mapsEmbedSrc } from '@/data/site';

/** Click-to-load map (§7.10): a postage stamp of the neighbourhood until the visitor asks for Google Maps. */
export function MapFacade() {
  const t = useTranslations('contact');
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={loaded ? undefined : 'rotate-[1.4deg] rtl:-rotate-[1.4deg]'}>
      <StampFrame fill="blue" wave={44} amp={8} className="aspect-[4/3.6] w-full" innerClassName="rounded-[12px]">
        {loaded ? (
          <iframe
            src={mapsEmbedSrc()}
            title={t('mapTitle')}
            className="absolute inset-[6%] h-[88%] w-[88%] rounded-[14px] border-[3px] border-ink bg-white"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <>
            <div aria-hidden className="absolute inset-0 halftone text-white/15" />
            <PopArt
              name="misc/map"
              ratio={1.2}
              sizes="(min-width:1024px) 36vw, 90vw"
              className="absolute start-[9%] top-[5%] !w-[82%]"
            />
            <p aria-hidden className="absolute start-[9%] top-[9%] text-[clamp(1.57rem,3.5vw,2.8rem)] text-yellow">
              <Marker>{t('location').split(/[,،]/)[0]}</Marker>
            </p>
            <div className="absolute inset-x-[7%] bottom-[8%] flex flex-col items-center gap-2.5 text-center">
              <button type="button" onClick={() => setLoaded(true)} className="sticker-btn">
                <Ticket size="lg" fill="yellow" ink="blue" stroke="ink" tilt={-2}>
                  {t('loadMap')}
                </Ticket>
              </button>
              <p className="max-w-[34ch] text-sm leading-tight font-semibold text-white">{t('mapNote')}</p>
            </div>
          </>
        )}
      </StampFrame>
    </div>
  );
}
