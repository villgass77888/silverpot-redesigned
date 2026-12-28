/**
 * The score: where every actor is at every moment of the hero story (after references/ (1).mp4).
 * t runs 0…T. Positions come from the layout (measured spots), so the CSS decides the composition
 * and this file only decides the timing. One box carries the whole thing: it catches the food, is
 * closed and stamped, and lands on the chef's counter as the picture of the poster.
 *
 *    0– 30  THE OPENING, played by time as the page arrives: red field, the big words, and a burger
 *           that builds itself, a layer every 3.9
 *   30– 34  held; from here the scroll drives
 *   33– 41  the scroll ticket leaves, the step pills come up, the burger sinks to its place
 *   44– 67  pizza, biryani, salad, fries join, 6 apart
 *   70– 79  the real Silverpot tray comes up under them       79– 86  they settle into it
 *   87– 94  the printed lid comes down, holds a moment, closes and is crimped
 *   95–102  the packed box comes closer, light runs over the lid     101–104  SEALED
 *  103–113  the field opens: a yellow flower grows from behind the box until it is the page
 *  105–121  the counter opens, the chef rises behind it, the box glides home and lands at 120
 *  109–124  the headline line by line, then the copy, the tickets and the label's frame
 *  124–134  held
 */
export const T = 134;
/** The part that plays by itself on arrival (story units). The scroll carries the rest. */
export const INTRO = 30;

/** Beats for the header and the page: 1 the scroll has started, 2 the story, 3 the poster. */
export const BEATS = [32, 38, 116];
/** When each step (food) takes the stage, and when it has landed. */
export const STEPS = [5, 44, 50, 56, 62];
export const LANDED = [26, 49, 55, 61, 67];

export type Frame = {
  t: number;
  x?: number;
  y?: number;
  r?: number;
  s?: number;
  sx?: number;
  sy?: number;
  o?: number;
  /** Easing from this frame to the next. */
  e?: string;
};

export type Rect = { x: number; y: number; w: number; h: number };

export type Geo = {
  W: number;
  H: number;
  /** 1 in LTR, -1 in RTL. */
  dir: number;
  /** Stage px: the box's home on the counter, its spot in the story, and the area the food plays in. */
  land: Rect;
  story: Rect;
  zone: Rect;
  /** The chef's flower at home, and the yellow flower that becomes the page (both unscaled). */
  flower: Rect;
  burst: Rect;
  /** Each food's resting box (its slot in the tray at home), stage px. */
  foods: Rect[];
  /** The burger's layers, in burger px (unscaled), bottom to top. */
  layers: Rect[];
};

const FALL = 'cubic-bezier(.45,0,.75,.4)'; // a soft gravity, no snap
const SINK = 'cubic-bezier(.22,.7,.3,1)'; // into place, no overshoot
const SMOOTH = 'cubic-bezier(.65,0,.35,1)'; // ease-in-out
const EXPO = 'cubic-bezier(.16,1,.3,1)'; // expo out
const OUT = 'cubic-bezier(.55,0,.8,.3)'; // leaving
const SETTLE = 'cubic-bezier(.3,1.25,.5,1)'; // the one gentle overshoot (lid, stamp, landing)
const HOLD = 'steps(1)';

