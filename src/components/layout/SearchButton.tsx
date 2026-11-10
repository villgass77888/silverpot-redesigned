'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useUI } from '../ui-store';
import { IconSearch } from '../icons';

/** Header search trigger (§6.2): an oval slot with the shortcut on wide screens, an icon elsewhere. */
export function SearchButton() {
  const t = useTranslations('nav');
  const open = useUI((s) => s.setSearchOpen);
  const [mac, setMac] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- platform only known on the client
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  return (
    <button
      type="button"
      onClick={() => open(true)}
      className="bar-search"
      aria-label={t('search')}
      aria-keyshortcuts="Control+K Meta+K /"
    >
      <IconSearch size={22} />
      <span className="hidden xl:inline">{t('search')}</span>
      <kbd className="hidden rounded-full bg-ink px-2 py-1 font-sans text-[0.6875rem] leading-none font-bold text-yellow min-[1480px]:inline">
        {mac ? '⌘K' : 'Ctrl K'}
      </kbd>
    </button>
  );
}
