import { useTranslations } from 'next-intl';
import { PopFilm } from '../pop/Art';
import { OvalBadge } from '../pop/Shapes';
import { SideCaption, markerTags, popTags } from './bits';

/** H3 Manifesto: the front page of a newspaper nobody asked for. */
export function Manifesto() {
  const t = useTranslations('home.manifesto');
  return (
    <section className="hm-manifesto on-light relative overflow-clip bg-cream text-ink">
      <SideCaption className="hm-side-abs hidden xl:block">{t.rich('side', popTags)}</SideCaption>
      <div className="shell hm-narrow hm-pad">
        <div className="hm-masthead" data-reveal-skip>
          <span>{t('edition')}</span>
          <strong className="type-retro">{t('masthead')}</strong>
          <span>{t('since')}</span>
        </div>

        <h2 className="hm-manifesto-h2 type-display">{t.rich('h2', markerTags('text-red'))}</h2>

        <div className="hm-columns">
          <p className="hm-dropcap text-poster type-body-l">
            {t.rich('p1', { ...popTags, b: (chunks) => <strong className="font-extrabold text-red">{chunks}</strong> })}
          </p>

          <figure className="hm-photo">
            <div className="hm-photo-frame">
              <PopFilm name="aloom/wave" ratio={1} className="hm-photo-art" />
            </div>
            <OvalBadge fill="red" ink="white" stroke="ink" tilt={-5} className="hm-photo-badge">
              {t('badge')}
            </OvalBadge>
            <figcaption className="mt-4 text-center text-sm leading-tight font-medium">
              {t.rich('caption', popTags)}
            </figcaption>
          </figure>

          <p className="hm-pull">{t.rich('p2', popTags)}</p>
        </div>
      </div>
    </section>
  );
}
