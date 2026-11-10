import { useTranslations } from 'next-intl';
import { IconPhone, IconWhatsApp } from '../icons';
import { PopFilm } from '../pop/Art';
import { Kapow, Ticket } from '../pop/Shapes';
import { site, telHref } from '@/data/site';
import { waHref } from '@/lib/whatsapp';
import { QuoteTicket } from './QuoteTicket';
import { markerTags, popTags } from './bits';

/** H13 Bulk CTA: one big question, three tickets and someone in a hurry. */
export function BulkCta() {
  const t = useTranslations('home.bulk');
  const tc = useTranslations('common');
  return (
    <section className="hm-bulk on-light relative overflow-clip bg-orange text-ink">
      <div className="relative shell hm-narrow hm-bulk-in">
        <p className="hm-corner hm-bulk-corner" data-reveal-skip>
          {t.rich('corner', popTags)}
        </p>
        <h2 className="hm-bulk-h2">
          {t.rich('h2', {
            ...markerTags('text-blue'),
            n: (c) => (
              <Kapow fill="yellow" ink="ink" tilt={-3} points={18} className="hm-bulk-n">
                <span className="font-retro">{c}</span>
              </Kapow>
            ),
          })}
        </h2>

        <div className="hm-bulk-grid">
          <div className="hm-bulk-copy">
            <p className="hm-bulk-body">{t('body')}</p>
            <div className="hm-bulk-actions">
              <QuoteTicket>{tc('getQuote')}</QuoteTicket>
              <a
                href={waHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="hm-ticket-link pop-shape-link"
                data-track="whatsapp_click"
                data-track-location="cta"
              >
                <Ticket fill="yellow" ink="blue" stroke="ink" size="md" tilt={0} stub={<IconWhatsApp size={24} />}>
                  {tc('chatWhatsApp')}
                </Ticket>
              </a>
              <a
                href={telHref(site.phones.landline.e164)}
                className="hm-ticket-link pop-shape-link"
                data-track="call_click"
                data-track-location="cta"
              >
                <Ticket fill="white" ink="ink" stroke="ink" size="md" tilt={0} stub={<IconPhone size={24} />}>
                  <span>
                    {tc('call', { phone: '' })} <bdi dir="ltr" className="whitespace-nowrap">{site.phones.landline.display}</bdi>
                  </span>
                </Ticket>
              </a>
            </div>
          </div>
          <div className="hm-bulk-film" data-reveal-skip>
            <PopFilm name="bulk/stride" ratio={16 / 9} />
          </div>
        </div>
      </div>
    </section>
  );
}
