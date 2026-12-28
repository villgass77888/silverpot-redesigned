'use client';

import Image from 'next/image';
import { Dialog } from 'radix-ui';
import { useReturnFocus } from '../useReturnFocus';
import { useTranslations } from 'next-intl';
import { IconClose } from '../icons';
import type { GalleryImage } from './Gallery';

/** Full-screen photo zoom (§7.4), pinch-zoom on mobile. Loaded on first open. */
export function ZoomDialog({
  open,
  onOpenChange,
  image,
  name,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  image: GalleryImage;
  name: string;
}) {
  const returnFocus = useReturnFocus();
  const t = useTranslations('product');
  const tc = useTranslations('common');
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="search-overlay fixed inset-0 z-[85] bg-ink/70" />
        <Dialog.Content
          {...returnFocus}
          className="search-panel fixed inset-3 z-[86] flex flex-col overflow-hidden rounded-[32px] border-[3px] border-ink bg-yellow md:inset-10"
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">{t('zoomTitle', { name })}</Dialog.Title>
          <div className="relative flex-1 touch-pinch-zoom">
            <div aria-hidden className="sunrays absolute inset-0 [--ray-b:rgb(255_255_255/0.5)]" />
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="100vw"
              quality={78}
              className="object-contain p-6 [filter:drop-shadow(10px_12px_0_var(--color-blue))]"
            />
          </div>
          <Dialog.Close
            className="absolute end-4 top-4 grid size-14 rotate-6 place-items-center rounded-full border-[3px] border-ink bg-red text-white hover:bg-blue"
            aria-label={tc('close')}
          >
            <IconClose size={22} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
