import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type Tone =
  | 'white'
  | 'foil'
  | 'yellow'
  | 'blue'
  | 'red'
  | 'cream'
  | 'pink'
  | 'sky'
  | 'mint'
  | 'orange'
  | 'night';

export const TONE_CLASSES: Record<Tone, string> = {
  white: 'bg-white text-ink on-light',
  foil: 'bg-foil text-ink on-light',
  yellow: 'bg-yellow text-ink on-yellow',
  blue: 'bg-blue text-white on-blue',
  red: 'bg-red text-white on-red',
  cream: 'bg-cream text-ink on-light',
  pink: 'bg-pink text-ink on-light',
  sky: 'bg-sky text-ink on-light',
  mint: 'bg-mint text-ink on-light',
  orange: 'bg-orange text-ink on-light',
  night: 'bg-night text-white on-blue',
};

/**
 * Full-bleed flat colour block. Sets the shadow/ink/focus context so children flip
 * correctly. `grain` is accepted for old call sites and ignored: flat colour means flat.
 */
export function Section({
  tone = 'white',
  grain,
  pad = true,
  className,
  children,
  ...rest
}: { tone?: Tone; grain?: boolean; pad?: boolean; children: ReactNode } & ComponentProps<'section'>) {
  void grain;
  return (
    <section className={cn(TONE_CLASSES[tone], pad && 'section-pad', className)} {...rest}>
      {children}
    </section>
  );
}
