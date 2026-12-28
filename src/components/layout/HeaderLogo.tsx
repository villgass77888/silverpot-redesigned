import { LOGO } from '../brand/logo-data';
import { cn } from '@/lib/cn';

/**
 * The three-star logo as a die-cut sticker (ink line, white edge) from the shared sprite symbol:
 * strokes inherit into <use>, so the outline costs two extra references, not two extra copies.
 */
export function HeaderLogo({ className, edge = 34 }: { className?: string; edge?: number }) {
  const { w, h } = LOGO.box;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn('die-cut block overflow-visible', className)}
      aria-hidden
      focusable="false"
    >
      <use href="#sp-logo" stroke="var(--color-ink)" strokeWidth={edge + 18} strokeLinejoin="round" />
      <use href="#sp-logo" stroke="var(--color-white)" strokeWidth={edge} strokeLinejoin="round" />
      <use href="#sp-logo" />
    </svg>
  );
}
