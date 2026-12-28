/**
 * The hero's wipe panels and their tone-on-tone skies (planets, stars, halftone discs).
 * Flat shapes only: a lit tone and a shaded tone of the panel colour, like the motion reference.
 */

function Moon({ h, className }: { h: string; className: string }) {
  return (
    <span data-h={h} className={`hs-d ${className}`}>
      <svg viewBox="0 0 200 200" focusable="false">
        <circle cx="100" cy="100" r="98" fill="var(--lit)" />
        <path d="M100 2a98 98 0 0 1 0 196c46-22 72-56 72-98S146 24 100 2Z" fill="var(--shade)" />
        <g fill="var(--shade)">
          <path d="M44 54c10-14 34-12 38 2s-8 26-24 24-22-14-14-26Z" />
          <path d="M96 96c8-8 24-4 24 8s-14 18-24 12-8-12 0-20Z" />
          <path d="M34 116c8-6 20 0 18 12s-14 14-22 6-4-12 4-18Z" />
          <path d="M78 148c12-8 30 0 28 14s-20 18-32 8-8-14 4-22Z" />
          <path d="M108 40c6-6 16-2 16 6s-10 12-16 8-6-8 0-14Z" />
        </g>
      </svg>
    </span>
  );
}

function Saturn({ h, className }: { h: string; className: string }) {
  return (
    <span data-h={h} className={`hs-d ${className}`}>
      <svg viewBox="0 0 280 180" focusable="false">
        <g transform="rotate(-16 140 90)">
          <path d="M8 90a132 34 0 0 1 264 0a132 34 0 0 1-264 0Zm24 0a108 20 0 0 0 216 0a108 20 0 0 0-216 0Z" fill="var(--lit)" fillRule="evenodd" />
          <circle cx="140" cy="90" r="66" fill="var(--lit)" />
          <path d="M140 24a66 66 0 0 1 0 132c30-16 46-40 46-66s-16-50-46-66Z" fill="var(--shade)" />
          <path d="M8 90a132 34 0 0 0 264 0h-24a108 20 0 0 1-216 0Z" fill="var(--shade)" />
        </g>
      </svg>
    </span>
  );
}

function Star({ h, className }: { h: string; className: string }) {
  return (
    <span data-h={h} className={`hs-d ${className}`}>
      <svg viewBox="0 0 100 100" focusable="false">
        <path
          d="M50 6c5 0 10 24 14 28s28 4 30 9-18 18-20 23 6 27 2 30-22-10-27-10-23 14-27 11 4-25 2-31S4 49 6 44s25-5 30-9S45 6 50 6Z"
          fill="var(--lit)"
        />
      </svg>
    </span>
  );
}

function Dots({ h, className }: { h: string; className: string }) {
  return <span data-h={h} className={`hs-d hs-dots ${className}`} />;
}

export function RedSky() {
  return (
    <div data-h="red" className="hs-panel hs-red hs-live">
      <Moon h="r1" className="hs-r1" />
      <Saturn h="r2" className="hs-r2" />
      <Star h="r3" className="hs-r3" />
      <Dots h="r4" className="hs-r4" />
      <Moon h="r5" className="hs-r5" />
      <Star h="r6" className="hs-r6" />
    </div>
  );
}

export function BlueSky() {
  return (
    <div data-h="blue" className="hs-panel hs-blue hs-live">
      <div className="hs-blue-rays sunrays" />
      <Dots h="b1" className="hs-b1" />
      <Saturn h="b2" className="hs-b2" />
      <Star h="b3" className="hs-b3" />
      <Star h="b4" className="hs-b4" />
      <Moon h="b5" className="hs-b5" />
      <svg className="hs-drip" focusable="false">
        <defs>
          <pattern id="hs-drip" width="260" height="110" patternUnits="userSpaceOnUse">
            <path
              d="M-4 -4V20C10 20 16 30 18 54C20 84 44 84 46 52C47 32 58 26 72 28C88 30 82 104 102 104C122 104 116 34 132 28C146 24 152 34 154 58C156 82 182 80 182 52C182 30 192 22 208 22C228 22 222 70 238 70C252 70 250 20 264 20V-4Z"
              fill="var(--color-blue)"
              stroke="var(--color-ink)"
              strokeWidth="4"
            />
          </pattern>
        </defs>
        <rect width="100%" height="110" fill="url(#hs-drip)" />
      </svg>
    </div>
  );
}

/** Two pinking-shear jaws that bite shut; the final yellow snaps on top the moment they meet. */
export function Curtains() {
  return (
    <>
      <div data-h="jawA" className="hs-jaw hs-jaw-a hs-live">
        <Teeth id="hs-ta" />
      </div>
      <div data-h="jawB" className="hs-jaw hs-jaw-b hs-live">
        <Teeth id="hs-tb" flip />
      </div>
      <div data-h="dawn" className="hs-dawn sunrays hs-live" />
    </>
  );
}

function Teeth({ id, flip }: { id: string; flip?: boolean }) {
  const d = 'M0 -30L40 0L0 30L40 60L0 90';
  return (
    <svg className="hs-teeth" focusable="false">
      <defs>
        <pattern id={id} width="44" height="60" patternUnits="userSpaceOnUse">
          <g transform={flip ? 'translate(44 0) scale(-1 1)' : undefined}>
            <path d={`${d}L-6 90V-30Z`} fill="var(--color-yellow)" />
            <path d={d} fill="none" stroke="var(--color-ink)" strokeWidth="4" strokeLinejoin="round" />
          </g>
        </pattern>
      </defs>
      <rect width="44" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
