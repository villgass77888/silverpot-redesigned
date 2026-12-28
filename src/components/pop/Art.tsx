import type { CSSProperties } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { popArt, popFilms, type PopArtName, type PopFilmName } from '@/data/pop-art.generated';
import { FilmLoop } from './FilmLoop';

/**
 * A masked still from public/images/pop. Decorative unless `alt` is set.
 * Unknown names (art still in production) render an empty box of the right ratio, never a broken image.
 */
export function PopArt({
  name,
  alt = '',
  className,
  style,
  sizes = '(min-width:1024px) 40vw, 90vw',
  priority,
  loading,
  ratio = 1,
}: {
  name: PopArtName | (string & {});
  alt?: string;
  className?: string;
  style?: CSSProperties;
  sizes?: string;
  priority?: boolean;
  loading?: 'eager' | 'lazy';
  /** Fallback w/h while the art doesn't exist yet. */
  ratio?: number;
}) {
  const a = (popArt as Record<string, { src: string; w: number; h: number } | undefined>)[name];
  if (!a) return <span aria-hidden data-art-missing={name} className={cn('block', className)} style={{ aspectRatio: ratio, ...style }} />;
  return (
    <Image
      src={a.src}
      alt={alt}
      width={a.w}
      height={a.h}
      sizes={sizes}
      quality={78}
      priority={priority}
      loading={loading}
      className={cn('block h-auto w-full', className)}
      style={style}
      draggable={false}
    />
  );
}

/** A masked film by name; falls back to the still of the same name until the clip exists. */
export function PopFilm({
  name,
  alt = '',
  className,
  style,
  loop,
  playing,
  onEnded,
  ratio = 16 / 9,
}: {
  name: PopFilmName | (string & {});
  alt?: string;
  className?: string;
  style?: CSSProperties;
  loop?: boolean;
  playing?: boolean;
  onEnded?: () => void;
  ratio?: number;
}) {
  const f = (popFilms as Record<string, { src: string; poster: string; w: number; h: number } | undefined>)[name];
  if (!f) return <PopArt name={name} alt={alt} className={className} style={style} ratio={ratio} />;
  return (
    <FilmLoop
      src={f.src}
      poster={f.poster}
      width={f.w}
      height={f.h}
      alt={alt}
      className={className}
      style={style}
      loop={loop}
      playing={playing}
      onEnded={onEnded}
    />
  );
}
