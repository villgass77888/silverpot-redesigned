import type React from 'react';
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { LOGO } from '@/components/brand/logo-data';
import { burstPath, kapowPath } from '@/components/pop/paths';

/**
 * Open Graph images (§11.6), 1200×630: flat pop posters (docs/POP_DESIGN.md), fonts from local
 * TTFs (src/assets/fonts). Text is set in English for both locales: the OG renderer has no Arabic
 * shaping, and model codes read the same in both (see docs/DECISIONS.md).
 */
export const OG_SIZE = { width: 1200, height: 630 };
const BLUE = '#1414F0';
const YELLOW = '#FFE93B';
const RED = '#E01414';
const PINK = '#FF9CC6';
const INK = '#0B0B12';

const font = (f: string) => readFile(path.join(process.cwd(), 'src', 'assets', 'fonts', f));
async function fonts() {
  const [fg, cb, rm, gh] = await Promise.all([
    font('Figtree-900.ttf'),
    font('CaveatBrush-400.ttf'),
    font('RammettoOne-400.ttf'),
    font('GochiHand-400.ttf'),
  ]);
  return [
    { name: 'Figtree', data: fg, weight: 900 as const, style: 'normal' as const },
    { name: 'Marker', data: cb, weight: 400 as const, style: 'normal' as const },
    { name: 'Retro', data: rm, weight: 400 as const, style: 'normal' as const },
    { name: 'Gochi', data: gh, weight: 400 as const, style: 'normal' as const },
  ];
}

/** A masked pop still as a PNG data URI (the OG renderer doesn't read WebP). Null if it isn't there. */
async function art(name: string, height: number) {
  try {
    const { data, info } = await sharp(path.join(process.cwd(), 'public', 'images', 'pop', `${name}.webp`))
      .resize({ height: height * 2, withoutEnlargement: true })
      .png()
      .toBuffer({ resolveWithObject: true });
    return {
      src: `data:image/png;base64,${data.toString('base64')}`,
      width: Math.round((info.width * height) / info.height),
      height,
    };
  } catch {
    return null;
  }
}
type Art = Awaited<ReturnType<typeof art>>;

function Pic({ a, style }: { a: Art; style: React.CSSProperties }) {
  if (!a) return null;
  return (
    <div style={{ position: 'absolute', display: 'flex', ...style }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
      <img src={a.src} width={a.width} height={a.height} alt="" />
    </div>
  );
}

/** The logo badge in its own colours, with a white die-cut outline so it holds on any tone. */
function Logo({ height }: { height: number }) {
  const [, , w, h] = LOGO.viewBox.split(' ').map(Number);
  const back = [LOGO.plaque.d, ...LOGO.stars.map((st) => st.d)];
  return (
    <svg width={(height * w) / h} height={height} viewBox={LOGO.viewBox}>
      {back.map((d) => (
        <path
          key={d.slice(0, 20)}
          d={d}
          fill="#ffffff"
          stroke="#ffffff"
          strokeWidth={16}
          strokeLinejoin="round"
        />
      ))}
      <path d={LOGO.plaque.d} fill={LOGO.plaque.fill} />
      {LOGO.letters.flatMap((l) =>
        l.paths.map((pt) => <path key={pt.d.slice(0, 20)} d={pt.d} fill={pt.fill} />),
      )}
      {LOGO.stars.map((st) => (
        <path key={st.color} d={st.d} fill={st.fill} />
      ))}
    </svg>
  );
}

/** Flat sunrays from the bottom edge. */
function Rays({ color }: { color: string }) {
  const n = 18;
  let d = '';
  const pt = (t: number) => `${(760 + Math.cos(t) * 1500).toFixed(0)} ${(660 + Math.sin(t) * 1500).toFixed(0)}`;
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (Math.PI * i) / n;
    d += `M760 660L${pt(a)}L${pt(a + Math.PI / n / 2)}Z`;
  }
  return (
    <svg width={1200} height={630} viewBox="0 0 1200 630" style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={d} fill={color} />
    </svg>
  );
}

