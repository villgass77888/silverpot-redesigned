import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { JsonLd } from '../seo/JsonLd';
import { breadcrumbSchema } from '../seo/schemas';
import { cn } from '@/lib/cn';

export type Crumb = { name: string; path: string };

/** Visible breadcrumbs + BreadcrumbList JSON-LD (§7.4, §11.4). Last item is the current page. */
export async function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const locale = await getLocale();
  const t = await getTranslations('common');
  const all = [{ name: t('home'), path: '/' }, ...items];
  return (
    <>
      <JsonLd data={breadcrumbSchema(locale, all)} />
      <nav aria-label={t('breadcrumb')} className={cn('pop-crumbs', className)}>
        <ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {all.map((c, i) => {
            const last = i === all.length - 1;
            return (
              <li key={c.path} className="inline-flex items-center gap-2.5">
                {last ? (
                  <span aria-current="page">
                    <bdi>{c.name}</bdi>
                  </span>
                ) : (
                  <>
                    <Link href={c.path} className="inline-flex min-h-8 items-center">
                      {c.name}
                    </Link>
                    <svg viewBox="0 0 40 40" className="size-3.5" aria-hidden focusable="false">
                      <path d="M20 2c2 11 5 14 16 18c-11 3-14 7-16 18c-2-11-6-15-16-18c10-4 14-7 16-18Z" fill="currentColor" />
                    </svg>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
