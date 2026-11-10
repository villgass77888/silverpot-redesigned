import { getTranslations } from 'next-intl/server';
import { OpenSearchButton } from '@/components/layout/OpenSearchButton';
import { PosterTitle } from '@/components/pages/Poster';
import { PopArt } from '@/components/pop/Art';
import { Burst, Kapow, Ticket } from '@/components/pop/Shapes';
import { RoughMark } from '@/components/primitives/RoughMark';

/** 404 (§7.13): yellow poster, Aloom run over flat on a checker floor, one loud Kapow. */
export default async function NotFound() {
  const t = await getTranslations('notFound');
  const tc = await getTranslations('common');
  const tm = await getTranslations('meta.notFound');
  const tk = await getTranslations('crinkle');
  return (
    <>
      <title>{tm('title')}</title>
      <meta name="robots" content="noindex" />
      <section className="on-yellow relative overflow-hidden bg-yellow pt-12 text-center text-ink" data-reveal-skip>
        <div aria-hidden className="sunrays absolute inset-0 [--ray-b:rgb(255_255_255/0.5)] [--ray-x:50%] [--ray-y:86%]" />
        <div className="relative z-[2] shell">
          <PosterTitle
            text={t('h1')}
            mark={t('mark')}
            markClassName="text-red"
            className="mx-auto max-w-[11ch]"
          />
          <p className="mx-auto mt-8 max-w-[40ch] text-lg leading-snug font-semibold md:text-xl">
            {t.rich('body', {
              mark: (chunks) => (
                <RoughMark type="circle" padding={6} delay={300}>
                  {chunks}
                </RoughMark>
              ),
            })}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-5">
            <Ticket href="/" size="lg" fill="red" ink="white" tilt={-3}>
              {t('home')}
            </Ticket>
            <Burst href="/products" fill="blue" ink="yellow" tilt={4} className="!px-[2.2em] !py-[1.25em] text-xl">
              {tc('browseProducts')}
            </Burst>
            <OpenSearchButton>{t('search')}</OpenSearchButton>
          </div>
        </div>
        <div className="relative mt-14">
          <div aria-hidden className="floor-404 checker" />
          <div className="relative mx-auto w-[min(86%,620px)]">
            <PopArt name="aloom/flat" ratio={1.6} alt={tk('label')} sizes="(min-width:768px) 620px, 86vw" priority className="mx-auto" />
            <span aria-hidden className="absolute -end-[4%] -top-[34%] text-[clamp(0.875rem,2.24vw,1.75rem)] lg:-end-[24%] lg:-top-[14%]">
              <Kapow fill="red" ink="white" tilt={9} className="kapow-in">
                <span className="font-retro" dir="ltr">
                  404
                </span>
              </Kapow>
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
