import { useId, type CSSProperties } from 'react';
import { PopArt, PopFilm } from '../pop/Art';
import { pc, type PopColor } from '../pop/Shapes';
import { StampFrame } from '../pop/StampFrame';

/** What each stop shows, and where it sits on the 1240 × 960 board (stamp centre, % of the board). */
const STOPS: { art: string; ratio: number; fill: PopColor; num: PopColor; x: number; y: number; tilt: number }[] = [
  { art: 'hero/box-full', ratio: 1.4, fill: 'yellow', num: 'white', x: 50, y: 15.5, tilt: -3 },
  { art: 'scrap/2', ratio: 1.2, fill: 'white', num: 'yellow', x: 84.5, y: 39, tilt: 5 },
  { art: 'scrap/5', ratio: 1.2, fill: 'mint', num: 'yellow', x: 72, y: 82, tilt: -4 },
  { art: 'icon/factory', ratio: 1.2, fill: 'yellow', num: 'white', x: 28, y: 82, tilt: 4 },
  { art: 'aloom/stack', ratio: 0.7, fill: 'white', num: 'yellow', x: 15.5, y: 39, tilt: -5 },
];

/**
 * The afterlife of a container (§7.8): five stamps on one endless hand-drawn ring, with Aloom
 * collecting in the middle of a turning rim of small print. On phones the ring unrolls into a
 * zigzag of stamps. The list is the content; everything else is decoration.
 */
export function AfterlifeLoop({ steps, note }: { steps: string[]; note: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <div className="su-loop">
      {/* The ring: a fat marker line with arrowheads, running behind the stamps */}
      <svg className="su-ring" viewBox="0 0 1240 960" fill="none" aria-hidden focusable="false">
        <path
          d="M620 150C852 138 1050 268 1060 470C1072 690 860 822 620 818C382 822 170 690 180 468C192 268 392 140 620 150Z"
          stroke={pc('yellow')}
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray="34 24"
          className="su-ring-line"
        />
        <g stroke={pc('yellow')} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
          <path d="M792 154l42 26l-38 30" />
          <path d="M1076 562l-26 40l-28-40" />
          <path d="M642 796l-42 22l34 32" />
          <path d="M222 622l-26-42l-30 40" />
          <path d="M408 172l46 6l-28 36" />
        </g>
      </svg>
      <div className="su-hub">
        <svg className="su-hub-ring" viewBox="0 0 400 400" aria-hidden focusable="false">
          <circle cx="200" cy="200" r="198" fill={pc('red')} />
          <circle cx="200" cy="200" r="154" fill={pc('blue')} stroke={pc('yellow')} strokeWidth="4" />
          <path id={id} d="M200 30a170 170 0 1 1 -0.1 0" fill="none" />
          <g className="su-hub-text">
            <text
              fill={pc('yellow')}
              fontSize="25"
              fontWeight="900"
              fontFamily="var(--font-bricolage), sans-serif"
              direction="ltr"
              dy="8"
            >
              <textPath href={`#${id}`} textLength="1050" lengthAdjust="spacing">
                {'ALUMINIUM · AGAIN AND AGAIN · '.repeat(2)}
              </textPath>
            </text>
          </g>
        </svg>
        <PopFilm name="aloom/collect" ratio={1} className="su-hub-film" />
      </div>
      <ol className="su-stops" role="list">
        {steps.map((s, i) => {
          const c = STOPS[i];
          return (
            <li
              key={s}
              className="su-stop"
              data-reveal="stamp"
              style={{ '--x': `${c.x}%`, '--y': `${c.y}%`, rotate: `${c.tilt}deg` } as CSSProperties}
            >
              <StampFrame fill={c.fill} wave={36} amp={7} className="su-stop-cut" />
              <span className="su-stop-num" style={{ color: pc(c.num) }} aria-hidden dir="ltr">
                {i + 1}
              </span>
              <span className={c.ratio < 1 ? 'su-stop-art su-stop-art-tall' : 'su-stop-art'}>
                <PopArt name={c.art} ratio={c.ratio} sizes="240px" />
              </span>
              <span className="su-stop-label">{s}</span>
            </li>
          );
        })}
      </ol>
      <p className="su-loop-note">
        <span>{note}</span>
      </p>
    </div>
  );
}
