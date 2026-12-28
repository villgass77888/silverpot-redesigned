import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * RimFrame: an ink-outlined poster frame. `grid` (blueprint) and `marks` (registration
 * marks) are retired; the props stay so old call sites keep compiling.
 */
export function RimFrame({
  children,
  tone = 'foil',
  className,
}: {
  children?: ReactNode;
  tone?: 'foil' | 'white';
  grid?: boolean;
  marks?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative isolate overflow-hidden rounded-[28px] border-[3px] border-ink',
        tone === 'foil' ? 'bg-cream' : 'bg-white',
        className,
      )}
    >
      {children}
    </div>
  );
}
