import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { PosterTitle } from './Poster';

/**
 * The compact head shared by the inner pages (v2 label look): crumbs, one confident headline,
 * one line of copy, then whatever the visitor came for. Art sits beside it from md up only, so on
 * a phone the first screen holds the task and not the decoration.
 */
export function PageHead({
  crumbs,
  title,
  mark,
  markClassName,
  sub,
  aside,
  className,
  children,
}: {
  crumbs: ReactNode;
  title: string;
  mark?: string;
  markClassName?: string;
  sub?: ReactNode;
  aside?: ReactNode;
  /** Field colour and its context class, for example "on-yellow bg-orange". */
  className?: string;
  children?: ReactNode;
}) {
  return (
    <section className={cn('ip-head text-ink', className)} data-reveal-skip>
      <div className="shell ip-wrap">
        {crumbs}
        <div className={cn('ip-head-grid', aside ? 'ip-head-grid--aside' : null)}>
          <div>
            <PosterTitle text={title} mark={mark} markClassName={markClassName} className="ip-h1" />
            {sub && <p className="ip-sub">{sub}</p>}
            {children}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}

/** Order slip: a blue printed head over cream paper. Holds every long form on the site. */
export function Slip({ title, from, children }: { title: ReactNode; from?: ReactNode; children: ReactNode }) {
  return (
    <div className="ip-slip on-light">
      <div className="ip-slip-head">
        {title}
        {from && <p className="ip-slip-from">{from}</p>}
      </div>
      <div className="ip-slip-body">{children}</div>
    </div>
  );
}
