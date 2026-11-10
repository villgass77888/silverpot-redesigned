import { useTranslations } from 'next-intl';
import { waHref } from '@/lib/whatsapp';
import { IconWhatsApp } from '../icons';

/** Thin ink ticker over the header: the factory line rolls past, the WhatsApp link stays put. */
export function TopBar() {
  const t = useTranslations('topbar');
  const run = [t('left'), t('tickA'), t('tickB')];
  const set = (key: string) => (
    <span key={key} className="flex shrink-0 items-center">
      {run.map((s) => (
        <span key={s} className="flex items-center whitespace-nowrap">
          <span className="px-5">{s}</span>
          <svg viewBox="0 0 20 20" className="size-3 fill-red" focusable="false">
            <path d="M10 0l2.6 6.6 7 .5-5.4 4.5 1.8 6.9-6-3.8-6 3.8 1.8-6.9L.4 7.1l7-.5z" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className="topbar on-blue relative z-[51] flex h-9 items-stretch overflow-clip bg-ink text-yellow">
      <p className="sr-only">{t('left')}</p>
      <div aria-hidden className="topbar-track min-w-0 flex-1 overflow-clip type-small font-bold">
        <div className="topbar-run flex h-full w-max items-center">{['a', 'b', 'c', 'd'].map(set)}</div>
      </div>
      <a
        href={waHref()}
        target="_blank"
        rel="noopener noreferrer"
        className="topbar-cta"
        data-track="whatsapp_click"
        data-track-location="topbar"
      >
        <IconWhatsApp size={17} />
        {t('right')}
      </a>
    </div>
  );
}
