"""
Fits the stamp titles on the home page ("Who we pack for"): two lines, exactly the same length.

Old poster setting: each line gets its own size, and in English its own font width (75 to 100),
so both lines start and end level and stay close in size. Arabic is evened out with a kashida.
Lengths are ink to ink, shaped with HarfBuzz. Writes src/data/segment-titles.generated.ts.

Change a label in src/data/segments.ts? Change it here too, then run:
  pip install fonttools brotli uharfbuzz && python scripts/segment-titles.py
"""

import io
import json
import os

import uharfbuzz as hb
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
WEB = os.path.join(ROOT, "src", "assets", "fonts", "web")

LENGTH = 60.0  # length of both lines, in % of the stamp's height
SHORT = 52.0  # the same for the two-word titles, so they don't shout over the rest
GAP = 2.4  # air between the two lines, same unit
TRACK = -0.022  # letter-spacing in em (English only)
OPEN = 0.012  # the same for a word so short that it would set much larger than its neighbour
WIDEST = 3.95  # no line needs to be wider than this many em before it is condensed
NARROW, WIDE = 75.0, 100.0

EN = {
    "restaurants": ("Restaurants and", "cafeterias"),
    "cloud-kitchens": ("Cloud", "kitchens"),
    "caterers": ("Caterers and", "events"),
    "hotels": ("Hotels and", "banquets"),
    "bakeries": ("Bakeries and", "sweet shops"),
    "distributors": ("Distributors and", "supermarkets"),
    "home": ("Home", "kitchens"),
}
AR = {
    "restaurants": ("المطــاعم", "والكافتيريات"),
    "cloud-kitchens": ("المطــابخ", "السحابية"),
    "caterers": ("متعهدو الحفلات", "والمناســبات"),
    "hotels": ("الفـنـــادق", "وقاعات الولائم"),
    "bakeries": ("المخـــابــز", "ومحلات الحلويات"),
    "distributors": ("المـوزعـون", "والسوبرماركت"),
    "home": ("مطــابخ", "البيــوت"),
}


def face(name):
    font = TTFont(os.path.join(WEB, name))
    font.flavor = None
    buf = io.BytesIO()
    font.save(buf)
    return hb.Face(buf.getvalue())


LATIN, ARABIC = face("BricolageTitle-75-100.woff2"), face("Lalezar-400.woff2")


def ink(fc, text, track=0.0, wdth=None):
    font = hb.Font(fc)
    if wdth:
        font.set_variations({"wdth": wdth})
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()
    hb.shape(font, buf)
    x, left, right, top, low = 0, 1e9, -1e9, -1e9, 1e9
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        e = font.get_glyph_extents(info.codepoint)
        if e and e.width:
            left = min(left, x + pos.x_offset + e.x_bearing)
            right = max(right, x + pos.x_offset + e.x_bearing + e.width)
            top = max(top, pos.y_offset + e.y_bearing)
            low = min(low, pos.y_offset + e.y_bearing + e.height)
        x += pos.x_advance + track * fc.upem
    u = fc.upem
    # start: from the ink's start edge to the text's start edge, in reading direction
    return {"w": (right - left) / u, "left": left / u, "after": x / u - right / u, "top": top / u, "low": low / u}


def width_for(text, target, track):
    lo, hi = NARROW, WIDE
    if ink(LATIN, text, track, hi)["w"] <= target:
        return hi
    if ink(LATIN, text, track, lo)["w"] >= target:
        return lo
    for _ in range(24):
        mid = (lo + hi) / 2
        lo, hi = (lo, mid) if ink(LATIN, text, track, mid)["w"] > target else (mid, hi)
    return round(lo, 1)


def english(pair):
    tracks = [OPEN if ink(LATIN, s, TRACK, WIDE)["w"] < 3 else TRACK for s in pair]
    narrow = [ink(LATIN, s, t, NARROW)["w"] for s, t in zip(pair, tracks)]
    wide = [ink(LATIN, s, t, WIDE)["w"] for s, t in zip(pair, tracks)]
    # The size both lines can share, as large as it goes; otherwise as close as the font allows.
    target = max(max(narrow), min(min(wide), WIDEST))
    fit = [(s, width_for(s, target, t), t) for s, t in zip(pair, tracks)]
    # A wide line next to a narrow one reads as two typefaces: meet a little closer.
    far = max(f[1] for f in fit) - min(f[1] for f in fit) - 17
    if far > 0:
        top = max(f[1] for f in fit)
        fit = [(s, w - far if w == top else w, t) for s, w, t in fit]
    return fit


def build(pair, arabic, length):
    out, base, prev = [], 0.0, 0.0
    lines = [(s, None, 0) for s in pair] if arabic else english(pair)
    for i, (text, wdth, track) in enumerate(lines):
        m = ink(ARABIC if arabic else LATIN, text, track, wdth)
        size = length / m["w"]
        top = m["top"] if arabic else 0.735
        low = m["low"] if arabic else 0
        base += top * size + (GAP + prev if i else 0)
        prev = -low * size
        # x of the text's start edge (left in English, right in Arabic) so the ink sits on 0..length
        x = length + m["after"] * size if arabic else -m["left"] * size
        line = {"text": text, "size": round(size, 3), "x": round(x, 3), "y": round(base, 3)}
        if wdth:
            line |= {"wdth": round(wdth, 1), "track": track}
        out.append(line)
    return {"length": length, "depth": round(base, 3), "lines": out}


def size(key):
    return SHORT if " and" not in EN[key][0] else LENGTH


def main():
    data = {k: {"en": build(EN[k], False, size(k)), "ar": build(AR[k], True, size(k))} for k in EN}
    path = os.path.join(ROOT, "src", "data", "segment-titles.generated.ts")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("// Generated by scripts/segment-titles.py. Don't edit by hand.\n")
        f.write("import type { SegmentId } from './segments';\n\n")
        f.write("export interface TitleLine {\n  text: string;\n  size: number;\n  x: number;\n  y: number;\n  wdth?: number;\n  track?: number;\n}\n")
        f.write("export interface SegmentTitle {\n  /** Both lines are this long. All numbers are in % of the stamp's height. */\n  length: number;\n  /** Top of line one to the baseline of line two. */\n  depth: number;\n  lines: TitleLine[];\n}\n\n")
        f.write("export const segmentTitles: Record<SegmentId, { en: SegmentTitle; ar: SegmentTitle }> = ")
        f.write(json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    for k, v in data.items():
        print(k, *[(loc, v[loc]["depth"], [(l["size"], l.get("wdth")) for l in v[loc]["lines"]]) for loc in ("en", "ar")])


if __name__ == "__main__":
    main()
