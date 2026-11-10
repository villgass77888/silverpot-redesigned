'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { IconCaretDown } from '../icons';
import { PopArt } from '../pop/Art';
import type { CategorySlug } from '@/data/types';

export type MegaItem = {
  id: string;
  href: string;
  /** Plain display name (productDisplayName). */
  name: string;
  code: string | null;
  thumb: string | null;
};

export type MegaColumn = {
  slug: CategorySlug;
  name: string;
  shortName: string;
  tone: 'yellow' | 'red' | 'blue';
  /** Cutout of the family's hero product. */
  thumb: string | null;
  countLabel: string;
  items: MegaItem[];
};

type Phase = 'closed' | 'open' | 'closing';

const ENTER_MS = 140;
const LEAVE_MS = 250;
const CLOSE_MS = 130;
/** Dwell before a family card switches the tiles, so a diagonal move across a card doesn't. */
const SWITCH_MS = 90;

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Products mega menu (§6.2, v3 "the shelf"): three family cards on the side switch a sheet of
 * picture tiles; a tile floods with its family colour and the product pops on hover or focus.
 * Hover intent 140ms in / 250ms out; click toggles; ArrowDown on the trigger opens and focuses;
 * arrows move over the tiles and back to the family cards; Esc closes and returns focus; focus is
 * trapped while open. On touch the first tap on a family card switches, the second follows it.
 * Reduced motion keeps every function and drops the motion (pop/shell.css).
 */
