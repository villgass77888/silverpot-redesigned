import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MascotJumpOut } from '@/components/brand/MascotHandoff';
import { MapFacade } from '@/components/contact/MapFacade';
import { ContactForm } from '@/components/forms/ContactForm';
import { IconDirections, IconPhone, IconWhatsApp } from '@/components/icons';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Opposing, PosterTitle, StickerLink } from '@/components/pages/Poster';
import { PopArt } from '@/components/pop/Art';
import { EdgeDrip, EdgeWaves } from '@/components/pop/Edges';
import { Burst, OvalBadge, Ticket, YearTab } from '@/components/pop/Shapes';
import { Pending, Placeholder, richTags } from '@/components/primitives/Pending';
import { JsonLd } from '@/components/seo/JsonLd';
import { contactPageSchema } from '@/components/seo/schemas';
import { mailHref, mapsDirectionsHref, site, telHref } from '@/data/site';
import { cn } from '@/lib/cn';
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

const big =
  'block text-[clamp(1.375rem,2.3vw,2.125rem)] leading-none font-black tracking-[-0.045em] rtl:tracking-normal';
const label =
  'block text-[clamp(1.22rem,2.24vw,2.1rem)] leading-[0.95] font-black tracking-[-0.05em] rtl:leading-[1.15] rtl:font-normal rtl:tracking-normal';

