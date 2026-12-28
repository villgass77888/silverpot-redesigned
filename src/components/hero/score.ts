/**
 * The score: where every actor is at every moment of the hero story (after references/ (1).mp4).
 * t runs 0…T. Positions come from the layout (measured spots), so the CSS decides the composition
 * and this file only decides the timing. Slow and filmic: long eases, held frames, one gentle
 * settle on the lid and on the stamp, no other overshoot.
 *
 *    0–  3  the poster, a short hold
 *    3– 15  the poster hands over: its words lift off, the chef sinks behind the counter, and the real
 *           tray glides to the middle while the field blends yellow → amber → deep red
 *   16– 26  the story's words come up under the tray; it drops away as the first bun falls
 *   22– 46  the burger builds, a layer every 4.2, each with a pause    46– 52  held
 *   52– 58  it sinks to the centre       60– 86  pizza, biryani, salad, fries join, 7 apart
 *   86– 90  held       90– 99  the tray glides in       98–104  the foods settle into it
 *  107–115  the lid comes down and closes      118–126  the packed tray turns to centre
 *  127–130  SEALED     131–136  held   136–150  back to yellow, the label returns, the tray goes home
 *  148–161  the closing headline line by line, then the sub copy and the tickets      161–168  held
 */
export const T = 168;

/** Beats for the header and the page: 1 leaving the label, 2 the story, 3 the label again. */
export const BEATS = [3, 15, 142];
/** When each step (food) takes the stage, and when it has landed. */
export const STEPS = [22, 60, 67, 74, 81];
export const LANDED = [46, 65, 72, 79, 86];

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
  /** Stage px: the tray's home on the label, its spot in the story, and the free area above the words. */
  land: Rect;
  story: Rect;
  zone: Rect;
  /** The real tray on the opening poster, stage px. */
  poster: Rect;
  /** Each food's resting box (its slot in the tray at home), stage px. */
  foods: Rect[];
  /** The burger's layers, in burger px (unscaled), bottom to top. */
  layers: Rect[];
  /** The lid, in tray px (unscaled). */
  lid: Rect;
};

const FALL = 'cubic-bezier(.45,0,.75,.4)'; // a soft gravity, no snap
const SINK = 'cubic-bezier(.22,.7,.3,1)'; // into place, no overshoot
const SMOOTH = 'cubic-bezier(.65,0,.35,1)'; // ease-in-out
const EXPO = 'cubic-bezier(.16,1,.3,1)'; // expo out
const SETTLE = 'cubic-bezier(.3,1.25,.5,1)'; // the one gentle overshoot (lid, stamp)