/** Pinking-shear strip along the bottom. */
function Zigzag({ fill }: { fill: string }) {
  let d = 'M-20 640V600';
  for (let x = -20; x <= 1220; x += 40) d += `L${x} 602L${x + 20} 574`;
  d += 'L1260 602V640Z';
  return (
    <svg width={1200} height={630} viewBox="0 0 1200 630" style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={d} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </svg>
  );
}

function Sticker({
  w,
  h,
  fill,
  color,
  kapow,
  style,
  children,
}: {
  w: number;
  h: number;
  fill: string;
  color: string;
  kapow?: boolean;
  style: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        width: w,
        height: h,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path
          d={kapow ? kapowPath(w, h, 16, 0.3, 3) : burstPath(w, h, 36, 0.14, 1)}
          fill={fill}
          stroke={kapow ? INK : 'none'}
          strokeWidth={kapow ? 4 : 0}
          strokeLinejoin="round"
        />
      </svg>
      <div style={{ display: 'flex', fontFamily: 'Retro', fontSize: 28, color }}>{children}</div>
    </div>
  );
}

const TONES = {
  yellow: {
    bg: YELLOW,
    ray: '#FFF17E',
    fg: INK,
    mark: BLUE,
    zig: BLUE,
    burst: RED,
    burstFg: '#ffffff',
    art: 'aloom/think',
  },
  red: {
    bg: RED,
    ray: '#EC3A3A',
    fg: '#ffffff',
    mark: YELLOW,
    zig: YELLOW,
    burst: BLUE,
    burstFg: YELLOW,
    art: 'aloom/walk',
  },
  blue: {
    bg: BLUE,
    ray: '#2E2EF7',
    fg: '#ffffff',
    mark: YELLOW,
    zig: YELLOW,
    burst: RED,
    burstFg: '#ffffff',
    art: 'aloom/hardhat',
  },
  white: {
    bg: PINK,
    ray: '#FFB3D4',
    fg: INK,
    mark: BLUE,
    zig: BLUE,
    burst: YELLOW,
    burstFg: BLUE,
    art: 'aloom/phone',
  },
} as const;
export type OgTone = keyof typeof TONES;

const frame: React.CSSProperties = {
  width: '100%',
  height: '100%',
  display: 'flex',
  position: 'relative',
  overflow: 'hidden',
};

/** Headline with its last word painted in marker. */
function Headline({
  text,
  size,
  fg,
  mark,
  maxWidth,
}: {
  text: string;
  size: number;
  fg: string;
  mark: string;
  maxWidth: number;
}) {
  const words = text.split(' ');
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        maxWidth,
        fontFamily: 'Figtree',
        fontSize: size,
        lineHeight: 0.95,
        letterSpacing: -size * 0.05,
        color: fg,
      }}
    >
      {words.map((w, i) =>
        i === words.length - 1 ? (
          <div
            key={i}
            style={{
              display: 'flex',
              fontFamily: 'Marker',
              fontSize: size * 1.22,
              lineHeight: 0.8,
              letterSpacing: 0,
              color: mark,
              transform: 'rotate(-4deg)',
            }}
          >
            {w}
          </div>
        ) : (
          <div key={i} style={{ display: 'flex', marginRight: size * 0.24 }}>
            {w}
          </div>
        ),
      )}
    </div>
  );
}

/** Default: logo badge on Yellow with "Light metal. Heavy duty." and Aloom waving. */
export async function defaultOg() {
  const [f, wave] = await Promise.all([fonts(), art('aloom/wave', 430)]);
  return new ImageResponse(
    <div style={{ ...frame, background: YELLOW }}>
      <Rays color="#FFF17E" />
      <Zigzag fill={BLUE} />
      <div style={{ position: 'absolute', left: 64, top: 48, display: 'flex' }}>
        <Logo height={230} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: 310, display: 'flex' }}>
        <Headline text="Light metal. Heavy duty." size={112} fg={INK} mark={RED} maxWidth={760} />
      </div>
      <Pic a={wave} style={{ right: 60, bottom: 38 }} />
      <Sticker
        w={290}
        h={130}
        fill={RED}
        color="#ffffff"
        style={{ left: 470, top: 80, transform: 'rotate(-7deg)' }}
      >
        since 1997
      </Sticker>
    </div>,
    { ...OG_SIZE, fonts: f },
  );
}

