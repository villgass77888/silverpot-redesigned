'use client';

import { useId, useState, type ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { IconPhone, IconWhatsApp } from '../icons';
import { Marker, Ticket } from '../pop/Shapes';
import { site, telHref } from '@/data/site';
import { waHref } from '@/lib/whatsapp';
import { QuoteTicket } from './QuoteTicket';

const QTYS = [1000, 5000, 10000, 50000] as const;
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

const fmt = (n: number) => n.toLocaleString('en-US');

/**
 * The bulk order slip: pick a quantity and a day; the headline and the WhatsApp message follow.
 * Both rows are native radios, so arrow keys and screen readers work as usual. Without JS the
 * default (10,000 by Thursday) stands and every link still works.
 */
export function OrderSlip({ film }: { film: ReactNode }) {
  const t = useTranslations('home.bulk');
  const tc = useTranslations('common');
  const locale = useLocale();
  const id = useId();
  const [qty, setQty] = useState<number>(10000);
  const [day, setDay] = useState<(typeof DAYS)[number]>('thu');
  const dayName = t(`days.${day}`);

  return (
    <div className="hm-slip-grid">
      <div className="hm-slip-copy">
        <h2 className="hm-bulk-h2">
          {t.rich('h2', {
            qty: fmt(qty),
            day: dayName,
            n: (c) => <span className="hm-bulk-n">{c}</span>,
            br: () => <br />,
            m: (c) => <Marker className="text-blue">{c}</Marker>,
          })}
        </h2>
        <p className="hm-bulk-body">{t('body')}</p>
        <div className="hm-bulk-film" data-reveal-skip>
          {film}
        </div>
      </div>

      <div className="hm-slip">
        <div className="hm-slip-paper">
          <div className="hm-slip-head">
            <p className="hm-slip-title">{t('slip.title')}</p>
            <p className="hm-slip-from">{t('slip.from')}</p>
          </div>

          <fieldset className="hm-slip-row">
            <legend>{t('slip.qty')}</legend>
            <div className="hm-slip-qtys">
              {QTYS.map((q) => (
                <label key={q} className="hm-slip-opt hm-slip-qty">
                  <input type="radio" name={`${id}-q`} checked={qty === q} onChange={() => setQty(q)} />
                  <span>
                    <bdi dir="ltr">{fmt(q)}</bdi>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="hm-slip-row">
            <legend>{t('slip.day')}</legend>
            <div className="hm-slip-days">
              {DAYS.map((d) => (
                <label key={d} className="hm-slip-opt hm-slip-day">
                  <input
                    type="radio"
                    name={`${id}-d`}
                    checked={day === d}
                    onChange={() => setDay(d)}
                    aria-label={t(`days.${d}`)}
                  />
                  <span aria-hidden>{locale === 'ar' ? t(`days.${d}`) : t(`days.${d}`).slice(0, 3)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="hm-slip-send">
            <a
              href={waHref(t('slip.message', { qty: fmt(qty), day: dayName }))}
              target="_blank"
              rel="noopener noreferrer"
              className="hm-ticket-link pop-shape-link"
              data-track="whatsapp_click"
              data-track-location="cta"
            >
              <Ticket fill="yellow" ink="ink" stroke="ink" size="lg" stub={<IconWhatsApp size={26} />}>
                {t('slip.send')}
              </Ticket>
            </a>
            <QuoteTicket>{tc('getQuote')}</QuoteTicket>
          </div>
          <a
            href={telHref(site.phones.landline.e164)}
            className="hm-slip-call"
            data-track="call_click"
            data-track-location="cta"
          >
            <IconPhone size={18} />
            <span>
              {tc('call', { phone: '' })} <bdi dir="ltr">{site.phones.landline.display}</bdi>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
