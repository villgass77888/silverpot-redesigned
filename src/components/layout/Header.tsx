import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { HeaderChrome } from './HeaderChrome';
import { HeaderLogo } from './HeaderLogo';
import { MegaMenu, type MegaColumn } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { NavLink } from './NavLink';
import { QuoteButton } from './QuoteButton';
import { SearchButton } from './SearchButton';
import { LanguageLink } from './LanguageLink';
import { categories, categoryCount } from '@/data/categories';
import { productById, productHref, productsIn } from '@/data/products';
import { tx } from '@/lib/l10n';
import { productDisplayName } from '@/lib/catalog';

const NAV = ['wholesale', 'about', 'sustainability', 'faq', 'contact'] as const;
/** Kept out of the bar so it can breathe; always in the products panel, mobile menu and footer. */
const PANEL_ONLY = new Set<string>(['/sustainability', '/faq']);

/**
 * Main header (docs/POP_DESIGN.md, sketch (2)): a floating white pill with four quiet links at the
 * start, the three-star logo breaking out of the middle, and search, the other language and the
 * quote at the end. The logo and the red quote button are the only loud pieces. Server-rendered shell; interactive parts are client leaves.
 */
export async function Header() {
  const locale = await getLocale();
  const t = await getTranslations('nav');
  const tc = await getTranslations('common');

  const columns: MegaColumn[] = categories.map((c) => {
    const items = productsIn(c.slug);
    return {
      slug: c.slug,
      name: tx(c.name, locale),
      shortName: tx(c.shortName, locale),
      tone: c.tone,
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
      })),
    };
  });

  const navLinks = NAV.map((k) => ({ href: `/${k}`, label: t(k) }));

  return (
    <HeaderChrome>
      <div className="flex min-w-0 items-center justify-start">
        <MobileMenu columns={columns} navLinks={navLinks} />
        <SearchButton className="lg:hidden" />
        <nav aria-label={t('main')} className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-3">
            <li>
              <MegaMenu
                label={t('products')}
                columns={columns}
                extra={navLinks.filter((l) => PANEL_ONLY.has(l.href))}
              />
            </li>
            {navLinks
              .filter((l) => !PANEL_ONLY.has(l.href))
              .map((l) => (
                <li key={l.href}>
                  <NavLink href={l.href}>{l.label}</NavLink>
                </li>
              ))}
          </ul>
        </nav>
      </div>

      <Link href="/" aria-label={t('homeLabel')} className="pop-logo">
        <HeaderLogo />
      </Link>

      <div className="flex min-w-0 items-center justify-end gap-1 xl:gap-3">
        <SearchButton className="hidden lg:inline-flex" />
        <LanguageLink className="hidden lg:inline-flex" />
        <QuoteButton />
      </div>
    </HeaderChrome>
  );
}
