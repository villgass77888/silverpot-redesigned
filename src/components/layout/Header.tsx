import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { HeaderChrome } from './HeaderChrome';
import { HeaderLogo } from './HeaderLogo';
import { MegaMenu, type MegaColumn } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { NavLink } from './NavLink';
import { QuoteButton } from './QuoteButton';
import { SearchButton } from './SearchButton';
import { LanguageToggle } from './LanguageToggle';
import { categories, categoryCount } from '@/data/categories';
import { productById, productHref, productsIn } from '@/data/products';
import { tx } from '@/lib/l10n';
import type { Product } from '@/data/types';
import { productDisplayName } from '@/lib/catalog';

const NAV = ['wholesale', 'about', 'sustainability', 'faq', 'contact'] as const;
/** Only in the bar when there is room; always in the products panel, mobile menu and footer. */
const WIDE_ONLY = new Set<string>(['/sustainability', '/faq']);

/**
 * Main header (docs/POP_DESIGN.md, sketch (2)): a floating ink-outlined pill with the links at the
 * start, the three-star logo breaking out of the middle, and search, language stickers and the
 * quote ticket at the end. Server-rendered shell; interactive parts are client leaves.
 */
export async function Header() {
  const locale = await getLocale();
  const t = await getTranslations('nav');
  const tc = await getTranslations('common');
  const tp = await getTranslations('product');

  /** One true fact per product for the menu preview: compartments, lid, roll size or material. */
  const factOf = (p: Product): { label: string; value: string } => {
    const s = p.specs;
    if (s.compartments.confirmed && s.compartments.value && s.compartments.value > 1)
      return { label: tp('compartments'), value: String(s.compartments.value) };
    if (s.lidIncluded.confirmed && s.lidIncluded.value) return { label: tp('lid'), value: tp('lidIncluded') };
    if (s.rollWidthCm.value) {
      const lengths = (s.rollLengths.value ?? [])
        .map((l) => (l.unit === 'm' ? tp('m', { n: l.value }) : tp('sqft', { n: l.value })))
        .join(' / ');
      const w = tp('cm', { n: s.rollWidthCm.value });
      return { label: t('rollSize'), value: lengths ? `${w} × ${lengths}` : w };
    }
    return { label: tp('material'), value: tp('aluminium') };
  };

  const columns: MegaColumn[] = categories.map((c) => {
    const items = productsIn(c.slug);
    return {
      slug: c.slug,
      name: tx(c.name, locale),
      shortName: tx(c.shortName, locale),
      tone: c.tone,
      line: tx(c.tagline, locale),
      heroId: c.heroProductId,
      thumb: productById.get(c.heroProductId)?.images[0]?.src ?? null,
      countLabel:
        c.slug === 'foil'
          ? tc('productsCount', { count: categoryCount(c.slug) })
          : tc('modelsCount', { count: categoryCount(c.slug) }),
      items: items.map((p) => ({
        id: p.id,
        href: productHref(p),
        name: productDisplayName(p, locale),
        code: p.modelCode,
        thumb: p.images[0]?.src ?? null,
        fact: factOf(p),
      })),
    };
  });

  const navLinks = NAV.map((k) => ({ href: `/${k}`, label: t(k) }));

  return (
    <HeaderChrome>
      <div className="flex min-w-0 items-center justify-start">
        <MobileMenu columns={columns} navLinks={navLinks} />
        <nav aria-label={t('main')} className="hidden lg:block">
          <ul className="flex items-center">
            <li>
              <MegaMenu
                label={t('products')}
                columns={columns}
                extra={navLinks.filter((l) => WIDE_ONLY.has(l.href))}
              />
            </li>
            {navLinks.map((l) => (
              <li key={l.href} className={WIDE_ONLY.has(l.href) ? 'hidden min-[1400px]:block' : undefined}>
                <NavLink href={l.href}>{l.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <Link href="/" aria-label={t('homeLabel')} className="pop-logo">
        <HeaderLogo />
      </Link>

      <div className="flex min-w-0 items-center justify-end gap-1 min-[360px]:gap-1.5 lg:gap-3">
        <SearchButton />
        <span className="hidden lg:block">
          <LanguageToggle />
        </span>
        <QuoteButton />
      </div>
    </HeaderChrome>
  );
}
