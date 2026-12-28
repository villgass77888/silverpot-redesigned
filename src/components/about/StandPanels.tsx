import type { CSSProperties, ReactNode } from 'react';
import { PopArt } from '../pop/Art';
import { pc, type PopColor } from '../pop/Shapes';

export type StandItem = { k: string; art: string; ratio: number; no: string; title: string; body: ReactNode };

/** Field colour of each label, and the ink that reads on it. */
const FIELDS: PopColor[] = ['yellow', 'red', 'blue', 'orange'];

/**
 * "What we stand for": four product labels in a row (references/v2 lip-balm labels).
 * A flat colour field with the ink icon, then the small print: number, title, rule, body.
 */
export function StandPanels({ items }: { items: StandItem[] }) {
  return (
    <ul className="ab-stand" data-reveal-stagger="up">
      {items.map((item, i) => (
        <li key={item.k} className="ab-lab" style={{ '--field': pc(FIELDS[i % FIELDS.length]) } as CSSProperties}>
          <div className="ab-lab-field" aria-hidden>
            <PopArt
              name={item.art}
              ratio={item.ratio}
              sizes="(min-width:1024px) 200px, 40vw"
              className={item.ratio > 1.2 ? 'ab-lab-art ab-lab-art-wide' : 'ab-lab-art'}
            />
          </div>
          <div className="ab-lab-body">
            <p className="ab-lab-no">{item.no}</p>
            <h3 className="ab-lab-title">{item.title}</h3>
            <p className="ab-lab-text">{item.body}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