/** Contact (§7.10): a pink and blue poster, four stickers to pick from, the form, the stamp map. */
export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('contact');
  const tf = await getTranslations('footer');
  const tn = await getTranslations('nav');
  const tw = await getTranslations('wholesale');
  return (
    <>
      <JsonLd data={contactPageSchema(locale)} />
      <section className="on-light relative overflow-hidden bg-pink text-ink" data-reveal-skip>
        <div aria-hidden className="sunrays absolute inset-0 [--ray-b:rgb(255_255_255/0.2)] [--ray-x:50%] [--ray-y:118%]" />
        <div className="relative shell pt-8 pb-12 md:pt-10 lg:pb-32">
          <Breadcrumbs items={[{ name: tn('contact'), path: '/contact' }]} />
          <div
            aria-hidden
            className="pointer-events-none absolute end-4 top-6 w-28 rotate-6 sm:w-36 lg:end-[4%] lg:top-16 lg:w-[17vw] lg:max-w-[270px] rtl:-rotate-6"
          >
            <PopArt name="misc/megaphone" ratio={1.2} sizes="270px" priority className="boil rtl:-scale-x-100" />
          </div>
          <PosterTitle
            text={t('h1')}
            mark={t('h1Mark')}
            markClassName="text-blue"
            className="mx-auto poster-title--xl mt-20 max-w-[9ch] text-center sm:mt-16 lg:mt-10"
          />
          <Opposing
            className="mx-auto mt-10 max-w-[960px]"
            start={t('subA')}
            tab={<YearTab top={tw('since')} year="1997" color="ink" />}
            end={t('subB')}
          />
        </div>
      </section>
      <EdgeWaves top="pink" bottom="blue" line="pink" />

      {/* Pick a sticker */}
      <section className="on-blue relative bg-blue text-white" data-reveal-skip>
        <div className="shell grid items-center gap-x-4 gap-y-12 pt-8 pb-20 lg:grid-cols-[1fr_minmax(260px,0.62fr)_1fr] lg:pt-4 lg:pb-24">
          <div className="pointer-events-none relative z-[6] mx-auto -mt-20 w-56 sm:w-64 lg:order-2 lg:-mt-36 lg:-mx-[12%] lg:w-[124%] lg:self-end" aria-hidden>
            <PopArt name="aloom/phone" ratio={0.7} sizes="(min-width:1024px) 30vw, 256px" priority />
          </div>
          <ul className="flex flex-col items-center gap-10 lg:order-1 lg:items-start lg:gap-20">
            <li className="lg:-me-6">
              <StickerLink href={telHref(site.phones.landline.e164)} track="call_click" trackLocation="contact">
                <Ticket
                  size="lg"
                  fill="yellow"
                  ink="blue"
                  tilt={-4}
                  stub={<IconPhone size={44} className="max-sm:size-8" />}
                >
                  <span className="block py-3 text-start">
                    <span className={label}>{t('call')}</span>
                    <bdi dir="ltr" className={cn(big, 'mt-2')}>
                      {site.phones.landline.display}
                    </bdi>
                    <span className="mt-2 block text-[0.9375rem] leading-tight font-semibold tracking-normal">
                      {t('mobile', { phone: '' })}
                      <bdi dir="ltr">{site.phones.mobile.display}</bdi>
                    </span>
                  </span>
                </Ticket>
              </StickerLink>
            </li>
            <li className="lg:ms-6">
              <StickerLink href={mailHref()} track="email_click" trackLocation="contact">
                <OvalBadge
                  fill="white"
                  ink="blue"
                  tilt={5}
                  className="!w-[min(88vw,26rem)] text-[clamp(0.56rem,2.52vw,0.714rem)] lg:!w-[min(33vw,29rem)] lg:text-[1.1rem]"
                >
                  <span className="block text-center">
                    <span className="block text-[0.82em] leading-none font-black">{t('email')}</span>
                    <span className="mt-[0.25em] block text-[0.82em] leading-none font-extrabold">{site.email}</span>
                  </span>
                </OvalBadge>
              </StickerLink>
            </li>
          </ul>
          <ul className="flex flex-col items-center gap-10 lg:order-3 lg:items-end lg:gap-16">
            <li className="lg:-ms-8">
              <StickerLink href={waHref()} external track="whatsapp_click" trackLocation="contact">
                <Burst fill="red" ink="white" tilt={4} spikes={54} depth={0.11} className="!px-[3.6rem] !py-[2.7rem] whitespace-nowrap sm:!px-24 sm:!py-14">
                  <span className="block text-center">
                    <span className={cn(label, 'inline-flex items-center gap-2')}>
                      <IconWhatsApp size={34} />
                      {t('whatsapp')}
                    </span>
                    <Placeholder note="WhatsApp number">
                      <bdi dir="ltr" className={cn(big, 'mt-1.5')}>
                        {site.phones.mobile.display}
                      </bdi>
                    </Placeholder>
                    <span className="mx-auto mt-2 block max-w-[22ch] text-[0.9375rem] leading-tight font-semibold tracking-normal whitespace-normal">
                      <Placeholder note={t('whatsappNote')}>{t('whatsappLine')}</Placeholder>
                    </span>
                  </span>
                </Burst>
              </StickerLink>
            </li>
            <li className="lg:me-4">
              <StickerLink href={mapsDirectionsHref()} external>
                <Ticket size="lg" fill="pink" ink="ink" tilt={-3} stub={<IconDirections size={40} className="max-sm:size-8" />}>
                  <span className="block max-w-[15rem] py-3 text-start">
                    <span className={label}>{t('visit')}</span>
                    <span className="mt-2 block text-lg leading-tight font-extrabold">{t('location')}</span>
                    {site.address.street ? (
                      <span className="mt-1 block text-[0.9375rem] leading-tight font-semibold">{site.address.street}</span>
                    ) : (
                      <span className="mt-1 block">
                        <Pending note={tf('street')} />
                      </span>
                    )}
                    {!site.hours && (
                      <span className="mt-1 block text-[0.9375rem] leading-tight font-semibold tracking-normal">
                        {tf.rich('hoursTemp', richTags())}
                      </span>
                    )}
                    <span className="mt-2.5 inline-block text-base font-extrabold underline underline-offset-4">
                      {t('directions')}
                    </span>
                  </span>
                </Ticket>
              </StickerLink>
            </li>
          </ul>
        </div>
      </section>
      <EdgeDrip top="blue" bottom="mint" />

      <section className="on-light relative overflow-hidden bg-mint pt-14 pb-24 text-ink lg:pt-20 lg:pb-36">
        <div className="shell grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="pop-card pop-card--double p-7 sm:p-12" style={{ '--slab': 'var(--color-red)' } as CSSProperties}>
              <PosterTitle
                as="h2"
                text={t('formH2')}
                mark={t('formMark')}
                markClassName="text-red"
                className="poster-title--sm mb-9"
              />
              <ContactForm
                turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || undefined}
                responseTimeHours={site.responseTimeHours}
              />
            </div>
          </div>
          <div className="lg:col-span-5">
            <PosterTitle
              as="h2"
              text={t('mapH2')}
              mark={t('mapMark')}
              markClassName="text-blue"
              className="poster-title--sm mb-8 text-center"
            />
            <MapFacade />
            {/* Same hand-off as the home page: hops out scrolling down, lands back scrolling up */}
            <MascotJumpOut className="mx-auto mt-12 w-44 lg:mt-16 lg:w-64">
              <PopArt name="aloom/hardhat" ratio={0.7} sizes="256px" />
            </MascotJumpOut>
          </div>
        </div>
      </section>
    </>
  );
}
