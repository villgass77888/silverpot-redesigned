import { PopArt, PopFilm } from '../pop/Art';
import { Road } from '../about/BikeStage';

const ON_ROAD = ['scrap/1', 'scrap/3', 'scrap/4', 'scrap/6'];

/**
 * Sustainability hero: Aloom marches on the spot with his sack while used foil comes down the
 * road and hops in. CSS only (about.css `.su-walk-*`); at rest with reduced motion.
 */
export function CollectScene({ speech, alt }: { speech: string; alt: string }) {
  return (
    <div className="su-walk">
      <div className="su-walk-stage">
        {ON_ROAD.map((n, i) => (
          <span key={n} className="su-walk-scrap" style={{ animationDelay: `${i * -2}s` }} data-i={i} aria-hidden>
            <PopArt name={n} ratio={1.2} sizes="110px" />
          </span>
        ))}
        <div className="su-walk-aloom">
          <p className="su-walk-speech">
            {/* keeps "Pre-recycled" in one piece */}
            {speech.split(' ').map((w, i) => (
              <span key={i}>
                {i > 0 && ' '}
                <span className="whitespace-nowrap">{w}</span>
              </span>
            ))}
          </p>
          <PopFilm name="aloom/collect" alt={alt} ratio={1000 / 989} className="su-walk-film" />
        </div>
      </div>
      <Road />
    </div>
  );
}
