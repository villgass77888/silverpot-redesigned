'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PopArt } from '../pop/Art';
import { Button } from '../primitives/Button';
import { mapsEmbedSrc } from '@/data/site';

/** Click-to-load map (§7.10): the drawn neighbourhood until the visitor asks for Google Maps. */
export function MapFacade() {
  const t = useTranslations('contact');
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="ip-map">
      <div className="ip-map-field">
        {loaded ? (
          <iframe
            src={mapsEmbedSrc()}
            title={t('mapTitle')}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <>
            <PopArt name="misc/map" ratio={1.2} sizes="(min-width:1024px) 34vw, 84vw" className="ip-map-art" />
            <Button variant="yellow" className="ip-map-load" onClick={() => setLoaded(true)}>
              {t('loadMap')}
            </Button>
          </>
        )}
      </div>
      <div className="ip-map-text">
        <p className="type-h4">{t('location')}</p>
        {!loaded && <p className="mt-1 type-small">{t('mapNote')}</p>}
      </div>
    </div>
  );
}
