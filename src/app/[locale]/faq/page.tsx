import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { FaqBrowser } from '@/components/faq/FaqBrowser';
import { IconWhatsApp } from '@/components/icons';
import { PosterTitle, StickerLink } from '@/components/pages/Poster';
import { PopArt } from '@/components/pop/Art';
import { EdgeChecker, EdgeZigzag } from '@/components/pop/Edges';
import { Burst, Ticket } from '@/components/pop/Shapes';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema } from '@/components/seo/schemas';
import { faqGroups, faqs, mainFaqIds } from '@/data/faq';
import { faqEntries, faqSchemaItems } from '@/lib/faq';
import { tx } from '@/lib/l10n';
import { site, telHref } from '@/data/site';
import { waHref } from '@/lib/whatsapp';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.faq' });
  return pageMetadata({ locale, path: '/faq', title: t('title'), description: t('description') });
}

/** FAQ (§7.9). Production renders only general/confirmed answers; JSON-LD covers exactly those. */
export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faqPage');
  const tc = await getTranslations('common');
  const tn = await getTranslations('nav');
  const groups = faqGroups.map((g) => ({
    id: g.id,
    title: tx(g.title, locale),
    items: faqEntries(
      faqs.filter((f) => f.group === g.id && mainFaqIds.includes(f.id)).map((f) => f.id),
      locale,
    ),
  }));
  const schemaItems = faqSchemaItems(mainFaqIds);

  return (
    <>
      <JsonLd data={faqSchema(locale, schemaItems)} />
      <section className="on-light relative overflow-hidden bg-mint text-ink" data-reveal-skip>
        {/* The biggest question on the page */}
        <span
          aria-hidden
          className="pointer-events-none absolute -start-[3%] bottom-[-14%] -rotate-12 font-retro text-[58vw] leading-[0.8] text-white/45 sm:text-[42vw] lg:text-[30rem]"
        >
          {locale === 'ar' ? '؟' : '?'}
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute end-[24%] -top-[4%] hidden rotate-12 font-retro text-[14rem] leading-[0.8] text-white/45 lg:block"
        >
          {locale === 'ar' ? '؟' : '?'}
        </span>
        <div className="relative shell pt-8 md:pt-10">
          <Breadcrumbs items={[{ name: tn('faq'), path: '/faq' }]} />
          <div className="grid items-end gap-x-6 lg:grid-cols-[1fr_minmax(240px,24%)]">
            <PosterTitle
              text={t('h1')}
              mark={t('h1Mark')}
              markClassName="text-blue"
              className="poster-title--xl relative mx-auto mt-12 mb-10 max-w-[10ch] text-center lg:mt-12 lg:mb-20 lg:me-0"
            />
            <div className="mx-auto w-48 sm:w-56 lg:w-full lg:max-w-[340px]" aria-hidden>
              <PopArt name="aloom/think" ratio={0.7} sizes="(min-width:1024px) 24vw, 224px" priority className="-mb-1" />
            </div>
          </div>
        </div>
      </section>
      <EdgeChecker />
      <section className="on-light bg-white pt-14 pb-24 text-ink lg:pt-20 lg:pb-36">
        <div className="shell">
          <FaqBrowser groups={groups.filter((g) => g.items.length)} />
        </div>
      </section>
      <EdgeZigzag top="white" bottom="red" line="ink" />
      <section className="on-red relative overflow-hidden bg-red pt-14 pb-20 text-white lg:pt-20 lg:pb-28">
        <div className="shell flex flex-col items-center text-center">
          <PosterTitle
            as="h2"
            text={t('stuckH2')}
            mark={t('stuckMark')}
            markClassName="text-yellow"
            className="poster-title--md max-w-[12ch]"
          />
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <StickerLink href={waHref()} external track="whatsapp_click" trackLocation="faq">
              <Ticket size="lg" fill="yellow" ink="blue" tilt={-3} stub={<IconWhatsApp size={28} />}>
                {tc('chatWhatsApp')}
              </Ticket>
            </StickerLink>
            <StickerLink href={telHref(site.phones.landline.e164)} track="call_click" trackLocation="faq">
              <Burst fill="blue" ink="white" tilt={4} className="!px-[2.4em] !py-[1.25em] text-xl md:text-2xl">
                {tc('callUs')}
              </Burst>
            </StickerLink>
          </div>
        </div>
      </section>
    </>
  );
}
