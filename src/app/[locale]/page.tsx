import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { Manifesto } from '@/components/home/Manifesto';
import { Bento } from '@/components/home/Bento';
import {
  FinderTeaser,
  QuickAnswers,
  RecycleBand,
  WhoWePackFor,
  WhyFactory,
} from '@/components/home/Sections';
import { Families, Featured } from '@/components/home/Shelf';
import { BulkCta } from '@/components/home/BulkCta';
import { EdgeScallop, EdgeWaves, EdgeZigzag } from '@/components/pop/Edges';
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
      {/* One edge per boundary, keyed to the two colours it joins; styles alternate so no two
          neighbouring boundaries match (zigzag, double wave, scallop). */}
      <EdgeZigzag top="yellow" bottom="cream" line="ink" />
      <Manifesto />
      <EdgeWaves top="cream" bottom="sky" line="ink" />
      <Bento />
      <EdgeZigzag top="sky" bottom="white" line="ink" />
      <Families />
      <Featured />
      <FinderTeaser />
      <WhoWePackFor />
      <EdgeScallop top="yellow" bottom="blue" />
      <RecycleBand />
      <EdgeZigzag top="yellow" bottom="pink" line="ink" />
      <WhyFactory />
      <EdgeScallop top="pink" bottom="white" line="ink" />
      <QuickAnswers />
      <EdgeWaves top="white" bottom="orange" line="ink" />
      <BulkCta />
    </>
  );
}
