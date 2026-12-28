import { useId } from 'react';
import { cn } from '@/lib/cn';

/* The industrial motifs are retired (docs/POP_DESIGN.md §1). These exports stay so existing
   call sites compile; each renders its pop replacement, or nothing. */

/** Retired: registration marks. Renders nothing. */
export function RegistrationMarks(props: { className?: string; inset?: number; size?: number }) {
  void props;
  return null;
}

/** Was hazard tape; now a diner-floor checker strip, slightly crooked. */
export function HazardTape({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('relative z-10 -my-[10px] overflow-hidden py-2', className)}>
      <div
        className="checker -mx-8 h-[34px] -rotate-[1.2deg] border-y-[3px] border-ink"
        style={{ ['--c' as string]: '14px' }}
      />
    </div>
  );
}

/** Was a barcode label; now a plain model-code tab in retro numerals. */
export function CartonLabel({ code, className }: { code: string; className?: string }) {
  return (
    <span
      aria-hidden
      dir="ltr"
      className={cn(
        'inline-flex -rotate-3 rounded-[8px] border-[2.5px] border-ink bg-white px-2 py-1 font-retro text-sm leading-none text-ink',
        className,
      )}
    >
      {code}
    </span>
  );
}

/** Round rubber-stamp badge with ring text (Latin only). */
export function Stamp({
  text,
  className,
  tone = 'red',
}: {
  text: string;
  className?: string;
  tone?: 'red' | 'blue';
}) {
  const id = useId().replace(/:/g, '');
  const colour = tone === 'red' ? 'var(--color-red)' : 'var(--color-blue)';
  const r = 69;
  const circumference = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 200 200" className={cn('block', className)} aria-hidden focusable="false">
      <defs>
        <path id={id} d={`M100 100m-${r} 0a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 -${r * 2} 0`} />
      </defs>
      <g filter="url(#sp-rough)">
        <circle cx="100" cy="100" r="95" fill="none" stroke={colour} strokeWidth="7" />
        <circle cx="100" cy="100" r="56" fill={colour} />
        <text fill={colour} fontFamily="var(--font-bricolage), sans-serif" fontWeight="900" fontSize="22" direction="ltr">
          <textPath href={`#${id}`} textLength={circumference - 6} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
        <path
          d="M100 62c5 22 11 29 33 38c-22 7-28 14-33 38c-5-24-11-31-33-38c22-9 28-16 33-38Z"
          fill="var(--color-white)"
        />
      </g>
    </svg>
  );
}

/** Retired: rivets. Renders nothing. */
export function Rivets() {
  return null;
}
