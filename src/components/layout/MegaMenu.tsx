'use client';

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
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
  /** One true fact for the preview: compartments, lid, roll size or material. */
  fact: { label: string; value: string };
};

export type MegaColumn = {
  slug: CategorySlug;
  name: string;
  shortName: string;
  tone: 'yellow' | 'red' | 'blue';
  /** The family's one-line tagline. */
  line: string;
  heroId: string;
  /** Cutout of the family's hero product. */
  thumb: string | null;
  countLabel: string;
  items: MegaItem[];
};

type Phase = 'closed' | 'open' | 'closing';
/** What the preview shows: a product, the family itself (header hovered), or the family's hero (idle). */
type Preview = { fam: CategorySlug; item: string | null; head: boolean };

const ENTER_MS = 140;
const LEAVE_MS = 250;
const CLOSE_MS = 130;

const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Products mega menu (§6.2, v2 "moody premium"): a ruled label under the bar that unfolds with its
 * keyline drawing in and the columns cascading. Rows wash in their family tint and drive a live
 * preview (cutout on a solid family field, name, model, one true fact); family headers retint it.
 * Hover intent 140ms in / 250ms out; click toggles; ArrowDown on the trigger opens and focuses;
 * arrow keys move within and across columns; Esc closes and returns focus; focus is trapped while
 * open. Reduced motion keeps every function and drops the motion (pop/shell.css).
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
  const tp = useTranslations('product');
  const tc = useTranslations('common');
  const [phase, setPhase] = useState<Phase>('closed');
  const [preview, setPreview] = useState<Preview>({ fam: columns[0].slug, item: null, head: false });
  const id = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const intent = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusFirst = useRef(false);
  const pathname = usePathname();
  const open = phase === 'open';

  const byId = useMemo(() => {
    const m = new Map<string, { item: MegaItem; col: MegaColumn }>();
    for (const col of columns) for (const item of col.items) m.set(item.id, { item, col });
    return m;
  }, [columns]);
  const colBySlug = useMemo(() => new Map(columns.map((c) => [c.slug, c])), [columns]);

  // Preview images mount once seen, then stay stacked so swaps cross-fade without reloading.
  const [seen, setSeen] = useState<string[]>(() => columns.map((c) => c.thumb).filter((s): s is string => !!s));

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
        ].filter(Boolean) as HTMLElement[];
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

  useEffect(() => () => clearIntent(), []);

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

  const point = (next: Preview) => {
    setPreview(next);
    const src = next.item ? byId.get(next.item)?.item.thumb : colBySlug.get(next.fam)?.thumb;
    if (src) setSeen((s) => (s.includes(src) ? s : [...s, src]));
  };

  /** Arrow keys: up/down within a column, left/right across columns (mirrored in RTL), Home/End. */
  const onGridKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    const col = el.closest<HTMLElement>('.mega-col');
    if (!col || !el.matches('[data-nav]')) return;
    const nodes = [...col.querySelectorAll<HTMLElement>('[data-nav]')];
    const i = nodes.indexOf(el);
    let next: HTMLElement | undefined;
    if (e.key === 'ArrowDown') next = nodes[Math.min(i + 1, nodes.length - 1)];
    else if (e.key === 'ArrowUp') next = nodes[Math.max(i - 1, 0)];
    else if (e.key === 'Home') next = nodes[0];
    else if (e.key === 'End') next = nodes[nodes.length - 1];
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const cols = [...(panelRef.current?.querySelectorAll<HTMLElement>('.mega-col') ?? [])];
      const rtl = document.documentElement.dir === 'rtl';
      const dir = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
      const target = cols[cols.indexOf(col) + dir];
      if (target) {
        const tn = [...target.querySelectorAll<HTMLElement>('[data-nav]')];
        next = tn[Math.min(i, tn.length - 1)];
      }
    } else return;
    e.preventDefault();
    next?.focus();
  };

  // What the preview shows right now
  const fam = colBySlug.get(preview.fam) ?? columns[0];
  const shownItem = preview.head ? null : preview.item ? byId.get(preview.item)?.item : byId.get(fam.heroId)?.item;
  const src = preview.head ? fam.thumb : (shownItem?.thumb ?? null);
  const pvKey = preview.head ? `fam-${fam.slug}` : (shownItem?.id ?? fam.slug);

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
            {columns.map((c, ci) => (
              <section
                key={c.slug}
                className={cn('mega-col', `mega-col--${c.slug}`, `mega-tone--${c.tone}`)}
                style={{ '--i': ci } as CSSProperties}
                aria-labelledby={`${id}-${c.slug}`}
              >
                <Link
                  href={`/products/${c.slug}`}
                  className="mega-head"
                  id={`${id}-${c.slug}`}
                  data-nav
                  onPointerEnter={() => point({ fam: c.slug, item: null, head: true })}
                  onFocus={() => point({ fam: c.slug, item: null, head: true })}
                >
                  <span className={cn('mega-swatch', `mega-swatch--${c.tone}`)} aria-hidden />
                  <span className="mega-head-name">
                    <span className="mega-u">{c.shortName}</span>
                  </span>
                  <span className="mega-head-count">{c.countLabel}</span>
                </Link>
                <ul className="mega-list" onPointerLeave={() => point({ fam: c.slug, item: null, head: false })}>
                  {c.items.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={p.href}
                        className="mega-item"
                        data-nav
                        data-on={preview.item === p.id || undefined}
                        onPointerEnter={() => point({ fam: c.slug, item: p.id, head: false })}
                        onFocus={() => point({ fam: c.slug, item: p.id, head: false })}
                      >
                        <span className="mega-thumb" aria-hidden>
                          {p.thumb && (
                            <Image src={p.thumb} alt="" fill sizes="40px" quality={78} className="object-contain" />
                          )}
                        </span>
                        <span className="mega-item-name">
                          <span className="mega-u">{p.name}</span>
                          {p.code && (
                            <span className="mega-item-code">
                              <span className="sr-only">{`, ${t('model')} `}</span>
                              <bdi dir="ltr">{p.code}</bdi>
                            </span>
                          )}
                        </span>
                        <span className="mega-notch" aria-hidden>
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/products/${c.slug}`} className="tix tix-white mega-all" data-nav>
                  <span className="sr-only">{t('megaAll', { name: c.name.toLowerCase() })}</span>
                  <span aria-hidden>{t('megaSeeAll')}</span>
                  <span aria-hidden className="mega-arrow">
                    →
                  </span>
                </Link>
              </section>
            ))}

            <div className="mega-aside" style={{ '--i': columns.length } as CSSProperties}>
              {/* Visual echo of the hovered or focused row; the links themselves carry the names. */}
              <div className={cn('mega-preview', `mega-tone--${fam.tone}`)} aria-hidden>
                <div className="mega-pv-field">
                  {seen.map((s) => (
                    <Image
                      key={s}
                      src={s}
                      alt=""
                      fill
                      sizes="(min-width:1280px) 300px, 240px"
                      quality={78}
                      className={cn('mega-pv-img', s === src && 'is-on')}
                    />
                  ))}
                  {!src && <span className="mega-pv-empty">{tc('photoComingSoon')}</span>}
                  <span className="mega-pv-tag">{fam.shortName}</span>
                </div>
                <div className="mega-pv-body" key={pvKey}>
                  {shownItem ? (
                    <>
                      <p className="mega-pv-name">{shownItem.name}</p>
                      <p className="mega-pv-meta">
                        {shownItem.code && (
                          <span>
                            <small>{tp('model')}</small>
                            <bdi dir="ltr" className="mega-pv-code">
                              {shownItem.code}
                            </bdi>
                          </span>
                        )}
                        <span>
                          <small>{shownItem.fact.label}</small>
                          <bdi>{shownItem.fact.value}</bdi>
                        </span>
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mega-pv-name">{fam.shortName}</p>
                      <p className="mega-pv-meta">
                        <span>
                          <small>{fam.countLabel}</small>
                          <span>{fam.line}</span>
                        </span>
                      </p>
                    </>
                  )}
                </div>
              </div>

              <Link href="/size-finder" className="mega-finder">
                <PopArt name="aloom/measure" ratio={0.8} sizes="64px" className="mega-finder-art" />
                <span className="min-w-0">
                  <span className="mega-kicker">{t('megaFinderKicker')}</span>
                  <span className="mega-finder-title">{t('megaFinderTitle')}</span>
                  <span className="mega-finder-body">
                    {t('megaFinderCta')}
                    <span aria-hidden className="mega-arrow">
                      {' '}
                      →
                    </span>
                  </span>
                </span>
              </Link>
            </div>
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
