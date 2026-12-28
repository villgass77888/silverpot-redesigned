"""Foil box art for 12, 30 and 100 m: front, lid and end. 4 units = 1 mm on a 310 x 46 x 46 mm box. Vector SVG groups."""
from draw import *
from fontTools.ttLib import TTFont
PW, PH, LIP = 1240, 184, 44
PK = [dict(n="12", body=YEL, lid=NAVY, c=NAVY, a=RED, lc=CREAM, la=YEL, use="for leftovers.", big=[("S", "See you"), ("G", "TOMORROW.")], man="home", mw=262, mx=968, my=47, end=(NAVY, RED)),
      dict(n="30", body=NAVY, lid=YEL, c=CREAM, a=YEL, lc=NAVY, la=RED, use="for the family.", big=[("G", "DINNER"), ("S", "can wait.")], man="cloud-kitchens", mw=268, mx=960, my=48, end=(YEL, CREAM)),
      dict(n="100", body=RED, lid=NAVY, c=CREAM, a=YEL, lc=CREAM, la=YEL, use="for the wedding.", big=[("G", "SAVE ME"), ("S", "a plate.")], man="caterers", mw=250, mx=978, my=50, end=(YEL, CREAM))]
AR = "ورق ألمنيوم"
def ar(x1, y, s, c, t=AR):
    """Arabic, shaped by HarfBuzz and drawn as outlines so it can never fall apart. Right edge at x1."""
    import uharfbuzz as hb; from fontTools.pens.svgPathPen import SVGPathPen
    f = TTFont(f"{HERE}/fonts/L.ttf"); gs = f.getGlyphSet(); u = f["head"].unitsPerEm; b = hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hf = hb.Font(hb.Face(open(f"{HERE}/fonts/L.ttf", "rb").read())); hb.shape(hf, b)
    k = s/u; w = sum(q.x_advance for q in b.glyph_positions)*k; X = x1-w; o = ""
    for g, q in zip(b.glyph_infos, b.glyph_positions):
        pen = SVGPathPen(gs); gs[f.getGlyphName(g.codepoint)].draw(pen); o += f'<path transform="translate({X+q.x_offset*k:.2f},{y-q.y_offset*k:.2f}) scale({k:.5f},{-k:.5f})" d="{pen.getCommands()}" fill="{c}"/>'; X += q.x_advance*k
    return o
def lip(p, y=0, h=LIP, teeth=True, PW=PW):
    o = (zig(0, PW, y+h-9, p["lid"], y, round(PW/20), 9) if teeth else rect(0, y, PW, h, p["lid"])); c, a = p["lc"], p["la"]; ty = y+(h-9 if teeth else h)/2
    r = fit([J(G("WRAP"))], PW/2-255, ty-8, 120, 16, c); o += ink(r); o += ink(fit([J(G("COOK"))], PW/2-60, ty-8, 120, 16, c)) + ink(fit([J(G("STORE"))], PW/2+135, ty-8, 120, 16, c))
    o += star(PW/2-97, ty, 20, a) + star(PW/2+97, ty, 20, a) + rect(34, ty-1, PW/2-255-60, 2, a) + rect(PW/2+255+26, ty-1, PW/2-255-60, 2, a); return o
def body(p, PW=PW):
    dx = PW-1240
    a, b = Image.open(f"{HERE}/assets/people-{p['man']}.png").size; y0 = LIP; o = rect(0, 0, PW, PH, p["body"]) + logo(34, y0+20, 148, CREAM, 22)
    r = fit([J(G(p["n"]), I("m", p["a"]), sp=.1)], 218, y0+22, 300 if p["n"] == "100" else 258, 98, p["c"], al="left"); o += ink(r); x = max(q[0] for z in r for P in pts(z) for q in P)+36; x1 = 946
    o += ink(fit([dict(size=20, runs=[("X", "Aluminium foil", p["c"], 1)])], x, y0+30, 330, 22, p["c"], al="left")) + (ar(x1, y0+52, 40, p["c"]) if not dx else ar(1520, y0+98, 88, p["c"])) + ink(fit([J(I(p["use"], p["a"]))], x-3, y0+64, x1-x+3, 58, p["a"], al="left"))
    return o + clip(rect(0, 0, PW, PH, "#000"), pic(f"people-{p['man']}.png", p["mx"]+dx, p["my"], p["mw"], p["mw"]*b/a))
def front(p, PW=PW): return clip(rect(0, 0, PW, PH, "#000"), body(p, PW) + lip(p, PW=PW))
def lid(p, PW=PW):
    dx = PW-1240; o = rect(0, 0, PW, PH, p["lid"]); (f1, t1), (f2, t2) = p["big"]; c1, c2 = (p["la"], p["lc"]) if f1 == "S" else (p["lc"], p["la"]); r = fit([dict(size=None, w=None, sp=.2, runs=[(f1, t1, c1, 1), (f2, t2, c2, 1)])], 40, 34, 850+dx*.75, 108, c1, al="left")
    o += ink(r, lambda x, y: (x, y+9*math.sin((x-40)/120))); q = fit([J(G(p["n"]), I("m"), sp=.1)], 1010+dx, 52, 190, 80, p["la"], al="right"); o += ink(q); xs = min(z[0] for g in q for P in pts(g) for z in P); return o + star(xs-50, 92, 54, p["lc"])
def end(p):
    c, a = p["end"]; return rect(0, 0, PH, PH, p["body"]) + ink(fit([J(G(p["n"]))], 26, 30, PH-52, 88, c)) + ink(fit([J(I("metres"))], 40, 128, PH-80, 32, a))
def svgdoc(inner, w, h, k): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*k}" height="{h*k}" viewBox="0 0 {w} {h}">{inner}</svg>'
if __name__ == "__main__":
    import weasyprint, subprocess; k = 2.5; css = "".join(f"@font-face{{font-family:F{a};src:url(fonts/{v})}}" for a, v in FONT.items())
    jobs = [(f"{n}-{p['n']}", fn(p), w, h) for p in PK for n, fn, w, h in (("front", front, PW, PH), ("body", body, PW, PH), ("lid", lid, PW, PH), ("lip", lambda q: rect(0, 0, PW, LIP, q["lid"])+lip(q, 0, LIP, False), PW, LIP), ("end", end, PH, PH))] + [("wfront-30", front(PK[1], 1840), 1840, PH), ("wlid-30", lid(PK[1], 1840), 1840, PH)]
    for name, inner, w, h in jobs:
        weasyprint.HTML(string=f"<style>@page{{size:{w}px {h}px;margin:0}}{css}body{{margin:0}}svg{{display:block}}</style>{svgdoc(inner, w, h, 1)}", base_url=HERE+"/").write_pdf(f"packs/{name}.pdf")
        subprocess.run(["pdftoppm", "-r", str(96*k), "-png", "-singlefile", f"packs/{name}.pdf", f"packs/{name}"])
    S_ = Image.new("RGB", (1900, 3*640), "#999")
    for i, p in enumerate(PK):
        for j, n in enumerate(("lid", "front")): S_.paste(Image.open(f"packs/{n}-{p['n']}.png").convert("RGB").resize((1550, 230), Image.LANCZOS), (10, 10+i*640+j*232))
        S_.paste(Image.open(f"packs/end-{p['n']}.png").convert("RGB").resize((230, 230), Image.LANCZOS), (1575, 242+i*640)); S_.paste(Image.open(f"packs/lip-{p['n']}.png").convert("RGB").resize((1550, 55)), (10, 490+i*640))
    S_.save("packs/sheet.png")
