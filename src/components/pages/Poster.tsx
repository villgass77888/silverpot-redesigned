import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Marker } from '../pop/Shapes';

/**
 * A headline with one painted word. `mark` is a slice of `text` (its own message key, so Arabic
 * picks its own word); if it isn't found the headline simply renders plain.
 */
export function PosterTitle({
  as: As = 'h1',
  text,
  mark,
  className,
  markClassName,
  ...rest
}: {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  text: string;
  mark?: string;
  className?: string;
  markClassName?: string;
} & Omit<ComponentProps<'h1'>, 'children'>) {
  const i = mark ? text.indexOf(mark) : -1;
  return (
    <As className={cn('poster-title', className)} {...rest}>
      {i < 0 || !mark ? (
        text
      ) : (
        <>
          {text.slice(0, i)}
          <Marker className={markClassName}>{mark}</Marker>
          {text.slice(i + mark.length)}
        </>
      )}
    </As>
  );
}

/** Till-roll paper: zigzag tears top and bottom, 3px ink line, flat slab behind. */
export function Receipt({
  className,
  children,
  style,
}: {
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div className={cn('paper paper--receipt', className)} style={style}>
      <PaperBack />
      {children}
    </div>
  );
}

/** Giant admission ticket with bitten corners. `stub` sits behind a perforation. */
export function GiantTicket({
  className,
  children,
  stub,
  style,
}: {
  className?: string;
  children: ReactNode;
  stub?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div className={cn('paper paper--ticket', stub ? 'paper--stubbed' : null, className)} style={style}>
      <PaperBack />
      {stub && <div className="paper-stub">{stub}</div>}
      <div className="paper-body">{children}</div>
    </div>
  );
}

function PaperBack() {
  return (
    <span className="paper-back" aria-hidden>
      <i className="paper-slab" />
      <i className="paper-line" />
      <i className="paper-fill" />
    </span>
  );
}

/** Two short opposing columns around a tab (references (2) and (4)). */
export function Opposing({
  start,
  tab,
  end,
  className,
}: {
  start: ReactNode;
  tab: ReactNode;
  end: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('poster-opposing', className)}>
      <p>{start}</p>
      {tab}
      <p>{end}</p>
    </div>
  );
}

/** External / tel / mailto sticker link with analytics: wraps a Ticket, Burst or OvalBadge. */
export function StickerLink({
  children,
  className,
  external,
  track,
  trackLocation,
  ...rest
}: ComponentProps<'a'> & { external?: boolean; track?: string; trackLocation?: string }) {
  return (
    <a
      className={cn('pop-shape-link inline-block', className)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(track ? { 'data-track': track, 'data-track-location': trackLocation ?? '' } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}
