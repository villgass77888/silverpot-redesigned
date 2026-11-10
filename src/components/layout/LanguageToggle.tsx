'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/** Two little tickets, EN and عربي (§6.2, sketch (2)). Keeps the current path; slugs are shared across locales. */
export function LanguageToggle({
  className,
  tone = 'light',
}: {
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('nav');
  const item = 'tix min-w-12 px-2 text-[0.95rem] font-extrabold';
  const current = cn(item, tone === 'light' ? 'tix-blue' : 'tix-yellow', 'z-[1]');
  const other = cn(item, 'tix-white tix-press');
  const en = '-rotate-6';
  const ar = '-ms-1 rotate-[5deg] font-[family-name:var(--font-ar)]';
  return (
    <span
      className={cn('inline-flex items-center', className)}
      role="group"
      aria-label={t('language')}
    >
      {locale === 'en' ? (
        <span className={cn(current, en)} aria-current="true">
          EN
        </span>
      ) : (
        <Link
          href={pathname}
          locale="en"
          className={cn(other, en)}
          hrefLang="en"
          lang="en"
          aria-label="Read this page in English"
        >
          EN
        </Link>
      )}
      {locale === 'ar' ? (
        <span className={cn(current, ar)} aria-current="true">
          عربي
        </span>
      ) : (
        <Link
          href={pathname}
          locale="ar"
          className={cn(other, ar)}
          hrefLang="ar"
          lang="ar"
          aria-label="اقرأ هذه الصفحة بالعربية"
        >
          عربي
        </Link>
      )}
    </span>
  );
}