/** Category and pages: flat page colour, huge headline with one marker word, Aloom in the corner. */
export async function pageOg(title: string, tone: OgTone = 'yellow') {
  const c = TONES[tone];
  const [f, pic] = await Promise.all([fonts(), art(c.art, 420)]);
  const size = title.length > 34 ? 100 : title.length > 22 ? 118 : 136;
  return new ImageResponse(
    <div style={{ ...frame, background: c.bg }}>
      <Rays color={c.ray} />
      <Zigzag fill={c.zig} />
      <div style={{ position: 'absolute', left: 60, top: 40, display: 'flex' }}>
        <Logo height={124} />
      </div>
      <div
        style={{ position: 'absolute', left: 58, top: 185, height: 370, display: 'flex', alignItems: 'center' }}
      >
        <Headline text={title} size={size} fg={c.fg} mark={c.mark} maxWidth={770} />
      </div>
      <Pic a={pic} style={{ right: 50, bottom: 38 }} />
      <Sticker
        w={280}
        h={122}
        fill={c.burst}
        color={c.burstFg}
        style={{ left: 330, top: 40, transform: 'rotate(-5deg)' }}
      >
        since 1997
      </Sticker>
    </div>,
    { ...OG_SIZE, fonts: f },
  );
}

/** Product: huge retro model code on the left, photo on a poster card, tagline by hand. */
export async function productOg({
  code,
  name,
  tagline,
  image,
}: {
  code: string | null;
  name: string;
  tagline: string;
  image?: string;
}) {
  let photo: string | null = null;
  if (image) {
    try {
      const buf = await sharp(path.join(process.cwd(), 'public', image))
        .resize(520, 520)
        .jpeg({ quality: 82 })
        .toBuffer();
      photo = `data:image/jpeg;base64,${buf.toString('base64')}`;
    } catch {
      photo = null;
    }
  }
  const [f, stand] = await Promise.all([fonts(), photo ? Promise.resolve(null) : art('aloom/stand', 400)]);
  return new ImageResponse(
    <div style={{ ...frame, background: YELLOW, padding: 52 }}>
      <Rays color="#FFF17E" />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flex: 1,
          paddingRight: 36,
        }}
      >
        <Logo height={110} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {code ? (
            <div
              style={{ fontFamily: 'Retro', fontSize: code.length > 5 ? 108 : 150, lineHeight: 1, color: INK }}
            >
              {code}
            </div>
          ) : null}
          <div
            style={{
              fontFamily: 'Figtree',
              fontSize: code ? 46 : 70,
              lineHeight: 1,
              color: BLUE,
              marginTop: 14,
              maxWidth: 540,
              letterSpacing: -2,
            }}
          >
            {name}
          </div>
        </div>
        <div style={{ fontFamily: 'Gochi', fontSize: 38, color: RED, maxWidth: 540 }}>{tagline}</div>
      </div>
      <div
        style={{
          width: 500,
          height: 500,
          alignSelf: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: '#ffffff',
          border: `5px solid ${INK}`,
          borderRadius: 56,
          boxShadow: `18px 18px 0 0 ${BLUE}`,
        }}
      >
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img>
          <img src={photo} width={470} height={470} alt="" style={{ objectFit: 'contain' }} />
        ) : (
          <Pic a={stand} style={{ left: 120, bottom: 30 }} />
        )}
      </div>
      <Sticker
        w={230}
        h={150}
        fill={RED}
        color="#ffffff"
        kapow
        style={{ right: 470, top: 30, transform: 'rotate(-8deg)' }}
      >
        1997
      </Sticker>
    </div>,
    { ...OG_SIZE, fonts: f },
  );
}