export function MegaMenu({
  label,
  columns,
  extra = [],
}: {
  label: string;
  columns: MegaColumn[];
  extra?: { href: string; label: string }[];
}) {
  const t = useTranslations('nav');
  const tc = useTranslations('common');
  const [phase, setPhase] = useState<Phase>('closed');
  const [fam, setFam] = useState<CategorySlug>(columns[0].slug);
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const intent = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusFirst = useRef(false);
  const dwell = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tapSwitch = useRef(false);
  const pathname = usePathname();
  const open = phase === 'open';

  const clearIntent = () => {
    if (intent.current) clearTimeout(intent.current);
    intent.current = null;
  };

  const show = useCallback(() => {
    clearIntent();
    setPhase('open');
  }, []);

  const close = useCallback((refocus = false) => {
    clearIntent();
    if (refocus) triggerRef.current?.focus();
    if (reduced()) {
      setPhase('closed');
      return;
    }
    setPhase((p) => (p === 'closed' ? p : 'closing'));
    intent.current = setTimeout(() => setPhase('closed'), CLOSE_MS);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close on route change
  useEffect(() => setPhase('closed'), [pathname]);

  // Keyboard open: focus the first family header once the panel is visible.
  useEffect(() => {
    if (open && focusFirst.current) {
      focusFirst.current = false;
      panelRef.current?.querySelector<HTMLElement>('[data-nav]')?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      }
      if (e.key === 'Tab' && panelRef.current) {
        const nodes = [
          triggerRef.current,
          ...panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        ].filter((n): n is HTMLElement => !!n && !n.closest('[hidden]'));
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, close]);

  useEffect(
    () => () => {
      clearIntent();
      if (dwell.current) clearTimeout(dwell.current);
    },
    [],
  );

  const hoverOpen = () => {
    clearIntent();
    if (phase === 'closing') return show();
    if (phase === 'open') return;
    intent.current = setTimeout(show, ENTER_MS);
  };
  const hoverClose = () => {
    clearIntent();
    if (phase === 'closed') return;
    intent.current = setTimeout(() => close(), LEAVE_MS);
  };

  const cancelDwell = () => {
    if (dwell.current) clearTimeout(dwell.current);
    dwell.current = null;
  };

  /** Arrow keys: over the tiles in reading order, out to the family cards at the start edge. */
  const onGridKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    if (!el.matches('[data-nav]')) return;
    const rtl = document.documentElement.dir === 'rtl';
    const fwd = e.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
    const back = e.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
    const heads = [...(panelRef.current?.querySelectorAll<HTMLElement>('.mega-fam') ?? [])];
    const sheet = panelRef.current?.querySelector<HTMLElement>('.mega-sheet:not([hidden])');
    const tiles = [...(sheet?.querySelectorAll<HTMLElement>('[data-nav]') ?? [])];
    const isHead = el.classList.contains('mega-fam');
    let next: HTMLElement | undefined;
    if (isHead) {
      const i = heads.indexOf(el);
      if (e.key === 'ArrowDown') next = heads[Math.min(i + 1, heads.length - 1)];
      else if (e.key === 'ArrowUp') next = heads[Math.max(i - 1, 0)];
      else if (e.key === 'Home') next = heads[0];
      else if (e.key === 'End') next = heads[heads.length - 1];
      else if (fwd) next = tiles[0];
      else if (!back) return;
    } else {
      const i = tiles.indexOf(el);
      const top = el.getBoundingClientRect().top;
      const mid = (n: HTMLElement) => {
        const r = n.getBoundingClientRect();
        return r.left + r.width / 2;
      };
      /** Nearest tile in the closest row above or below. */
      const vertical = (dir: 1 | -1) => {
        const rows = tiles.filter((n) => (n.getBoundingClientRect().top - top) * dir > 4);
        const row = Math.min(...rows.map((n) => Math.abs(n.getBoundingClientRect().top - top)));
        return rows
          .filter((n) => Math.abs(Math.abs(n.getBoundingClientRect().top - top) - row) < 4)
          .sort((a, b) => Math.abs(mid(a) - mid(el)) - Math.abs(mid(b) - mid(el)))[0];
      };
      const rowStart = i === 0 || Math.abs(tiles[i - 1].getBoundingClientRect().top - top) > 4;
      if (e.key === 'ArrowDown') next = vertical(1);
      else if (e.key === 'ArrowUp') next = vertical(-1);
      else if (e.key === 'Home') next = tiles[0];
      else if (e.key === 'End') next = tiles[tiles.length - 1];
      else if (fwd) next = tiles[i + 1];
      else if (back) next = rowStart ? heads.find((h) => h.dataset.fam === fam) : tiles[i - 1];
      else return;
    }
    e.preventDefault();
    next?.focus();
  };

  return (
    <div
      onPointerEnter={(e) => e.pointerType === 'mouse' && hoverOpen()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hoverClose()}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusFirst.current = true;
            if (open) panelRef.current?.querySelector<HTMLElement>('[data-nav]')?.focus();
            else show();
          }
        }}
        className={cn('pop-nav', open && 'is-active')}
      >
        {label}
        <IconCaretDown size={14} className={cn('transition-transform duration-200', open && 'rotate-180')} />
      </button>

      <div
        ref={panelRef}
        id={id}
        hidden={phase === 'closed'}
        className={cn('mega-panel', phase === 'closing' && 'is-closing')}
      >
        <svg className="mega-keyline" aria-hidden focusable="false">
          <rect pathLength={1} x="1.25" y="1.25" width="100%" height="100%" rx={21} ry={21} />
        </svg>
        <div className="mega-scroll">
          <div className="mega-grid" onKeyDown={onGridKey}>
            <p className="sr-only">{t('megaMenuHint')}</p>
            {columns.map((c) => {
              const on = c.slug === fam;
              return (
                <Fragment key={c.slug}>
                  <Link
                    href={`/products/${c.slug}`}
                    className={cn('mega-fam', `mega-tone--${c.tone}`, on && 'is-on')}
                    id={`${id}-${c.slug}`}
                    data-nav
                    data-fam={c.slug}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== 'mouse') return;
                      cancelDwell();
                      dwell.current = setTimeout(() => setFam(c.slug), SWITCH_MS);
                    }}
                    onPointerLeave={cancelDwell}
                    onPointerDown={(e) => {
                      tapSwitch.current = e.pointerType !== 'mouse' && !on;
                    }}
                    onFocus={() => setFam(c.slug)}
                    onClick={(e) => {
                      if (tapSwitch.current) e.preventDefault();
                      tapSwitch.current = false;
                      setFam(c.slug);
                    }}
                  >
                    <span className="mega-fam-text">
                      <span className="mega-fam-name">{c.shortName}</span>
                      <span className="mega-fam-count">{c.countLabel}</span>
                    </span>
                    <span className="mega-fam-pic" aria-hidden>
                      {c.thumb && (
                        <Image
                          src={c.thumb}
                          alt=""
                          fill
                          sizes="120px"
                          quality={78}
                          className="object-contain"
                        />
                      )}
                    </span>
                  </Link>
                  <ul
                    className={cn('mega-sheet', `mega-sheet--${c.slug}`, `mega-tone--${c.tone}`)}
                    aria-labelledby={`${id}-${c.slug}`}
                    hidden={!on}
                  >
                    {c.items.map((p, i) => (
                      <li key={p.id} style={{ '--i': i } as CSSProperties}>
                        <Link href={p.href} className="mega-tile" data-nav>
                          <span className="mega-tile-pic" aria-hidden>
                            {p.thumb ? (
                              <Image
                                src={p.thumb}
                                alt=""
                                fill
                                sizes="180px"
                                quality={78}
                                className="mega-tile-img"
                              />
                            ) : (
                              <span className="mega-tile-empty">{tc('photoComingSoon')}</span>
                            )}
                          </span>
                          <span className="mega-tile-name">{p.name}</span>
                          {p.code && (
                            <span className="mega-tile-code">
                              <span className="sr-only">{`, ${t('model')} `}</span>
                              <bdi dir="ltr">{p.code}</bdi>
                            </span>
                          )}
                        </Link>
                      </li>
                    ))}
                    <li style={{ '--i': c.items.length } as CSSProperties}>
                      <Link href={`/products/${c.slug}`} className="mega-tile mega-tile--all" data-nav>
                        <span className="sr-only">{t('megaAll', { name: c.name.toLowerCase() })}</span>
                        <span aria-hidden>{t('megaSeeAll')}</span>
                        <span aria-hidden className="mega-arrow">
                          →
                        </span>
                      </Link>
                    </li>
                    <li className="mega-li-finder" style={{ '--i': c.items.length + 1 } as CSSProperties}>
                      <Link href="/size-finder" className="mega-tile mega-tile--finder" data-nav>
                        <PopArt name="aloom/measure" ratio={0.8} sizes="80px" className="mega-finder-art" />
                        <span className="mega-finder-title">{t('megaFinderTitle')}</span>
                      </Link>
                    </li>
                  </ul>
                </Fragment>
              );
            })}
          </div>
          <div className="mega-foot">
            <Link href="/products" className="mega-foot-link">
              <span className="mega-u">{t('allProducts')}</span>
            </Link>
            {extra.map((l) => (
              <Link key={l.href} href={l.href} className="mega-foot-link">
                <span className="mega-u">{l.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
