'use client';

import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/** The other language as one plain link: عربي on English pages, English on Arabic ones. Same path. */
export function LanguageLink({ className }: { className?: string }) {
  const pathname = usePathname();
  const toArabic = useLocale() === 'en';
  return (
    <Link
      href={pathname}
      locale={toArabic ? 'ar' : 'en'}
      hrefLang={toArabic ? 'ar' : 'en'}
      lang={toArabic ? 'ar' : 'en'}
      aria-label={toArabic ? 'اقرأ هذه الصفحة بالعربية' : 'Read this page in English'}
      className={cn('bar-link', toArabic && 'font-[family-name:var(--font-ar)]', className)}
    >
      <span className="bar-u">{toArabic ? 'عربي' : 'English'}</span>
    </Link>
  );
}
