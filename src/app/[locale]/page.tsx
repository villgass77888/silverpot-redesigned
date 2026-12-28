import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import {
  FinderTeaser,
  QuickAnswers,
  RecycleBand,
  WhoWePackFor,
  WhyFactory,
} from '@/components/home/Sections';
import { Shelf } from '@/components/home/Shelf';
import { BulkCta } from '@/components/home/BulkCta';
import { EdgeZigzag } from '@/components/pop/Edges';
import { JsonLd } from '@/components/seo/JsonLd';
import { websiteSchema } from '@/components/seo/schemas';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta.home' });
  return pageMetadata({ locale, path: '/', title: t('title'), description: t('description') });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <JsonLd data={websiteSchema()} />
      <Hero />
      {/* Eight sections, one edge: the brandbook's pinking-shear zigzag, plain where the colours already part. */}
      <EdgeZigzag top="yellow" bottom="cream" />
      <Shelf />
      <FinderTeaser />
      <EdgeZigzag top="none" bottom="yellow" className="hm-finder-foot" />
      <WhoWePackFor />
      <EdgeZigzag top="yellow" bottom="blue" />
      <RecycleBand />
      <EdgeZigzag top="blue" bottom="pink" />
      <WhyFactory />
      <EdgeZigzag top="pink" bottom="white" />
      <QuickAnswers />
      <EdgeZigzag top="white" bottom="orange" />
      <BulkCta />
    </>
  );
}
