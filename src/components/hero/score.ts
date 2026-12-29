/**
 * The score: where every actor is at every moment of the hero story (after references/ (1).mp4).
 * t runs 0…T. Positions come from the layout (measured spots), so the CSS decides the composition
 * and this file only decides the timing. One box carries the whole thing: it catches the food, is
 * closed and stamped, and lands on the chef's counter as the picture of the poster.
 *
 *    0–  8  THE OPENING, played by time as the page arrives: the burger's parts and the foods drift
 *           in and hang there, apart. Nothing is stacked yet; from here the scroll drives everything
 *    9– 42  the burger stacks, a part every 5.5; in the same stretch the other foods fly a lap round it
 *   41– 50  the real Silverpot tray comes up under them
 *   48– 56  all five foods go down into it at once, one landing
 *   58– 66  the printed lid comes down, holds a moment, closes and is crimped
 *   67– 74  the packed box comes closer, light runs over the lid      73– 76  SEALED
 *   75– 85  the field opens: a yellow flower grows from behind the box until it is the page
 *   77– 93  the counter opens, the chef rises behind it, the box glides home and lands at 92
 *   81– 96  the headline line by line, then the copy, the tickets and the label's frame
 *   96–106  held
 */
export const T = 106;
/** The part that plays by itself on arrival (story units). The scroll carries the rest. */
export const INTRO = 8;

/** Beats for the header and the page: 1 the scroll has started, 2 the story, 3 the poster. */
export const BEATS = [9.5, 13, 88];
/** The burger's first and last landing, and the lap of the other foods: the same stretch of scroll. */
const STACK = [9, 42];
const LAP = [INTRO, 48];

