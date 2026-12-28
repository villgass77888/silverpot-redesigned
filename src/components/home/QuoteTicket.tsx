'use client';

import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { useQuoteCount } from '../quote/store';
import { Ticket } from '../pop/Shapes';

/** QuoteAwareLink's behaviour (quote list if it has items, else the wholesale form) in ticket clothing. */
export function QuoteTicket({ children }: { children: ReactNode }) {
  const count = useQuoteCount();
  return (
    <Link href={count > 0 ? '/quote' : '/wholesale#quote'} prefetch={false} className="hm-ticket-link pop-shape-link">
      <Ticket fill="red" ink="white" stroke="ink" size="md">
        {children}
      </Ticket>
    </Link>
  );
}
