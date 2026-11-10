import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { IconCheck } from '@/components/icons';

export type ChipShape = 'oval' | 'ticket';

/** The chip look, shared with link chips (filters that are really pages). */
export function chipClasses({
  selected,
  size = 'md',
  shape = 'oval',
  className,
}: {
  selected?: boolean;
  size?: 'md' | 'lg';
  shape?: ChipShape;
  className?: string;
} = {}) {
  return cn(
    'pop-chip',
    size === 'lg' && 'pop-chip--lg',
    shape === 'ticket' && 'pop-ticket',
    selected && 'pop-chip--on',
    className,
  );
}

/** A pressable chip (filter, answer). Selected = blue, pressed in, with a check (never colour alone). */
export function Chip({
  selected,
  count,
  children,
  className,
  size = 'md',
  shape = 'oval',
  ...rest
}: ComponentProps<'button'> & {
  selected?: boolean;
  count?: number;
  size?: 'md' | 'lg';
  shape?: ChipShape;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={chipClasses({ selected, size, shape, className })}
      {...rest}
    >
      {selected && <IconCheck size={16} className="-ms-1" />}
      {children}
      {count !== undefined && (
        <span className="font-retro text-[0.8125rem] leading-none" dir="ltr">
          {count}
        </span>
      )}
    </button>
  );
}

/** A static chip (tags like "Good for"): no slab, because it can't be pressed. */
export function StaticChip({
  children,
  className,
  icon,
}: {
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span className={cn('pop-chip pop-chip--static', className)}>
      {icon}
      {children}
    </span>
  );
}
