import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { FaqBrowser } from '@/components/faq/FaqBrowser';
import { IconPhone } from '@/components/icons';
import { EdgeZigzag } from '@/components/pop/Edges';
import { Button } from '@/components/primitives/Button';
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
      <FaqBrowser
        groups={groups.filter((g) => g.items.length)}
        crumbs={<Breadcrumbs items={[{ name: tn('faq'), path: '/faq' }]} />}
      />
      <EdgeZigzag top="white" bottom="red" line="ink" />
      <section className="on-red bg-red text-white" data-reveal-skip>
        <div className="shell ip-wrap ip-pad ip-band">
          <h2 className="ip-h2">{t('stuckH2')}</h2>
          <div className="ip-actions">
            <Button href={waHref()} variant="whatsapp" size="lg" track="whatsapp_click" trackLocation="faq">
              {tc('chatWhatsApp')}
            </Button>
            <Button
              href={telHref(site.phones.landline.e164)}
              variant="secondary"
              size="lg"
              icon={<IconPhone size={20} />}
              track="call_click"
              trackLocation="faq"
            >
              {tc('callUs')}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