export function buildScore({ W, H, dir, land, story, zone, poster, foods, layers, lid }: Geo): Record<string, Frame[]> {
  const A: Record<string, Frame[]> = {};

  /* ── Camera: a long, slow push through the story, the faintest nudge on SEALED, back for the label ── */
  const j = Math.max(1.5, W * 0.0012);
  A.cam = [
    { t: 0, x: 0, y: 0, s: 1, e: 'linear' },
    { t: 3, s: 1, e: SMOOTH },
    { t: 16, s: 1.01, e: 'linear' },
    { t: 128.4, s: 1.045, x: 0, y: 0, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 129, x: -j, y: j, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 129.7, x: j * 0.5, y: -j * 0.5, e: 'cubic-bezier(.3,0,.7,1)' },
    { t: 130.4, x: 0, y: 0 },
    { t: 136, s: 1.045, e: SMOOTH },
    { t: 150, s: 1 },
    { t: T },
  ];

  /* ── Fields: slow blends, yellow → amber → deep red, and back; the vignette deepens and drifts
        slower than the camera (a little depth) ── */
  A.amber = [{ t: 0, o: 0 }, { t: 3, o: 0, e: SMOOTH }, { t: 10, o: 1 }, { t: 138, o: 1, e: SMOOTH }, { t: 146, o: 0 }, { t: T }];
  A.red = [{ t: 0, o: 0 }, { t: 6, o: 0, e: SMOOTH }, { t: 15, o: 1 }, { t: 136, o: 1, e: SMOOTH }, { t: 142, o: 0 }, { t: T }];
  A.vignette = [
    { t: 0, o: 0, s: 1.12 },
    { t: 18, o: 0, s: 1.12, e: 'cubic-bezier(.4,0,.6,1)' },
    { t: 60, o: 1, s: 1.06, e: 'linear' },
    { t: 130, o: 1, s: 1 },
    { t: 135, o: 1, e: SMOOTH },
    { t: 141, o: 0 },
    { t: T },
  ];

  /* ── The poster stays pinned and comes apart: eyebrow and headline up, strip down, the chef behind
        his counter. The frame comes back the same way for the ending ── */
  const OUT = 'cubic-bezier(.55,0,.8,.3)';
  A.chrome = [{ t: 0, y: 0 }, { t: 3, y: 0, e: OUT }, { t: 11, y: -H * 0.3, e: 'steps(1)' }, { t: 140, y: -H * 0.3, e: EXPO }, { t: 150, y: 0 }, { t: T }];
  A.side = [{ t: 0, o: 1 }, { t: 3, o: 1, e: SMOOTH }, { t: 9, o: 0 }, { t: 142, o: 0, e: SMOOTH }, { t: 150, o: 1 }, { t: T }];
  A.strip = [{ t: 0, y: 0 }, { t: 3, y: 0, e: OUT }, { t: 11, y: H * 0.3, e: 'steps(1)' }, { t: 140, y: H * 0.3, e: EXPO }, { t: 150, y: 0 }, { t: T }];
  A.words = [{ t: 0, y: 0 }, { t: 3.5, y: 0, e: OUT }, { t: 14, y: -H * 1.04 }, { t: T }];
  A.scene = [{ t: 0, y: 0 }, { t: 5, y: 0, e: 'cubic-bezier(.5,0,.7,.6)' }, { t: 14, y: H * 0.95 }, { t: T }];
  A.cue = [{ t: 0, o: 1, e: 'steps(1)' }, { t: 28, o: 0 }, { t: T, o: 0 }];

  /* ── The real tray leads into the story: to the middle, a slow turn, then down as the bun drops ── */
  const pk = Math.min((zone.w * (W < 700 ? 0.8 : 0.56)) / poster.w, (zone.h * 0.5) / poster.h, 1.7);
  const px = zone.x + zone.w / 2 - (poster.x + poster.w / 2);
  const py = zone.y + zone.h * 0.56 - (poster.y + poster.h / 2);
  A.opener = [
    { t: 0, x: 0, y: 0, s: 1, r: 0 },
    { t: 3, x: 0, y: 0, s: 1, r: 0, e: 'cubic-bezier(.5,0,.6,.7)' },
    { t: 8, x: px * 0.45, y: py * 0.6 - H * 0.06, s: (1 + pk) / 2, r: -7 * dir, e: 'cubic-bezier(.3,.4,.3,1)' },
    { t: 14, x: px, y: py, s: pk, r: 3 * dir, e: SMOOTH },
    { t: 20, x: px, y: py - H * 0.012, s: pk * 1.03, r: -2 * dir, e: 'cubic-bezier(.6,0,.85,.4)' },
    { t: 26, x: px, y: py + H * 1.05, s: pk * 1.03, r: 5 * dir, e: 'steps(1)' },
    { t: T },
  ];

  /* ── Tray poses, anchored at the tray's bottom centre ── */
  const k = story.w / land.w;
  const ox = land.x + land.w / 2;
  const oy = land.y + land.h;
  const pose = (cx: number, by: number) => ({ x: cx - ox, y: by - oy });
  const S = pose(story.x + story.w / 2, story.y + story.h);
  const kc = k * 1.12; // packed and sealed: a touch closer to the camera
  const C = pose(zone.x + zone.w / 2, zone.y + zone.h / 2 + (land.h * kc) / 2);
  /* Tray px → stage px with the tray at its story spot */
  const toStage = (px: number, py: number) => ({ x: story.x + story.w / 2 + k * (px - land.w / 2), y: story.y + story.h + k * (py - land.h) });

  const from = { x: S.x - dir * W * 0.5, y: S.y + H * 0.5 };
  A.tray = [
    { t: 0, ...from, s: k, r: -9 * dir, o: 0, e: 'steps(1)' },
    { t: 90, ...from, s: k, r: -9 * dir, o: 1, e: EXPO },
    { t: 99, ...S, r: 0 },
    { t: 113.8, ...S, s: k, e: SINK },
    { t: 114.3, sx: k * 1.01, sy: k * 0.975, e: SMOOTH },
    { t: 115.6, s: k, e: SMOOTH },
    { t: 118, ...S, s: k, r: 0, e: SMOOTH },
    { t: 122, x: (S.x + C.x) / 2, y: (S.y + C.y) / 2 - H * 0.02, s: (k + kc) / 2, r: 4 * dir, e: SMOOTH },
    { t: 126, ...C, s: kc, r: 0 },
    { t: 138, ...C, s: kc, r: 0, e: SMOOTH },
    { t: 144, x: C.x / 2, y: C.y / 2 - H * 0.02, s: (kc + 1) / 2, r: -2 * dir, e: SMOOTH },
    { t: 150, x: 0, y: 0, s: 1, r: 0 },
    { t: T },
  ];

  /* ── Foods: they float as a bigger cluster, centred on the tray's middle, until the tray arrives ── */
  const m = 1.3;
  const fk = k * m;
  const mid = toStage(land.w / 2, land.h * 0.22);
  const q = { x: mid.x, y: mid.y - land.h * k * 0.42 };
  const at = (f: Rect, p: { x: number; y: number }) => ({ x: p.x - (f.x + f.w / 2), y: p.y - (f.y + f.h / 2) });
  const slot = (f: Rect) => toStage(f.x - land.x + f.w / 2, f.y - land.y + f.h / 2);
  const inCluster = (f: Rect) => {
    const p = slot(f);
    return { x: q.x + (p.x - mid.x) * m, y: q.y + (p.y - mid.y) * m };
  };
  const settle = (f: Rect, i: number): Frame[] => {
    const s0 = 98 + i * 0.9;
    const sl = at(f, slot(f));
    const cl = at(f, inCluster(f));
    return [
      { t: s0, ...cl, s: fk, r: 0, e: SMOOTH },
      { t: s0 + 2.6, ...sl, s: k },
      { t: 113.2, ...sl, s: k, e: 'cubic-bezier(.5,0,.9,.6)' },
      { t: 114, sx: k * 1.02, sy: k * 0.8, o: 1, e: 'steps(1)' },
      { t: 114.05, o: 0 },
      { t: T, o: 0 },
    ];
  };

  foods.forEach((f, i) => {
    const cl = at(f, inCluster(f));
    const w = i % 2 ? 1 : -1;
    if (i === 0) {
      /* The burger builds near the top, holds, then sinks to its place in the cluster */
      const bw = Math.min(f.w * fk * 1.35, zone.h * 0.4, zone.w * 0.32);
      const bs = bw / f.w;
      const top = at(f, { x: zone.x + zone.w / 2, y: zone.y + bw / 2 + 16 });
      A.food0 = [{ t: 0, ...top, s: bs, r: 0 }, { t: 52, ...top, s: bs, e: SMOOTH }, { t: 58, ...cl, s: fk }, ...settle(f, i)];
      /* Layers come down one by one onto the stack, each followed by a pause */
      const high = -(zone.y + bw * 1.4) / bs;
      layers.forEach((l, n) => {
        const lt = 24.4 + n * 4.2;
        A[`layer${n}`] = [
          { t: 0, y: high - l.y, r: (n % 2 ? 1 : -1) * 4, o: 0, e: 'steps(1)' },
          { t: lt - 2.4, y: high - l.y, r: (n % 2 ? 1 : -1) * 4, o: 1, e: FALL },
          { t: lt, y: 0, r: 0, sx: 1.03, sy: 0.95, e: SINK },
          { t: lt + 0.9, s: 1 },
          { t: T },
        ];
      });
      return;
    }
    /* The others come down beside it as their step comes up */
    const a = STEPS[i];
    const above = { x: cl.x, y: -(f.y + f.h / 2) - f.h * fk - 40 };
    A[`food${i}`] = [
      { t: 0, ...above, s: fk, r: 8 * w, o: 0, e: 'steps(1)' },
      { t: a, ...above, s: fk, r: 8 * w, o: 1, e: 'cubic-bezier(.3,0,.25,1)' },
      { t: a + 5, ...cl, sx: fk, sy: fk, r: 0 },
      ...settle(f, i),
    ];
  });

  /* ── Lid: down from above, a held moment over the tray, then it closes with one gentle settle ── */
  const lc = toStage(lid.x + lid.w / 2, lid.y + lid.h / 2);
  const hover = -land.h * 0.9;
  const lfrom = (-lid.h * k - 60 - lc.y) / k;
  A.lid = [
    { t: 0, y: lfrom, r: -6 * dir, o: 0, e: 'steps(1)' },
    { t: 107, y: lfrom, r: -6 * dir, o: 1, e: EXPO },
    { t: 111, y: hover, r: 2 * dir, e: 'linear' },
    { t: 112.4, y: hover - lid.h * 0.04, r: 1 * dir, e: 'cubic-bezier(.5,0,.85,.5)' },
    { t: 114, y: 0, r: 0, sx: 1.01, sy: 0.95, e: SETTLE },
    { t: 115.6, y: 0, s: 1 },
    { t: T },
  ];

  /* ── SEALED: a rubber stamp pressed down, one gentle settle ── */
  A.stamp = [{ t: 0, s: 1.5, o: 0, e: 'steps(1)' }, { t: 127, s: 1.5, o: 1, e: 'cubic-bezier(.5,0,.75,0)' }, { t: 128.6, s: 0.97, e: SETTLE }, { t: 130.2, s: 1 }, { t: T }];

  return A;
}
