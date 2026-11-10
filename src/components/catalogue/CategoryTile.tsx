import type { CSSProperties } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { CategorySlug } from '@/data/types';
import { cn } from '@/lib/cn';
import { OvalBadge, pc, type PopColor } from '../pop/Shapes';

export type FamilySpec = {
  a: { title: string; text: string };
  /** One true value from the catalogue, big, with its unit under it. */
  mid: { value: string; unit: string };
  b: { title: string; text: string };
};

/** Photo placement inside the top half, per family (card-width units). */
const PHOTO: Record<CategorySlug, CSSProperties> = {
  containers: { width: '78cqw', rotate: 'calc(-4deg * var(--dirx, 1))', translate: '0 9cqw' },
  platters: { width: '70cqw', rotate: 'calc(-8deg * var(--dirx, 1))', translate: '0 3cqw' },
  foil: { width: '84cqw', rotate: 'calc(3deg * var(--dirx, 1))', translate: '0 5cqw' },
};

const SCALLOPS = 16;
/** Even scallops: a whole number of bumps at any width (no half waves at the ends). */
const SEAM = `M0 12${Array.from({ length: SCALLOPS }, (_, i) => ` A10 9 0 0 1 ${(i + 1) * 20} 12`).join('')}`;

/**
 * Family label card (references/ (5).png). `seam`: double keyline, white top, scalloped seam,
 * flat colour base. `panel`: all colour with an inset white panel. Both: big name, a ruled
 * one-liner, a three-column spec row (true data only) and a ring-text oval hanging off the corner.
 * The whole card is one link.
 */
export function CategoryTile({
  slug,
  variant,
  colour,
  slab = 'blue',
  title,
  line,
  countLabel,
  spec,
  image,
  index,
  className,
}: {
  slug: CategorySlug;
  variant: 'seam' | 'panel';
  colour: PopColor;
  slab?: PopColor;
  title: string;
  line: string;
  countLabel: string;
  spec: FamilySpec;
  image: { src: string; alt: string } | null;
  index: number;
  className?: string;
}) {
  const seam = variant === 'seam';
  return (
    <div className={cn('fam-wrap', className)}>
      <Link
        href={`/products/${slug}`}
        className={cn('fam', seam ? 'fam--seam' : 'fam--panel')}
        style={
          {
            '--fam': pc(colour),
            '--slab': pc(slab),
            '--len': Math.max(title.length, 7),
          } as CSSProperties
        }
      >
        <span className="fam-badge" aria-hidden>
          <OvalBadge tilt={index % 2 ? -6 : 6} fill="white" ink="blue" className="fam-oval">
            <span className="fam-badge-label">{countLabel}</span>
          </OvalBadge>
        </span>
        <span className="fam-top">
          {image && (
            <span className="fam-photo" style={PHOTO[slug]}>
              <Image
                src={image.src}
                alt={image.alt}
                width={800}
                height={800}
                sizes="(min-width:1024px) 300px, (min-width:768px) 40vw, 80vw"
                quality={78}
                className="fam-img"
                draggable={false}
              />
            </span>
          )}
        </span>
        <span className="fam-base">
          {seam && (
            <svg className="fam-seam" viewBox={`0 0 ${SCALLOPS * 20} 14`} preserveAspectRatio="none" aria-hidden focusable="false">
              <path d={`${SEAM} V14 H0Z`} fill="var(--fam)" />
              <path d={SEAM} fill="none" stroke="var(--color-ink)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </svg>
          )}
          <span className="fam-body">
            <h3 className="fam-title">{title}</h3>
            <span className="fam-line">{line}</span>
            <span className="fam-spec">
              <span className="fam-col">
                <strong>{spec.a.title}</strong>
                <span>{spec.a.text}</span>
              </span>
              <span className="fam-col fam-col--mid">
                <bdi>{spec.mid.value}</bdi>
                <span>{spec.mid.unit}</span>
              </span>
              <span className="fam-col">
                <strong>{spec.b.title}</strong>
                <span>{spec.b.text}</span>
              </span>
            </span>
          </span>
        </span>
      </Link>
    </div>
  );
}
