import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

export type FactRow = {
  label: ReactNode;
  value: ReactNode;
  href?: string;
  swatch?: 'yellow' | 'red' | 'blue';
};

/**
 * A "facts panel" in the manner of the nutrition box on a retro label (references/v2/3.webp):
 * heavy title, thick rule, hairline-ruled rows, a line of small print. True values only.
 */
export function FactsBox({
  title,
  rows,
  foot,
  className,
}: {
  title: ReactNode;
  rows: FactRow[];
  foot?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('facts', className)}>
      <p className="facts-title">{title}</p>
      <ul className="facts-rows">
        {rows.map((r, i) => {
          const inner = (
            <>
              <span className="facts-k">
                {r.swatch && <span className={cn('mega-swatch', `mega-swatch--${r.swatch}`)} aria-hidden />}
                {r.label}
              </span>
              <span className="facts-v">{r.value}</span>
            </>
          );
          return (
            <li key={i}>
              {r.href ? (
                <Link href={r.href} className="facts-line facts-link">
                  {inner}
                  <span aria-hidden className="mega-arrow">
                    →
                  </span>
                </Link>
              ) : (
                <div className="facts-line">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
      {foot && <p className="facts-foot">{foot}</p>}
    </div>
  );
}
