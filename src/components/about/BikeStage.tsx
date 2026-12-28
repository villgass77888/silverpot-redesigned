import { PopFilm } from '../pop/Art';

/**
 * About hero stage, in the spirit of "reference design style (1)": the inked cargo bike rides
 * in from the start of the line, pedals on the spot above a moving road, and leaves the poster
 * as you scroll. All CSS (about.css `.ride-*`); with reduced motion the bike is parked.
 */
export function BikeStage({ alt }: { alt: string }) {
  return (
    <div className="ride-stage">
      <div className="ride-scroll">
        <div className="ride-in">
          <PopFilm name="about/bike" alt={alt} ratio={1100 / 568} className="ride-film" />
        </div>
      </div>
    </div>
  );
}

/** One inked, wandering ground line with tufts and pebbles; the strip slides under the wheels. */
export function Road({ className }: { className?: string }) {
  return (
    <div className={className ? `ride-road ${className}` : 'ride-road'} aria-hidden>
      <div className="ride-road-run">
        {Array.from({ length: 6 }, (_, i) => (
          <svg
            key={i}
            viewBox="0 0 600 52"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            focusable="false"
          >
            <path d="M0 14C60 9 110 18 180 13S300 8 372 14S520 18 600 14" strokeWidth="4" />
            <path d="M40 30h46M140 36h22M236 28h70M420 34h40M520 29h26" strokeWidth="3" />
            <path
              d="M96 12l-7-11M101 12l1-12M106 12l8-9M474 14l-8-10M480 14l0-12M486 14l7-8"
              strokeWidth="3.5"
            />
            <path d="M208 45q5-6 11 0M356 44q6-7 13 0M570 42q4-5 9 0" strokeWidth="3" />
          </svg>
        ))}
      </div>
    </div>
  );
}
