import { useTranslations } from 'next-intl';
import type { LegalDoc } from '@/content/legal';
import { REVIEW_MODE } from '@/lib/review-mode';
import { PopArt } from '../pop/Art';
import { Twinkle } from '../pop/Shapes';

/** Legal pages (§7.14) as a cream newspaper: masthead, dateline, columns; review-mode draft banner. */
export function LegalPage({ doc, breadcrumbs }: { doc: LegalDoc; breadcrumbs: React.ReactNode }) {
  const t = useTranslations('review');
  const title = doc.title.replace(/\.$/, '');
  return (
    <>
      <section className="on-light bg-cream pt-8 pb-24 text-ink md:pt-10 lg:pb-32" data-reveal-skip>
        <div className="shell">
          {breadcrumbs}
          {REVIEW_MODE && (
            <p className="review-mark mb-8 inline-block px-3 py-2 font-semibold" role="note">
              {t('legalDraft')}
            </p>
          )}
          <article className="mx-auto max-w-[1180px]">
            <header className="text-center">
              <div className="border-t-[6px] border-ink pt-1">
                <div className="border-t-[3px] border-ink" />
              </div>
              <h1 className="poster-title py-6 lg:py-9">{title}</h1>
              <div className="flex items-center justify-between gap-4 border-y-[3px] border-ink py-2.5 text-[0.9375rem] leading-tight font-bold">
                <span dir="ltr" className="font-retro text-sm font-normal">
                  SILVERPOT
                </span>
                <Twinkle className="size-6" fill="red" />
                <time dateTime={doc.updated} dir="ltr" className="font-retro text-sm font-normal">
                  {doc.updated}
                </time>
              </div>
            </header>
            <div className="mt-9 grid items-center gap-8 border-b-[3px] border-ink pb-9 md:grid-cols-[1fr_auto]">
              <p className="legal-lead">{doc.intro}</p>
              <PopArt name="aloom/stand" ratio={0.7} sizes="190px" className="mx-auto !w-36 lg:!w-44" />
            </div>
            <div className="legal-cols">
              {doc.sections.map((s) => (
                <section key={s.h}>
                  <h2>{s.h}</h2>
                  {s.p.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </section>
              ))}
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
