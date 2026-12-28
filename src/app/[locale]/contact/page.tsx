import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MapFacade } from '@/components/contact/MapFacade';
import { ContactForm } from '@/components/forms/ContactForm';
import { IconDirections, IconEmail, IconPhone, IconWhatsApp } from '@/components/icons';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageHead, Slip } from '@/components/pages/PageHead';
import { PopArt } from '@/components/pop/Art';
import { EdgeWaves } from '@/components/pop/Edges';
import { Pending, Placeholder, richTags } from '@/components/primitives/Pending';
import { JsonLd } from '@/components/seo/JsonLd';
import { contactPageSchema } from '@/components/seo/schemas';
import { mailHref, mapsDirectionsHref, site, telHref } from '@/data/site';
import { pageMetadata } from '@/lib/seo';
import { waHref } from '@/lib/whatsapp';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.contact' });
  return pageMetadata({ locale, path: '/contact', title: t('title'), description: t('description') });
}

const newTab = { target: '_blank', rel: 'noopener noreferrer' };

/** Contact (§7.10): the four ways in on the first screen, then the form and the map. */
export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');
  const tf = await getTranslations('footer');
  const tn = await getTranslations('nav');
  const ts = await getTranslations('home.bulk.slip');
  const hours = !site.hours && <span className="ip-dir-note">{tf.rich('hoursTemp', richTags())}</span>;
  return (
    <>
      <JsonLd data={contactPageSchema(locale)} />
      <PageHead
        className="on-light bg-pink"
        crumbs={<Breadcrumbs items={[{ name: tn('contact'), path: '/contact' }]} />}
        title={t('h1')}
        mark={t('h1Mark')}
        markClassName="text-blue"
        sub={t('sub')}
        aside={
          <ul className="ip-dir">
            <li>
              <a href={waHref()} {...newTab} data-track="whatsapp_click" data-track-location="contact">
                <span className="ip-dir-icon" aria-hidden>
                  <IconWhatsApp size={24} />
                </span>
                <span>
                  <span className="ip-dir-label">{t('whatsapp')}</span>
                  <span className="ip-dir-value">
                    <Placeholder note="WhatsApp number">
                      <bdi dir="ltr">{site.phones.mobile.display}</bdi>
                    </Placeholder>
                  </span>
                  <span className="ip-dir-note">
                    <Placeholder note={t('whatsappNote')}>{t('whatsappLine')}</Placeholder>
                  </span>
                </span>
              </a>
            </li>
            <li>
              <a href={telHref(site.phones.landline.e164)} data-track="call_click" data-track-location="contact">
                <span className="ip-dir-icon" aria-hidden>
                  <IconPhone size={22} />
                </span>
                <span>
                  <span className="ip-dir-label">{t('call')}</span>
                  <bdi dir="ltr" className="ip-dir-value rtl:text-end">
                    {site.phones.landline.display}
                  </bdi>
                  {hours}
                </span>
              </a>
            </li>
            <li>
              <a href={mailHref()} data-track="email_click" data-track-location="contact">
                <span className="ip-dir-icon" aria-hidden>
                  <IconEmail size={22} />
                </span>
                <span>
                  <span className="ip-dir-label">{t('email')}</span>
                  <bdi dir="ltr" className="ip-dir-value rtl:text-end">
                    {site.email}
                  </bdi>
                </span>
              </a>
            </li>
            <li>
              <a href={mapsDirectionsHref()} {...newTab}>
                <span className="ip-dir-icon" aria-hidden>
                  <IconDirections size={22} />
                </span>
                <span>
                  <span className="ip-dir-label">{t('directions')}</span>
                  <span className="ip-dir-value">{t('location')}</span>
                  {site.address.street ? (
                    <span className="ip-dir-note">{site.address.street}</span>
                  ) : (
                    <Pending note={tf('street')} />
                  )}
                </span>
              </a>
            </li>
          </ul>
        }
      >
        <div className="ip-art ip-megaphone" aria-hidden>
          <PopArt name="misc/megaphone" ratio={1.2} sizes="260px" priority className="rtl:-scale-x-100" />
        </div>
      </PageHead>
      <EdgeWaves top="pink" bottom="white" line="blue" />

      <section className="on-light bg-white text-ink" data-reveal-skip>
        <div className="shell ip-wrap ip-pad grid items-start gap-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <Slip title={<h2 className="ip-slip-title">{t('formH2')}</h2>} from={ts('from')}>
            <ContactForm
              turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || undefined}
              responseTimeHours={site.responseTimeHours}
            />
          </Slip>
          <div>
            <h2 className="ip-h2">{t('mapH2')}</h2>
            <div className="mt-7">
              <MapFacade />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