export function buildScore({ W, H, dir, land, story, zone, flower, burst, foods, layers }: Geo): Record<string, Frame[]> {
  const A: Record<string, Frame[]> = {};

  /* ── Camera: a long, slow push through the packing, a nudge on the stamp, home for the poster ── */
  const j = Math.max(1.5, W * 0.0014);
  A.cam = [
    { t: 0, x: 0, y: 0, s: 1 },
    { t: 34, s: 1, e: 'linear' },
    { t: 102, s: 1.035, x: 0, y: 0, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 102.6, x: -j, y: j, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 103.3, x: j * 0.5, y: -j * 0.5, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 104, x: 0, y: 0, s: 1.035, e: SMOOTH },
    { t: 118, s: 1 },
    { t: T },
  ];

  /* ── The field: red, with a tone-on-tone flower turning slowly behind the food ── */
  A.red = [{ t: 0, o: 1, e: HOLD }, { t: 113, o: 0 }, { t: T, o: 0 }];
  A.halo = [{ t: 0, r: 0, s: 0.86, o: 1, e: EXPO }, { t: 26, r: 8 * dir, s: 1, e: 'linear' }, { t: 113, r: 38 * dir, s: 1.06, o: 1, e: HOLD }, { t: 113.1, o: 0 }, { t: T, o: 0 }];

  /* ── Tray poses, anchored at the box's bottom centre ── */
  const k = story.w / land.w;
  const ox = land.x + land.w / 2;
  const oy = land.y + land.h;
  const pose = (cx: number, by: number) => ({ x: cx - ox, y: by - oy });
  const S = pose(story.x + story.w / 2, story.y + story.h);
  const kc = k * (W < 900 ? 1.03 : 1.1); // packed and closed: a touch closer to the camera
  const cx = zone.x + zone.w / 2;
  const cy = zone.y + zone.h * 0.52;
  const C = pose(cx + (W < 900 ? 0 : dir * zone.w * 0.035), cy + (land.h * kc) / 2);
  /* Tray px → stage px with the tray at its story spot */
  const toStage = (px: number, py: number) => ({ x: story.x + story.w / 2 + k * (px - land.w / 2), y: story.y + story.h + k * (py - land.h) });

  /* ── The page opens from behind the box: yellow first, then the chef's flower finds its place ── */
  const bx = cx - (burst.x + burst.w / 2);
  const by = cy - (burst.y + burst.h / 2);
  A.burst = [
    { t: 0, x: bx, y: by, s: 0.001, r: 0, o: 0, e: HOLD },
    { t: 103, x: bx, y: by, s: 0.02, r: -30 * dir, o: 1, e: 'cubic-bezier(.6,0,.4,1)' },
    { t: 113, x: bx, y: by, s: 2.05, r: 20 * dir, o: 1, e: HOLD },
    { t: 113.5, o: 0 },
    { t: T, o: 0 },
  ];
  const fx = cx - (flower.x + flower.w / 2);
  const fy = cy - (flower.y + flower.h / 2);
  A.flower = [
    { t: 0, x: fx, y: fy, s: 0.001, r: -70 * dir, o: 0, e: HOLD },
    { t: 105, x: fx, y: fy, s: 0.02, r: -70 * dir, o: 1, e: 'cubic-bezier(.4,0,.2,1)' },
    { t: 119, x: 0, y: 0, s: 1, r: 0 },
    { t: T },
  ];
  A.counter = [{ t: 0, sx: 0, o: 0, e: HOLD }, { t: 104.6, sx: 0, o: 1, e: EXPO }, { t: 109.6, sx: 1 }, { t: T }];
  A.scene = [{ t: 0, y: H * 0.95 }, { t: 107.6, y: H * 0.95, e: 'cubic-bezier(.2,.8,.25,1)' }, { t: 120, y: 0 }, { t: T }];

  /* ── The words of the story make room for the headline ── */
  A.title = [{ t: 0, y: 0, o: 1 }, { t: 103, y: 0, o: 1, e: OUT }, { t: 109, y: -H * 1.02, o: 1, e: HOLD }, { t: 109.2, o: 0 }, { t: T, o: 0 }];
  A.cue = [{ t: 0, y: 0, o: 1 }, { t: 32.5, y: 0, o: 1, e: SMOOTH }, { t: 37, y: 18, o: 0 }, { t: T, o: 0 }];
  A.chrome = [{ t: 0, y: -H * 0.3 }, { t: 115, y: -H * 0.3, e: EXPO }, { t: 124, y: 0 }, { t: T }];
  A.side = [{ t: 0, o: 0 }, { t: 116, o: 0, e: SMOOTH }, { t: 124, o: 1 }, { t: T }];
  A.strip = [{ t: 0, y: H * 0.3 }, { t: 113, y: H * 0.3, e: EXPO }, { t: 121, y: 0 }, { t: T }];

  /* ── The box ── */
  const from = { x: S.x + dir * W * 0.1, y: S.y + H * 1.05 };
  A.tray = [
    { t: 0, ...from, s: k * 1.06, r: 11 * dir, o: 0, e: HOLD },
    { t: 70, ...from, s: k * 1.06, r: 11 * dir, o: 1, e: EXPO },
    { t: 79, ...S, s: k, r: 0 },
    { t: 93.2, ...S, s: k, e: SINK },
    { t: 93.8, y: S.y + land.h * k * 0.012, sx: k * 1.012, sy: k * 0.965, e: SMOOTH },
    { t: 95.4, ...S, s: k, r: 0, e: SMOOTH },
    { t: 101, ...C, s: kc, r: 0 },
    { t: 101.6, ...C, sx: kc, sy: kc, e: SINK },
    { t: 102.4, sx: kc * 1.008, sy: kc * 0.98, e: SMOOTH },
    { t: 104, ...C, s: kc, r: 0 },
    { t: 106, ...C, s: kc, r: 0, e: 'cubic-bezier(.5,0,.6,.6)' },
    { t: 113, x: C.x * 0.42, y: C.y * 0.5 - H * 0.07, s: 1 + (kc - 1) * 0.42, r: -5 * dir, e: 'cubic-bezier(.4,.4,.7,1)' },
    { t: 119.6, x: 0, y: 0, s: 1, r: 0, e: SINK },
    { t: 120.4, sx: 1.015, sy: 0.96, e: SETTLE },
    { t: 122.4, x: 0, y: 0, s: 1, r: 0 },
    { t: T },
  ];
  /* Its own soft shadow while it stands on nothing */
  A.shadow = [{ t: 0, o: 0 }, { t: 74, o: 0, e: SMOOTH }, { t: 80, o: 1 }, { t: 105, o: 1, e: SMOOTH }, { t: 109, o: 0 }, { t: T }];

  /* ── Foods: they float as a bigger cluster over the tray's mouth until it arrives ── */
  const m = 1.16;
  const fk = k * m;
  const mid = toStage(land.w / 2, land.h * 0.3);
  const q = { x: mid.x, y: mid.y - land.h * k * 0.3 };
  const at = (f: Rect, p: { x: number; y: number }) => ({ x: p.x - (f.x + f.w / 2), y: p.y - (f.y + f.h / 2) });
  const slot = (f: Rect) => toStage(f.x - land.x + f.w / 2, f.y - land.y + f.h / 2);
  const inCluster = (f: Rect) => {
    const p = slot(f);
    return { x: q.x + (p.x - mid.x) * m, y: q.y + (p.y - mid.y) * m };
  };
  const settle = (f: Rect, i: number): Frame[] => {
    const s0 = 79 + i * 0.9;
    const sl = at(f, slot(f));
    const cl = at(f, inCluster(f));
    return [
      { t: s0, ...cl, s: fk, r: 0, e: SMOOTH },
      { t: s0 + 2.8, ...sl, s: k },
      { t: 92.4, ...sl, s: k, e: 'cubic-bezier(.5,0,.9,.6)' },
      { t: 93.3, y: sl.y + land.h * k * 0.05, sx: k * 1.02, sy: k * 0.72, o: 1, e: HOLD },
      { t: 93.35, o: 0 },
      { t: T, o: 0 },
    ];
  };

  foods.forEach((f, i) => {
    const cl = at(f, inCluster(f));
    const w = i % 2 ? 1 : -1;
    if (i === 0) {
      /* The burger is the opening picture: big, in the middle of its field, then it takes its place */
      const bw = Math.min(zone.w * 0.62, zone.h * 0.62);
      const bs = bw / f.w;
      const big = at(f, { x: cx, y: zone.y + zone.h * 0.5 });
      A.food0 = [
        { t: 0, ...big, s: bs, r: 0 },
        { t: 33, ...big, s: bs, e: SMOOTH },
        { t: 42, ...cl, s: fk },
        ...settle(f, i),
      ];
      const high = -(zone.y + bw * 1.6) / bs;
      layers.forEach((l, n) => {
        const lt = 6 + n * 3.9;
        A[`layer${n}`] = [
          { t: 0, y: high - l.y, r: (n % 2 ? 1 : -1) * 7, o: 0, e: HOLD },
          { t: Math.max(0.1, lt - 3.4), y: high - l.y, r: (n % 2 ? 1 : -1) * 7, o: 1, e: FALL },
          { t: lt, y: 0, r: 0, sx: 1.05, sy: 0.9, e: SETTLE },
          { t: lt + 1.8, s: 1 },
          { t: T },
        ];
      });
      return;
    }
    const a = STEPS[i];
    const above = { x: cl.x, y: -(f.y + f.h / 2) - f.h * fk - 40 };
    A[`food${i}`] = [
      { t: 0, ...above, s: fk, r: 10 * w, o: 0, e: HOLD },
      { t: a, ...above, s: fk, r: 10 * w, o: 1, e: 'cubic-bezier(.4,0,.6,.75)' },
      { t: a + 4, ...cl, sx: fk * 1.03, sy: fk * 0.94, r: 0, e: SETTLE },
      { t: a + 5.6, ...cl, sx: fk, sy: fk },
      ...settle(f, i),
    ];
  });

  /* ── The lid: down from above, a held moment over the food, closed; the crimped box takes over ── */
  const lfrom = -(story.y + story.h) / k - 40;
  A.lid = [
    { t: 0, y: lfrom, r: -8 * dir, o: 0, e: HOLD },
    { t: 86, y: lfrom, r: -8 * dir, o: 1, e: EXPO },
    { t: 90.4, y: -land.h * 0.92, r: 2 * dir, e: 'linear' },
    { t: 91.8, y: -land.h * 0.96, r: 1 * dir, e: 'cubic-bezier(.5,0,.85,.5)' },
    { t: 93.3, y: 0, r: 0, o: 1, e: HOLD },
    { t: 93.4, o: 0 },
    { t: T, o: 0 },
  ];
  A.shell = [{ t: 0, o: 1, e: HOLD }, { t: 93.4, o: 0 }, { t: T, o: 0 }];
  A.sealed = [{ t: 0, o: 0, e: HOLD }, { t: 93.3, o: 1 }, { t: T, o: 1 }];
  A.glint = [{ t: 0, x: -land.w * 0.9, o: 0, e: HOLD }, { t: 95, x: -land.w * 0.9, o: 1, e: SMOOTH }, { t: 101, x: land.w * 1.05, o: 1, e: HOLD }, { t: 101.2, o: 0 }, { t: T, o: 0 }];

  /* ── SEALED: a rubber stamp pressed down, one gentle settle ── */
  A.stamp = [{ t: 0, s: 1.9, o: 0, e: HOLD }, { t: 100.6, s: 1.9, o: 1, e: 'cubic-bezier(.5,0,.75,0)' }, { t: 102, s: 0.95, e: SETTLE }, { t: 103.8, s: 1 }, { t: T }];

  return A;
}
