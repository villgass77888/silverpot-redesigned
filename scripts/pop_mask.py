"""
Masks for the pop art (docs/POP_DESIGN.md). Needs: numpy pillow scipy (and ffmpeg for films).

  python scripts/pop_mask.py still  IN.png OUT_DIR name1,name2,...  [--max 1100] [--order row|col] [--merge 14] [--whole]
  python scripts/pop_mask.py film   IN.mp4 OUT_NAME [--start 0] [--dur 4] [--w 960] [--crop x,y,w,h] [--fps 24] [--pingpong]
  python scripts/pop_mask.py manifest

The key colour is read from the frame border. Only three keys are supported, all far from the
palette: green, blue, magenta. Alpha comes from the key's own excess channel, so it stays soft
on the ink edge, and the colour under the edge is un-mixed from the key (no fringe).
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ART = os.path.join(ROOT, "public", "images", "pop")
FILMS = os.path.join(ROOT, "public", "films")


def opt(args, name, default=None, flag=False):
    if name in args:
        i = args.index(name)
        if flag:
            args.pop(i)
            return True
        v = args[i + 1]
        del args[i : i + 2]
        return v
    return default


def border_key(rgb):
    h, w, _ = rgb.shape
    m = max(4, int(min(h, w) * 0.012))
    edge = np.concatenate([rgb[:m].reshape(-1, 3), rgb[:, :m].reshape(-1, 3), rgb[:, -m:].reshape(-1, 3)])
    k = np.median(edge, axis=0)
    r, g, b = k
    if g > r + 30 and g > b + 30:
        return k, "green"
    if b > r + 60 and b > g + 60:
        return k, "blue"
    if r > g + 60 and b > g + 60:
        return k, "magenta"
    raise SystemExit(f"border colour {k} is not a supported key")


def excess(rgb, kind):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    if kind == "green":
        return g - np.maximum(r, b)
    if kind == "blue":
        return b - np.maximum(r, g)
    return np.minimum(r, b) - g


def matte(rgb8, key=None, lo=0.10, hi=0.80, spill_all=False):
    """rgb8 HxWx3 uint8 -> (rgb float un-mixed, alpha 0..1)"""
    rgb = rgb8.astype(np.float32)
    k, kind = key or border_key(rgb)
    k = np.asarray(k, np.float32)
    s = np.clip(excess(rgb, kind) / max(1.0, float(excess(k[None, None, :], kind)[0, 0])), 0, 1.2)
    a = 1 - np.clip((s - lo) / (hi - lo), 0, 1)
    # Only treat soft values as edge if they touch real background; interior tints stay opaque.
    bg = a < 0.04
    near = ndi.binary_dilation(bg, iterations=5)
    a = np.where((a > 0.35) & ~near, 1.0, a)
    # un-mix
    aa = np.clip(a, 0.06, 1)[..., None]
    out = (rgb - (1 - aa) * k) / aa
    # despill on the rim
    e = excess(out, kind)
    rim = (e > 0) if spill_all else (near & (e > 0))
    if kind == "green":
        out[..., 1] = np.where(rim, np.minimum(out[..., 1], np.maximum(out[..., 0], out[..., 2])), out[..., 1])
    elif kind == "blue":
        out[..., 2] = np.where(rim, np.minimum(out[..., 2], np.maximum(out[..., 0], out[..., 1])), out[..., 2])
    else:
        for c in (0, 2):
            out[..., c] = np.where(rim, out[..., c] - e, out[..., c])
    out = np.clip(out, 0, 255)
    # colour under fully transparent pixels: nearest solid colour, so scaling never drags the key in
    solid = a > 0.85
    if solid.any():
        idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
        fill = out[idx[0], idx[1]]
        out = np.where((a < 0.5)[..., None], fill, out)
    return out, a


def save(rgb, a, path, mx):
    im = Image.fromarray(np.dstack([rgb, a * 255]).round().astype(np.uint8), "RGBA")
    ys, xs = np.where(a > 0.05)
    p = 4
    im = im.crop((max(0, xs.min() - p), max(0, ys.min() - p), min(im.width, xs.max() + p), min(im.height, ys.max() + p)))
    im.thumbnail((mx, mx), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=86, alpha_quality=96, method=6)
    print(f"  {os.path.relpath(path, ROOT)} {im.width}x{im.height} {os.path.getsize(path) // 1024} KB")


def still(args):
    mx = int(opt(args, "--max", 1100))
    merge = int(opt(args, "--merge", 10))
    order = opt(args, "--order", "row")
    whole = opt(args, "--whole", False, flag=True)
    min_area = float(opt(args, "--min", 0.004))
    spill = opt(args, "--despill", False, flag=True)
    crop = opt(args, "--crop")
    lo, hi = float(opt(args, "--lo", 0.10)), float(opt(args, "--hi", 0.80))
    drop = [tuple(float(v) for v in b.split(",")) for b in (opt(args, "--drop", "") or "").split(";") if b]
    src, outdir, names = args
    names = names.split(",")
    im = Image.open(src).convert("RGB")
    k = border_key(np.asarray(im).astype(np.float32))
    if crop:  # x0,y0,x1,y1 as fractions
        x0, y0, x1, y1 = (float(v) for v in crop.split(","))
        im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
    rgb8 = np.asarray(im)
    rgb, a = matte(rgb8, k, lo, hi, spill_all=spill)
    if drop:  # remove whole components whose centre falls in any box
        lab, n = ndi.label(a > 0.2)
        for j, c in enumerate(ndi.center_of_mass(a > 0.2, lab, range(1, n + 1)), 1):
            fy, fx = c[0] / a.shape[0], c[1] / a.shape[1]
            if any(x0 <= fx <= x1 and y0 <= fy <= y1 for x0, y0, x1, y1 in drop):
                a = np.where(lab == j, 0, a)
    solid = a > 0.25
    if whole:
        lab, n = ndi.label(ndi.binary_dilation(solid, iterations=merge))
        sizes = ndi.sum(solid, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > 0.0006 * solid.size or s > 0.02 * max(sizes)])
        save(rgb, np.where(keep, a, 0), os.path.join(ART, outdir, names[0] + ".webp"), mx)
        return
    lab, n = ndi.label(ndi.binary_dilation(solid, iterations=merge))
    boxes = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        area = (solid & (lab == i))[sl].sum()
        if area > min_area * solid.size:
            boxes.append((i, sl, area))
    h = rgb8.shape[0]
    cy = lambda s: (s[0].start + s[0].stop) / 2
    cx = lambda s: (s[1].start + s[1].stop) / 2
    if order == "row":
        boxes.sort(key=lambda t: cy(t[1]))
        rows, cur = [], []
        for b in boxes:
            if cur and cy(b[1]) - cy(cur[-1][1]) > h * 0.22:
                rows.append(cur)
                cur = []
            cur.append(b)
        rows.append(cur)
        boxes = [b for r in rows for b in sorted(r, key=lambda t: cx(t[1]))]
    else:
        boxes.sort(key=lambda t: cx(t[1]))
    print(f"{os.path.basename(src)}: {len(boxes)} pieces")
    for (i, sl, _), name in zip(boxes, names):
        if name in ("", "-"):
            continue
        m = np.where(lab == i, a, 0)
        save(rgb, m, os.path.join(ART, outdir, name + ".webp"), mx)


def _film_frame(job):
    i, f, w, t, key, spill, mark = job
    rgb, a = matte(np.asarray(Image.open(f).convert("RGB")), key, 0.14, 0.72, spill)
    lab, n = ndi.label(a > 0.3)
    if n:
        sizes = np.bincount(lab.ravel())[1:]
        ok = sizes > 0.00007 * a.size
        # the generator's corner sparkle: a small free-floating blob at a fixed spot of the full frame
        for j, (cy, cx) in enumerate(ndi.center_of_mass(a > 0.3, lab, range(1, n + 1))):
            if mark and sizes[j] < 0.0018 * a.size and mark[0] < cx < mark[2] and mark[1] < cy < mark[3]:
                ok[j] = False
        keep = np.isin(lab, np.nonzero(ok)[0] + 1)
        a = np.where(ndi.binary_dilation(keep, iterations=3), a, 0)
    h = round(w * rgb.shape[0] / rgb.shape[1] / 2) * 2
    col = Image.fromarray(rgb.round().astype(np.uint8)).resize((w, h), Image.LANCZOS)
    al = Image.fromarray((a * 255).round().astype(np.uint8)).resize((w, h), Image.LANCZOS)
    st = Image.new("RGB", (w, h * 2))
    st.paste(col, (0, 0))
    st.paste(al.convert("RGB"), (0, h))
    p = os.path.join(t, f"s{i:04d}.png")
    st.save(p, compress_level=1)
    return p


def film(args):
    start = float(opt(args, "--start", 0))
    dur = opt(args, "--dur")
    w = int(opt(args, "--w", 960))
    fps = int(opt(args, "--fps", 24))
    crop = opt(args, "--crop")
    ping = opt(args, "--pingpong", False, flag=True)
    crf = opt(args, "--crf", "24")
    spill = opt(args, "--despill", False, flag=True)
    poster_at = float(opt(args, "--poster", 0))
    src, name = args
    with tempfile.TemporaryDirectory() as t:
        vf = f"fps={fps}"
        mark = [1120, 560, 1200, 640]
        if crop:
            x, y, cw, ch = crop.split(",")
            mark = [mark[0] - int(x), mark[1] - int(y), mark[2] - int(x), mark[3] - int(y)]
            vf = f"crop={cw}:{ch}:{x}:{y}," + vf
        cmd = ["ffmpeg", "-v", "error", "-ss", str(start), "-i", src]
        if dur:
            cmd += ["-t", dur]
        subprocess.run(cmd + ["-vf", vf, os.path.join(t, "f%04d.png")], check=True)
        files = sorted(glob.glob(os.path.join(t, "f*.png")))
        key = border_key(np.asarray(Image.open(files[0]).convert("RGB")).astype(np.float32))
        from concurrent.futures import ProcessPoolExecutor

        with ProcessPoolExecutor(max_workers=min(8, os.cpu_count() or 4)) as ex:
            seq = list(ex.map(_film_frame, [(i, f, w, t, key, spill, mark) for i, f in enumerate(files)]))
        with Image.open(seq[min(len(seq) - 1, int(poster_at * fps))]) as st:
            h = st.height // 2
            post = st.crop((0, 0, w, h)).convert("RGBA")
            post.putalpha(st.crop((0, h, w, h * 2)).convert("L"))
            out = os.path.join(FILMS, name + ".webp")
            os.makedirs(os.path.dirname(out), exist_ok=True)
            post.save(out, "WEBP", quality=84, alpha_quality=94, method=6)
        if ping:
            seq = seq + seq[-2:0:-1]
        lst = os.path.join(t, "l.txt")
        with open(lst, "w") as fh:
            for p in seq:
                fh.write(f"file '{p.replace(os.sep, '/')}'\nduration {1 / fps}\n")
        out = os.path.join(FILMS, name + ".mp4")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-fps_mode", "cfr", "-r", str(fps), "-c:v", "libx264", "-crf", crf,
             "-preset", "slow", "-pix_fmt", "yuv420p", "-tune", "animation", "-movflags", "+faststart", "-an", out],
            check=True,
        )
        print(f"  {name}.mp4 {w}x{h} {len(seq)}f {os.path.getsize(out) // 1024} KB key={key[1]}")


def manifest():
    arts, films = {}, {}
    for p in sorted(glob.glob(os.path.join(ART, "**", "*.webp"), recursive=True)):
        n = os.path.relpath(p, ART).replace(os.sep, "/")[:-5]
        with Image.open(p) as im:
            arts[n] = dict(src=f"/images/pop/{n}.webp", w=im.width, h=im.height)
    for p in sorted(glob.glob(os.path.join(FILMS, "**", "*.mp4"), recursive=True)):
        n = os.path.relpath(p, FILMS).replace(os.sep, "/")[:-4]
        with Image.open(p[:-4] + ".webp") as im:
            films[n] = dict(src=f"/films/{n}.mp4", poster=f"/films/{n}.webp", w=im.width, h=im.height)

    def obj(d):
        rows = []
        for k, v in d.items():
            inner = ", ".join(f"{kk}: {json.dumps(vv)}".replace('"', "'") for kk, vv in v.items())
            rows.append(f"  '{k}': {{ {inner} }},")
        return "{\n" + "\n".join(rows) + "\n}" if rows else "{}"

    out = os.path.join(ROOT, "src", "data", "pop-art.generated.ts")
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write("/* Written by scripts/pop_mask.py manifest. Do not edit by hand. */\n")
        fh.write(f"export const popArt = {obj(arts)} as const;\n")
        fh.write(f"export const popFilms = {obj(films)} as const;\n")
        fh.write("export type PopArtName = keyof typeof popArt;\nexport type PopFilmName = keyof typeof popFilms;\n")
    print(f"manifest: {len(arts)} stills, {len(films)} films")


if __name__ == "__main__":
    cmd, rest = sys.argv[1], sys.argv[2:]
    {"still": lambda: still(rest), "film": lambda: film(rest), "manifest": manifest}[cmd]()
