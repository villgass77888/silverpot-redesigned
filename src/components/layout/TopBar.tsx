import { useTranslations } from 'next-intl';
import { waHref } from '@/lib/whatsapp';
import { IconWhatsApp } from '../icons';

/** Quiet ink strip over the header: the factory line at the start, the WhatsApp link at the end. */
export function TopBar() {
  const t = useTranslations('topbar');
  return (
    <div className="topbar on-blue relative z-[51] bg-ink text-white">
      <div className="topbar-in">
        <p className="max-md:sr-only">{t('left')}</p>
        <a
          href={waHref()}
          target="_blank"
          rel="noopener noreferrer"
          className="topbar-cta"
          data-track="whatsapp_click"
          data-track-location="topbar"
        >
          <IconWhatsApp size={16} className="text-yellow" />
          {t('right')}
        </a>
      </div>
    </div>
  );
}