export type Frame = {
  t: number;
  x?: number;
  y?: number;
  r?: number;
  s?: number;
  sx?: number;
  sy?: number;
  o?: number;
  /** Stacking order; back to the stylesheet's own when left out. */
  z?: number;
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
    { t: 10, s: 1, e: 'linear' },
    { t: 74, s: 1.035, x: 0, y: 0, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 74.6, x: -j, y: j, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 75.3, x: j * 0.5, y: -j * 0.5, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 76, x: 0, y: 0, s: 1.035, e: SMOOTH },
    { t: 90, s: 1 },
    { t: T },
  ];

  /* ── The field: red, with a tone-on-tone flower turning slowly behind the food ── */
  A.red = [{ t: 0, o: 1, e: HOLD }, { t: 85, o: 0 }, { t: T, o: 0 }];
  A.halo = [{ t: 0, r: 0, s: 0.86, o: 1, e: EXPO }, { t: 8, r: 6 * dir, s: 1, e: 'linear' }, { t: 85, r: 38 * dir, s: 1.06, o: 1, e: HOLD }, { t: 85.1, o: 0 }, { t: T, o: 0 }];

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
    { t: 75, x: bx, y: by, s: 0.02, r: -30 * dir, o: 1, e: 'cubic-bezier(.6,0,.4,1)' },
    { t: 85, x: bx, y: by, s: 2.05, r: 20 * dir, o: 1, e: HOLD },
    { t: 85.5, o: 0 },
    { t: T, o: 0 },
  ];
  const fx = cx - (flower.x + flower.w / 2);
  const fy = cy - (flower.y + flower.h / 2);
  A.flower = [
    { t: 0, x: fx, y: fy, s: 0.001, r: -70 * dir, o: 0, e: HOLD },
    { t: 77, x: fx, y: fy, s: 0.02, r: -70 * dir, o: 1, e: 'cubic-bezier(.4,0,.2,1)' },
    { t: 91, x: 0, y: 0, s: 1, r: 0 },
    { t: T },
  ];
  A.counter = [{ t: 0, sx: 0, o: 0, e: HOLD }, { t: 76.6, sx: 0, o: 1, e: EXPO }, { t: 81.6, sx: 1 }, { t: T }];
  A.scene = [{ t: 0, y: H * 0.95 }, { t: 79.6, y: H * 0.95, e: 'cubic-bezier(.2,.8,.25,1)' }, { t: 92, y: 0 }, { t: T }];

  /* ── The words of the story make room for the headline ── */
  A.title = [{ t: 0, y: 0, o: 1 }, { t: 75, y: 0, o: 1, e: OUT }, { t: 81, y: -H * 1.02, o: 1, e: HOLD }, { t: 81.2, o: 0 }, { t: T, o: 0 }];
  A.cue = A.title;
  A.chrome = [{ t: 0, y: -H * 0.3 }, { t: 87, y: -H * 0.3, e: EXPO }, { t: 96, y: 0 }, { t: T }];
  A.side = [{ t: 0, o: 0 }, { t: 88, o: 0, e: SMOOTH }, { t: 96, o: 1 }, { t: T }];
  A.strip = [{ t: 0, y: H * 0.3 }, { t: 85, y: H * 0.3, e: EXPO }, { t: 93, y: 0 }, { t: T }];

  /* ── The box ── */
  const from = { x: S.x + dir * W * 0.1, y: S.y + H * 1.05 };
  A.tray = [
    { t: 0, ...from, s: k * 1.06, r: 11 * dir, o: 0, e: HOLD },
    { t: 41, ...from, s: k * 1.06, r: 11 * dir, o: 1, e: 'cubic-bezier(.25,.75,.3,1)' },
    { t: 50, ...S, s: k, r: 0 },
    { t: 55.9, ...S, s: k, e: SINK },
    { t: 56.6, y: S.y + land.h * k * 0.02, sx: k * 1.02, sy: k * 0.95, e: SETTLE },
    { t: 58.4, ...S, s: k, r: 0 },
    { t: 65.2, ...S, s: k, e: SINK },
    { t: 65.8, y: S.y + land.h * k * 0.012, sx: k * 1.012, sy: k * 0.965, e: SMOOTH },
    { t: 67.4, ...S, s: k, r: 0, e: SMOOTH },
    { t: 73, ...C, s: kc, r: 0 },
    { t: 73.6, ...C, sx: kc, sy: kc, e: SINK },
    { t: 74.4, sx: kc * 1.008, sy: kc * 0.98, e: SMOOTH },
    { t: 76, ...C, s: kc, r: 0 },
    { t: 78, ...C, s: kc, r: 0, e: 'cubic-bezier(.5,0,.6,.6)' },
    { t: 85, x: C.x * 0.42, y: C.y * 0.5 - H * 0.07, s: 1 + (kc - 1) * 0.42, r: -5 * dir, e: 'cubic-bezier(.4,.4,.7,1)' },
    { t: 91.6, x: 0, y: 0, s: 1, r: 0, e: SINK },
    { t: 92.4, sx: 1.015, sy: 0.96, e: SETTLE },
    { t: 94.4, x: 0, y: 0, s: 1, r: 0 },
    { t: T },
  ];
  /* Its own soft shadow while it stands on nothing */
  A.shadow = [{ t: 0, o: 0 }, { t: 45, o: 0, e: SMOOTH }, { t: 51, o: 1 }, { t: 77, o: 1, e: SMOOTH }, { t: 81, o: 0 }, { t: T }];

  /* ── Foods. While the burger stacks, the other four fly a full lap round it, behind it over the top
     and in front of it underneath, closing in. Then all five go down into the container as one ── */
  const m = 1.16;
  const fk = k * m;
  const mid = toStage(land.w / 2, land.h * 0.3);
  const q = { x: mid.x, y: mid.y - land.h * k * 0.62 };
  const at = (f: Rect, p: { x: number; y: number }) => ({ x: p.x - (f.x + f.w / 2), y: p.y - (f.y + f.h / 2) });
  const slot = (f: Rect) => toStage(f.x - land.x + f.w / 2, f.y - land.y + f.h / 2);
  const inCluster = (f: Rect) => {
    const p = slot(f);
    return { x: q.x + (p.x - mid.x) * m, y: q.y + (p.y - mid.y) * m };
  };
  /* The same moments for every food: a breath up together, down together, one landing */
  const drop = (f: Rect): Frame[] => {
    const cl = at(f, inCluster(f));
    const sl = at(f, slot(f));
    return [
      { t: LAP[1], ...cl, s: fk, r: 0, e: SMOOTH },
      { t: 51.4, x: cl.x, y: cl.y - land.h * k * 0.07, s: fk * 1.02, r: 0, e: 'cubic-bezier(.5,0,.8,.45)' },
      { t: 56, ...sl, sx: k, sy: k, e: SINK },
      { t: 56.7, y: sl.y + land.h * k * 0.03, sx: k * 1.04, sy: k * 0.9, e: SETTLE },
      { t: 58.4, ...sl, s: k },
      { t: 64.4, ...sl, s: k, e: 'cubic-bezier(.5,0,.9,.6)' },
      { t: 65.3, y: sl.y + land.h * k * 0.05, sx: k * 1.02, sy: k * 0.72, o: 1, e: HOLD },
      { t: 65.35, o: 0 },
      { t: T, o: 0 },
    ];
  };

  /* The burger: its parts hang apart, then come down one on the other with the scroll */
  const f0 = foods[0];
  const bw = Math.min(zone.w * 0.56, zone.h * 0.5);
  const bs = bw / f0.w;
  const centre = { x: cx, y: zone.y + zone.h * 0.5 };
  const big = at(f0, centre);
  A.food0 = [{ t: 0, ...big, s: bs, r: 0 }, { t: STACK[1], ...big, s: bs, e: SMOOTH }, ...drop(f0)];
  const gap = Math.min(zone.h * 0.092, bw * 0.24) / bs;
  layers.forEach((_, n) => {
    const w = n % 2 ? 1 : -1;
    const y = (2.5 - n) * gap;
    const x = w * (f0.w * 0.05);
    const lands = STACK[0] + ((n + 1) * (STACK[1] - STACK[0])) / layers.length;
    A[`layer${n}`] = [
      { t: 0, x: x * 4, y: y * 1.9, r: w * 16, s: 0.9, o: 0, e: EXPO },
      { t: INTRO, x, y, r: w * 6, s: 1, o: 1, e: 'cubic-bezier(.45,.1,.75,.6)' },
      { t: lands, x: 0, y: 0, r: 0, sx: 1.05, sy: 0.9, e: SETTLE },
      { t: lands + 2, s: 1 },
      { t: T },
    ];
  });

  /* The lap: a tilted ring, sampled; near is bigger and in front, far is smaller and behind */
  const N = 48;
  const quarter = [0, 225, 135, 45, 315]; // each food's place on the ring: pizza, biryani, salad, fries
  const rest = [6, 6, 7, 7, 6]; // the stacking order in the tray, as in the stylesheet
  foods.forEach((f, i) => {
    if (i === 0) return;
    const half = (f.w * fk) / 2;
    const rx = Math.max(zone.w * 0.3, zone.w * 0.5 - half * 0.8);
    const ry = zone.h * 0.34;
    const cl = inCluster(f);
    const ring = (deg: number, k0: number) => {
      const a = ((dir < 0 ? 180 - deg : deg) * Math.PI) / 180;
      return { x: centre.x + Math.cos(a) * rx * k0, y: centre.y + Math.sin(a) * ry * k0, near: Math.sin(a) };
    };
    const lap: Frame[] = [];
    for (let n = 0; n <= N; n++) {
      const u = n / N;
      const p = ring(quarter[i] + 360 * u, 1 - 0.12 * u);
      const c = Math.max(0, (u - 0.72) / 0.28);
      const w = c * c * (3 - 2 * c); // the last quarter draws them in
      const size = fk * (1 + 0.16 * p.near);
      lap.push({
        t: LAP[0] + (LAP[1] - LAP[0]) * u,
        ...at(f, { x: p.x + (cl.x - p.x) * w, y: p.y + (cl.y - p.y) * w }),
        s: size + (fk - size) * w,
        r: Math.sin(u * Math.PI * 4 + i) * 14 * (1 - w),
        o: 1,
        z: w > 0.5 ? rest[i] : p.near < 0 ? 5 : 8,
      });
    }
    const far = ring(quarter[i] - 40, 1.9);
    A[`food${i}`] = [{ t: 0, ...at(f, far), s: fk * 0.8, r: -30, o: 0, z: lap[0].z, e: EXPO }, ...lap.slice(0, -1), ...drop(f)];
  });

  /* ── The lid: down from above, a held moment over the food, closed; the crimped box takes over ── */
  const lfrom = -(story.y + story.h) / k - 40;
  A.lid = [
    { t: 0, y: lfrom, r: -8 * dir, o: 0, e: HOLD },
    { t: 58, y: lfrom, r: -8 * dir, o: 1, e: EXPO },
    { t: 62.4, y: -land.h * 0.92, r: 2 * dir, e: 'linear' },
    { t: 63.8, y: -land.h * 0.96, r: 1 * dir, e: 'cubic-bezier(.5,0,.85,.5)' },
    { t: 65.3, y: 0, r: 0, o: 1, e: HOLD },
    { t: 65.4, o: 0 },
    { t: T, o: 0 },
  ];
  A.shell = [{ t: 0, o: 1, e: HOLD }, { t: 65.4, o: 0 }, { t: T, o: 0 }];
  A.sealed = [{ t: 0, o: 0, e: HOLD }, { t: 65.3, o: 1 }, { t: T, o: 1 }];
  A.glint = [{ t: 0, x: -land.w * 0.9, o: 0, e: HOLD }, { t: 67, x: -land.w * 0.9, o: 1, e: SMOOTH }, { t: 73, x: land.w * 1.05, o: 1, e: HOLD }, { t: 73.2, o: 0 }, { t: T, o: 0 }];

  /* ── SEALED: a rubber stamp pressed down, one gentle settle ── */
  A.stamp = [{ t: 0, s: 1.9, o: 0, e: HOLD }, { t: 72.6, s: 1.9, o: 1, e: 'cubic-bezier(.5,0,.75,0)' }, { t: 74, s: 0.95, e: SETTLE }, { t: 75.8, s: 1 }, { t: T }];

  return A;
}
