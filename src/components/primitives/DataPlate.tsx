import type { ReactNode } from 'react';
import { SHOW_UNCONFIRMED } from '@/lib/review-mode';
import { cn } from '@/lib/cn';
import { Pending, Placeholder } from './Pending';

/** placeholder: a LIKELY/TEMP value that shows in production until the client answers. */
export type PlateRow = {
  label: string;
  value: ReactNode;
  confirmed: boolean;
  note?: string;
  placeholder?: boolean;
};

/**
 * DataPlate (§3.7-1): the spec panel of a poster card. White, 3px ink line, dotted rules,
 * a flat yellow slab behind; big tight values. Specs are always straight-faced.
 * Production hides unconfirmed rows (placeholders excepted); review mode shows them highlighted.
 * `collapseUnconfirmed`: if more than half the rows are unconfirmed, production shows
 * the confirmed ones plus a single "More specs on request" row (§7.4).
 */
export function DataPlate({
  rows,
  title,
  collapseUnconfirmed,
  collapsedLabel,
  footer,
  className,
  valueClassName,
}: {
  rows: PlateRow[];
  title?: ReactNode;
  collapseUnconfirmed?: boolean;
  collapsedLabel?: string;
  footer?: ReactNode;
  className?: string;
  valueClassName?: string;
}) {
  const hidden = rows.filter((r) => !r.confirmed && !r.placeholder).length;
  const collapsed = collapseUnconfirmed && hidden > rows.length / 2;
  const visible = SHOW_UNCONFIRMED ? rows : rows.filter((r) => r.confirmed || r.placeholder);

  return (
    <div
      className={cn(
        'pop-plate relative px-5 pt-4 pb-4 sm:px-7',
        className,
      )}
    >
      {title && <div className="mb-1 px-1">{title}</div>}
      <dl className="divide-y-[3px] divide-dotted divide-ink">
        {visible.map((r) => (
          <div key={r.label} className="flex items-baseline justify-between gap-4 px-1 py-3">
            <dt className="text-[0.9375rem] leading-tight font-semibold">{r.label}</dt>
            <dd
              className={cn(
                'text-end text-[1.375rem] leading-none font-black tracking-[-0.03em] tabular rtl:tracking-normal',
                valueClassName,
              )}
            >
              {r.confirmed ? (
                r.value
              ) : r.placeholder ? (
                <Placeholder note={r.note}>{r.value}</Placeholder>
              ) : (
                <Pending note={r.note}>{r.value ?? '—'}</Pending>
              )}
            </dd>
          </div>
        ))}
        {collapsed && collapsedLabel && (
          <div className="flex items-baseline justify-between gap-4 px-1 py-3">
            <dt className="text-[0.9375rem] font-bold">{collapsedLabel}</dt>
          </div>
        )}
      </dl>
      {footer && <div className="mt-3 px-1">{footer}</div>}
    </div>
  );
}
