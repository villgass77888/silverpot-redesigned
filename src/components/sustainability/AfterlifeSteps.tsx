import { PopArt } from '../pop/Art';
import { type PopColor } from '../pop/Shapes';
import { StampFrame } from '../pop/StampFrame';

/** What each stop shows; stamps alternate two calm fields on the blue. */
const STOPS: { art: string; ratio: number; fill: PopColor }[] = [
  { art: 'hero/box-full', ratio: 1.4, fill: 'yellow' },
  { art: 'scrap/2', ratio: 700 / 478, fill: 'white' },
  { art: 'scrap/5', ratio: 700 / 498, fill: 'yellow' },
  { art: 'icon/factory', ratio: 678 / 687, fill: 'white' },
  { art: 'aloom/stack', ratio: 0.7, fill: 'yellow' },
];

/**
 * The afterlife of a container (§7.8), v2: five postage stamps in one straight row, joined by
 * arrows, with a ruled return line under them back to the start. The list is the content.
 */
export function AfterlifeSteps({ steps, note }: { steps: string[]; note: string }) {
  return (
    <div className="su-steps">
      <ol className="su-row" role="list" data-reveal-stagger="up">
        {steps.map((s, i) => {
          const c = STOPS[i];
          return (
            <li key={s} className="su-stop">
              <StampFrame fill={c.fill} wave={34} amp={6} className="su-stop-cut" />
              <span className="su-stop-num" aria-hidden dir="ltr">
                {i + 1}
              </span>
              <span className={c.ratio < 1.1 ? 'su-stop-art su-stop-art-tall' : 'su-stop-art'}>
                <PopArt name={c.art} ratio={c.ratio} sizes="200px" />
              </span>
              <span className="su-stop-label">{s}</span>
            </li>
          );
        })}
      </ol>
      <p className="su-return">
        <span className="su-return-line" aria-hidden />
        <span className="su-return-note">{note}</span>
      </p>
    </div>
  );
}
