'use client';

import { useTranslations } from 'next-intl';
import { useUI } from '../ui-store';
import { IconSearch } from '../icons';
import { cn } from '@/lib/cn';

/** Header search trigger (§6.2): icon and word on wide screens, the icon alone elsewhere. */
export function SearchButton({ className }: { className?: string }) {
  const t = useTranslations('nav');
  const open = useUI((s) => s.setSearchOpen);
  return (
    <button
      type="button"
      onClick={() => open(true)}
      className={cn('bar-icon bar-search', className)}
      aria-label={t('search')}
      aria-keyshortcuts="Control+K Meta+K /"
    >
      <IconSearch size={22} />
      <span className="bar-u hidden xl:inline">{t('search')}</span>
    </button>
  );
}
