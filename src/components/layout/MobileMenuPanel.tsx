'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Dialog } from 'radix-ui';
import { useReturnFocus } from '../useReturnFocus';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { useUI } from '../ui-store';
import { IconCaretDown, IconClose, IconPhone, IconWhatsApp } from '../icons';
import { HeaderLogo } from './HeaderLogo';
import { LanguageToggle } from './LanguageToggle';
import { waHref } from '@/lib/whatsapp';
import { site, telHref } from '@/data/site';
import { cn } from '@/lib/cn';
import type { MegaColumn } from './MegaMenu';

/**
 * Mobile menu (§6.2, v2): a full-screen ruled label. Links on 2px rules, Products expands into
 * the three families (cutout, name, count) plus All products and the size finder; call and
 * WhatsApp on a blue band at the bottom. Focus trapped, Esc closes (Radix Dialog).
 * Loaded on first open (see MobileMenu.tsx) so Radix stays out of first-load JS.
 */
export function MobileMenuPanel({
  columns,
  navLinks,
}: {
  columns: MegaColumn[];
  navLinks: { href: string; label: string }[];
}) {
  const returnFocus = useReturnFocus();
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const open = useUI((s) => s.menuOpen);
  const setOpen = useUI((s) => s.setMenuOpen);
  const [productsOpen, setProductsOpen] = useState(false);
  const [family, setFamily] = useState<string | null>(null);
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  // Close on navigation (not on mount: this panel mounts lazily on first open).
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      setOpen(false);
    }
  }, [pathname, setOpen]);

  const stamp = (i: number) => ({ animation: `sp-link-stamp 260ms var(--ease-stamp) ${60 + i * 35}ms both` });

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Content
          {...returnFocus}
          className="menu-poster on-light fixed inset-0 z-[80] flex flex-col overflow-x-clip overflow-y-auto"
          style={{ animation: 'sp-overlay-in 120ms steps(2) both' }}
          aria-describedby={undefined}
        >
          <Dialog.Title className="sr-only">{t('menu')}</Dialog.Title>
          <div className="menu-top">
            <HeaderLogo className="h-[52px] w-auto" />
            <Dialog.Close className="tix tix-white tix-press gap-1.5 px-4 text-sm font-extrabold">
              <IconClose size={16} />
              {t('closeMenu')}
            </Dialog.Close>
          </div>

          <nav aria-label={t('main')} className="relative z-[2] flex-1 px-5 pt-2 pb-8">
            <ul>
              <li style={stamp(0)}>
                <button
                  type="button"
                  className="menu-big flex w-full items-center justify-between text-start"
                  aria-expanded={productsOpen}
                  onClick={() => setProductsOpen((o) => !o)}
                >
                  {t('products')}
                  <span
                    className={cn(
                      'grid size-9 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-white transition-transform duration-200',
                      productsOpen && 'rotate-180',
                    )}
                  >
                    <IconCaretDown size={16} />
                  </span>
                </button>
                <div
                  className="grid transition-[grid-template-rows,visibility] duration-200"
                  style={{
                    gridTemplateRows: productsOpen ? '1fr' : '0fr',
                    visibility: productsOpen ? 'visible' : 'hidden',
                  }}
                >
                  <ul className="overflow-hidden" aria-label={t('families')}>
                    {columns.map((c, i) => {
                      const on = family === c.slug;
                      const listId = `menu-fam-${c.slug}`;
                      return (
                        <li
                          key={c.slug}
                          className={cn(
                            'menu-fam',
                            `mega-tone--${c.tone}`,
                            i === 0 && 'pt-1',
                            on && 'is-open',
                          )}
                        >
                          <button
                            type="button"
                            className="menu-family"
                            aria-expanded={on}
                            aria-controls={listId}
                            onClick={() => setFamily(on ? null : c.slug)}
                          >
                            <span className="relative block h-11 w-14 shrink-0" aria-hidden>
                              {c.thumb && (
                                <Image
                                  src={c.thumb}
                                  alt=""
                                  fill
                                  sizes="56px"
                                  quality={78}
                                  className="object-contain"
                                />
                              )}
                            </span>
                            <span className="min-w-0 flex-1 text-start">
                              <span className="block leading-tight font-extrabold">{c.shortName}</span>
                              <span className="menu-family-count">{c.countLabel}</span>
                            </span>
                            <span className="menu-fam-caret" aria-hidden>
                              <IconCaretDown size={14} />
                            </span>
                          </button>
                          <div className="menu-fam-body" id={listId} hidden={!on}>
                            <ul className="menu-tiles">
                              {c.items.map((p) => (
                                <li key={p.id}>
                                  <Link href={p.href} className="menu-prod">
                                    <span className="menu-prod-pic" aria-hidden>
                                      {p.thumb ? (
                                        <Image
                                          src={p.thumb}
                                          alt=""
                                          fill
                                          sizes="150px"
                                          quality={78}
                                          className="object-contain"
                                        />
                                      ) : (
                                        tc('photoComingSoon')
                                      )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      {p.name}
                                      {p.code && (
                                        <span className="mega-item-code">
                                          <span className="sr-only">{`, ${t('model')} `}</span>
                                          <bdi dir="ltr">{p.code}</bdi>
                                        </span>
                                      )}
                                    </span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                            <Link
                              href={`/products/${c.slug}`}
                              className="tix tix-white mega-all menu-fam-all"
                            >
                              {t('megaAll', { name: c.name.toLowerCase() })}
                              <span aria-hidden className="mega-arrow">
                                →
                              </span>
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                    <li className="flex flex-wrap gap-x-6 pt-1 pb-4">
                      <Link href="/products" className="menu-sub">
                        {t('allProducts')}
                      </Link>
                      <Link href="/size-finder" className="menu-sub">
                        {t('megaFinderKicker')}
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>
              {navLinks.map((l, i) => (
                <li key={l.href} style={stamp(i + 1)}>
                  <Link
                    href={l.href}
                    className="menu-big block"
                    aria-current={pathname === l.href ? 'page' : undefined}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="relative z-[2] shrink-0 border-t-[2.5px] border-ink">
            <div className="on-blue grid gap-3 bg-blue px-5 pt-5 pb-[calc(20px+env(safe-area-inset-bottom))] text-white">
              <div className="grid gap-3 min-[430px]:grid-cols-2">
                <a
                  href={telHref(site.phones.landline.e164)}
                  className="tix tix-white tix-press min-h-12 gap-2 px-4 text-[0.9375rem] font-extrabold"
                  data-track="call_click"
                  data-track-location="menu"
                >
                  <IconPhone size={20} />
                  <span className="whitespace-nowrap">
                    {tc('call', { phone: '' })}
                    <bdi dir="ltr">{site.phones.landline.display}</bdi>
                  </span>
                </a>
                <a
                  href={waHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tix tix-press min-h-12 gap-2 px-4 text-[0.9375rem] font-extrabold"
                  data-track="whatsapp_click"
                  data-track-location="menu"
                >
                  <IconWhatsApp size={20} />
                  {tc('chatWhatsApp')}
                </a>
              </div>
              <LanguageToggle tone="dark" className="pt-1" />
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
