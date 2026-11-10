'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { PhotoComingSoon } from './PhotoComingSoon';
import { IconExpand } from '../icons';
import { cn } from '@/lib/cn';
import type { CategorySlug } from '@/data/types';

const ZoomDialog = dynamic(() => import('./ZoomDialog').then((m) => m.ZoomDialog), { ssr: false });

export type GalleryImage = { src: string; width: number; height: number; alt: string; blur?: string };

/**
 * PDP gallery: the photo on a white label card (2.5px keyline, flat slab) on the page's colour field. Click to zoom (dialog, pinch-zoom on mobile). Thumbnails on desktop;
 * scroll-snap carousel with dots on mobile.
 * "Show dimensions" only renders once dimensions are confirmed (none yet).
 */
export function Gallery({
  images,
  name,
  category,
}: {
  images: GalleryImage[];
  code: string | null;
  name: string;
  category: CategorySlug;
}) {
  const t = useTranslations('product');
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [zoomLoaded, setZoomLoaded] = useState(false);
  const rail = useRef<HTMLDivElement>(null);

  const onRailScroll = () => {
    const el = rail.current;
    if (!el) return;
    setActive(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };

  const frame = (img: GalleryImage | null, i: number, priority: boolean) => (
    <div className={cn('pd-stage', `pd-stage--${category}`)}>
      {img ? (
        <button
          type="button"
          onClick={() => {
            setActive(i);
            setZoomLoaded(true);
            setZoom(true);
          }}
          className="group absolute inset-0 cursor-zoom-in rounded-[22px]"
          aria-label={t('zoom')}
        >
          <Image
            src={img.src}
            alt={img.alt}
            fill
            priority={priority}
            sizes="(min-width:1024px) 56vw, 100vw"
            quality={78}
            placeholder={img.blur ? 'blur' : 'empty'}
            blurDataURL={img.blur}
            className="pd-photo"
          />
          <span className="pd-zoom">
            <IconExpand size={22} />
          </span>
        </button>
      ) : (
        <PhotoComingSoon category={category} />
      )}
    </div>
  );

  if (images.length === 0) return frame(null, 0, false);

  return (
    <div>
      {/* Desktop: single frame + thumbnails. Mobile: swipe rail. */}
      <div className="hidden md:block">{frame(images[active], active, active === 0)}</div>
      <div
        ref={rail}
        onScroll={onRailScroll}
        className="scrollbar-none flex snap-x snap-mandatory gap-3 overflow-x-auto md:hidden"
      >
        {images.map((img, i) => (
          <div
            key={img.src}
            className="w-full shrink-0 snap-center"
            aria-label={t('photoOf', { n: i + 1, total: images.length })}
          >
            {frame(img, i, i === 0)}
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <>
          <div className="mt-3 flex justify-center gap-2 md:hidden" aria-hidden>
            {images.map((img, i) => (
              <span
                key={img.src}
                className={cn(
                  'size-3.5 rounded-full border-[3px] border-ink',
                  i === active ? 'bg-ink' : 'bg-white',
                )}
              />
            ))}
          </div>
          <div className="mt-2 hidden justify-center gap-4 md:flex">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={t('photoOf', { n: i + 1, total: images.length })}
                aria-pressed={i === active}
                className={cn('pd-thumb', i === active && 'pd-thumb--on')}
              >
                <Image
                  src={img.src}
                  alt=""
                  fill
                  sizes="96px"
                  quality={78}
                  className="object-contain p-1.5"
                />
              </button>
            ))}
          </div>
        </>
      )}

      {zoomLoaded && <ZoomDialog open={zoom} onOpenChange={setZoom} image={images[active]} name={name} />}
    </div>
  );
}
