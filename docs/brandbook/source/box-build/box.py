"""Shubh's foil box, redrawn to the measurements of his dieline picture (1 unit = 1 px of dieline-full.png, 4.331 per mm), in three colourways."""
import math, re, sys, os
from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen; from fontTools.pens.boundsPen import BoundsPen; from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb
from oldkit import logo, star, LW, LH
import itertools; _id=itertools.count()
HERE=os.path.dirname(os.path.abspath(__file__)); F=lambda n: f"{HERE}/fonts/{n}"
for src,axes,dst in (("Bric.ttf",dict(opsz=96,wght=800,wdth=100),"BricX.ttf"),("Bric.ttf",dict(opsz=14,wght=700,wdth=100),"BricS.ttf"),("BigS.ttf",None,"BigX.ttf")):
    if not os.path.exists(F(dst)): f=TTFont(F(src)); f=inst(f,axes or {a.axisTag:(a.maxValue if a.axisTag=="wght" else 72) for a in f["fvar"].axes}); f.save(F(dst))
_c={}
def ft(n):
    if n not in _c: t=TTFont(F(n)); _c[n]=(t,t.getGlyphSet(),hb.Font(hb.Face(open(F(n),"rb").read())),t["head"].unitsPerEm)
    return _c[n]
def shape(n,t,ls=0):
    f,gs,h,u=ft(n); b=hb.Buffer(); b.add_str(t); b.guess_segment_properties(); hb.shape(h,b); x=0; o=[]
    for g,p in zip(b.glyph_infos,b.glyph_positions): o.append((f.getGlyphName(g.codepoint),x+p.x_offset,p.y_offset)); x+=p.x_advance+ls*u
    return o,x-ls*u
def tx(n,t,x,y,s,c,al="l",sx=1,ls=0,fitw=None,raw=False):
    """one line of type as outlines; x is the ink edge, y the baseline"""
    f,gs,h,u=ft(n); g,w=shape(n,t,ls); bp=BoundsPen(gs)
    for a,X,Y in g: gs[a].draw(TransformPen(bp,(1,0,0,1,X,Y)))
    x0,_,x1,_=bp.bounds; k=s/u
    if fitw: sx=fitw/((x1-x0)*k)
    W=(x1-x0)*k*sx; ox=x-x0*k*sx-{"l":0,"c":W/2,"r":W}[al]; o=""
    for a,X,Y in g: p=SVGPathPen(gs); gs[a].draw(p); d=p.getCommands(); o+=f'<path transform="translate({ox+X*k*sx:.2f},{y-Y*k:.2f}) scale({k*sx:.5f},{-k:.5f})" d="{d}" fill="{c}"/>' if d else ""
    return o if not raw else (o,W)
BX,BS,BG="BricX.ttf","BricS.ttf","BigX.ttf"; AR="Lal.ttf"; PB="PopB.ttf"
YEL,SKY,NAVY,RED,CREAM,WHITE="#F9D015","#9FE0F4","#2E368F","#EC2027","#FFFBE2","#FFFFFF"
rect=lambda x,y,w,h,c,r=0,e="": f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" {e}/>'
PW,PH,LIP=1342.6,199.2,80
def wave(x0,x1,y,s,base,fill,ln,ph=9.0,P=36.7):
    """his scallop band: flat colour, thick arched line, sharp cusps. s=1 hangs from the top edge, s=-1 stands on the bottom one"""
    N=10; n0=math.floor((x0-ph)/P); n1=math.ceil((x1-ph)/P); xs=[ph+(n0+i/N)*P for i in range((n1-n0)*N+1)]; h=lambda x,t,c: y+s*(c-(c-t)*abs(math.sin(math.pi*(x-ph)/P))**.86)
    U=[(x,h(x,6.6,17.2)) for x in xs]; L=[(x,h(x,12.0,23.0)) for x in xs]; j=lambda q: "L".join(f"{a:.2f},{b:.2f}" for a,b in q)
    return f'<path d="M{j(U)}L{j(L[::-1])}Z" fill="{ln}"/><path d="M{xs[0]},{base}L{j(U)}L{xs[-1]},{base}Z" fill="{fill}"/>'
def scallop(x,y,w,h,r,c):
    """plaque with outward bumps, as on his top panel"""
    nx,ny=round(w/(2*r)),round(h/(2*r)); rx,ry=w/nx/2,h/ny/2; d=f"M{x},{y}"+f"a{rx},{r*.62} 0 0 1 {2*rx},0"*nx+f"a{r*.62},{ry} 0 0 1 0,{2*ry}"*ny+f"a{rx},{r*.62} 0 0 1 {-2*rx},0"*nx+f"a{r*.62},{ry} 0 0 1 0,{-2*ry}"*ny+"Z"; return f'<path d="{d}" fill="{c}"/>'
def rosette(cx,cy,r,c,n=18):
    p=[(cx+r*math.cos(2*math.pi*i/n-math.pi/2),cy+r*math.sin(2*math.pi*i/n-math.pi/2)) for i in range(n)]; R=r*math.sin(math.pi/n)*1.06; return f'<path d="M{p[0][0]:.2f},{p[0][1]:.2f}'+"".join(f"A{R:.2f},{R:.2f} 0 0 1 {p[(i+1)%n][0]:.2f},{p[(i+1)%n][1]:.2f}" for i in range(n))+f'Z" fill="{c}"/>'
def oval(cx,cy,q,n):
    rx,ry=87,40.5; o=f'<ellipse rx="{rx}" ry="{ry}" fill="{q["oval"]}"/>'; t="MADE WITH LOVE  •  HIGHEST QUALITY PROMISED  •  "*2; f,gs,h,u=ft(PB); a,b=rx*.9,ry*.8; N=720; P=[(a*math.cos(2*math.pi*i/N-math.pi),b*math.sin(2*math.pi*i/N-math.pi)) for i in range(N+1)]; L=[0]
    for i in range(N): L.append(L[-1]+math.dist(P[i],P[i+1]))
    g,w=shape(PB,t); s=5.9; k=s/u; sp=(L[-1]-w*k)/len(g); j=0; adv=[g[i+1][1]-g[i][1] if i+1<len(g) else w-g[i][1] for i in range(len(g))]
    for i,(nm,X,Y) in enumerate(g):
        m=(X+adv[i]/2)*k+sp*(i+.5)
        while j<N-1 and L[j+1]<m: j+=1
        t_=(m-L[j])/(L[j+1]-L[j]); x=P[j][0]+(P[j+1][0]-P[j][0])*t_; y=P[j][1]+(P[j+1][1]-P[j][1])*t_; A=math.degrees(math.atan2(P[j+1][1]-P[j][1],P[j+1][0]-P[j][0])); p=SVGPathPen(gs); gs[nm].draw(p); d=p.getCommands()
        if d: o+=f'<path transform="translate({x:.2f},{y:.2f}) rotate({A:.1f}) scale({k:.5f},{-k:.5f}) translate({-adv[i]/2:.1f},-330)" d="{d}" fill="{q["onum"]}"/>'
    nw={2:64,3:71}[len(n)]; off=-18; big=lambda dx,dy,c: tx(BG,n,dx,18.5+dy,49,c,"c",fitw=nw)
    o+=big(off+2.8,2.4,q["osh"])+big(off,0,q["onum"]); X=off+nw/2+7; o+=tx(BG,"M",X,1.2,25,q["onum"],fitw=24)+tx(BG,"LONG",X,18.5,19,q["onum"],fitw=24)
    return f'<g transform="translate({cx},{cy}) rotate(-8)">{o}</g>'
def lead(q,n):
    """upright logo, title with the hard shadow, tilted oval"""
    w=136; h=LH/LW*w; o=f'<g transform="translate(17.5,{99.2+w/2:.2f}) rotate(-90)">{logo(0,0,w,WHITE,28)}</g>'
    for dx,dy,c in ((6.2,2.4,q["tsh"]),(0,0,q["title"])): o+=tx(BX,"Aluminium",145+dx,77.7+dy,68.4,c,fitw=325)+tx(BX,"foil",145+dx,160.2+dy,99.5,c,fitw=138)
    return o+oval(391.7,130.7,q,n)
def arw(x,y,s,c,cn,al="r"):
    """Arabic for '30 cm wide', set right to left in three runs so the digits stay 30"""
    g=s*.2; a,w1=tx(AR,"عرض",0,y,s,c,raw=True); b,w2=tx(BX,"30",0,y,s*.86,cn,raw=True); e,w3=tx(AR,"سم",0,y,s,c,raw=True); x0=x-(w1+w2+w3+2*g) if al=="r" else x
    return f'<g transform="translate({x0:.2f},0)">{e}</g><g transform="translate({x0+w3+g:.2f},0)">{b}</g><g transform="translate({x0+w3+w2+2*g:.2f},0)">{a}</g>'
def facts(x,y,h,c,n,cstar=None):
    s=h/.72; a,w1=tx(BG,"30 CM",x,y+h,s,c,raw=True); b,w2=tx(BG,"WIDE",x,y+h*2.18,s,c,fitw=w1,raw=True); X=x+w1+h*1.5; e,w3=tx(BG,n+" M",X,y+h,s,c,raw=True); g=tx(BG,"LONG",X,y+h*2.18,s,c,fitw=max(w3,h*1.75)); return a+b+star(x+w1+h*.75,y+h*1.12,h*.86,cstar or c)+e+g
def front(q,W=PW):
    D=W-PW; f=D*.42; n=q["n"]; bx=820+f; o=rect(0,0,W,PH,q["field"])+rect(bx,0,W-bx,PH,q["pair"])+wave(0,W,0,1,-2,q["pair"],q["line"])+wave(0,W,PH,-1,PH+2,q["pair"],q["line"])+lead(q,n)
    o+=food(q,f); x=1060+f+D*.25; T=q["on_pair"]; o+=tx(AR,"ورق ألمنيوم",x,57.5,34,T,"r")+rect(x+17,37,1.6,41,T)+facts(x+36,37,18.4,T,n,q["acc"])
    a,w1=tx(BX,"عرض" if False else "",0,0,1,T,raw=True) if False else ("",0); o+=arw(x,81,19,T,q["acc"])
    s=20.5; a,w1=tx(BX,q["tag"][0],1002+f+D*.25,157.5,s,T,raw=True); b,w2=tx(BX,q["tag"][1],1002+f+D*.25+w1+6,157.5,s,q["acc"],raw=True); return o+a+b+f'<path d="M{1002+f+D*.25},165.6L{1002+f+D*.25+w1+w2+16},164.6L{1002+f+D*.25+w1+w2+15},167.4L{1002+f+D*.25},168.8Z" fill="{q["under"]}"/>'
def food(q,f=0):
    from PIL import Image; n,x,y,k=q["art"]; a,b=Image.open(f"{HERE}/boxart/{n}").size; i=f"fb{next(_id)}"; return f'<defs><clipPath id="{i}"><rect x="0" y="0" width="4000" height="{PH}"/></clipPath></defs><g clip-path="url(#{i})"><image href="boxart/{n}" x="{x+f}" y="{y}" width="{a*k:.2f}" height="{b*k:.2f}"/></g>'
def top(q,W=PW):
    D=W-PW; n=q["n"]; o=rect(0,0,W,PH,q["field"])+wave(0,W,0,1,-2,q["pair"],q["line"])+wave(0,W,PH,-1,PH+2,q["pair"],q["line"])+lead(q,n); x=655+D*.35; w=634+D*.6; p1,p2=q["ptxt"]
    o+=scallop(x+6,40+4.5,w,120,11.4,q["psh"])+scallop(x,40,w,120,11.4,q["plq"])+f'<rect x="{x+8}" y="48" width="{w-16}" height="104" rx="7" fill="none" stroke="{p2}" stroke-width="1.3" stroke-dasharray="4.6 2.9"/>'
    o+=tx(PB,"SINCE 1997",x+31,67,8.2,p2,ls=.24)+star(x+113,64.2,7,q["acc3"])+tx(PB,"MADE IN UAE",x+123,67,8.2,p2,ls=.24)+tx(BX,"Light metal.",x+28,102.5,34,p1)+tx(BX,"Heavy duty.",x+28,136,34,p2)
    X=x+331+D*.12; o+="".join(star(X,y,14,c) for y,c in zip((74,100,126),(p2,p1,q["acc3"]))); X+=32; o+=facts(X,60,18,p2,n,q["acc3"])+"".join(f'<circle cx="{X+i*4.4:.1f}" cy="114" r=".9" fill="{p1}"/>' for i in range(int((x+w-38-X)/4.4)))+arw(X,138,17,p2,p1,"l")+tx(AR,"ورق ألمنيوم",x+w-38,138,25,p1,"r"); return o
def end(q):
    c=PH/2; e=q["end"]; o=rect(0,0,PH,PH,e[0])+rosette(c+3.5,c+3.5,78,e[2])+rosette(c,c,78,e[1])+f'<circle cx="{c}" cy="{c}" r="64" fill="none" stroke="{e[3]}" stroke-width="1.5" stroke-dasharray=".1 4.02" stroke-linecap="round"/>'; n=q["n"]; s=82 if len(n)<3 else 64; y=c+9
    o+=tx(BX,n,c+2.6,y+2.4,s,e[4],"c")+tx(BX,n,c,y,s,e[3],"c")+tx("Bebas.ttf","METRES LONG",c,c+29.5,16.5,e[3],"c",ls=.12)+rect(c-40,c+36,80,18,e[3],9)+tx("Bebas.ttf","30 CM WIDE",c,c+49.8,13.5,e[1],"c",ls=.09); return o+"".join(star(c+a*82,c+b_*82,10,e[5]) for a in (-1,1) for b_ in (-1,1))
def seal(q,cx,cy,r):
    """his scalloped end seal on its own, as a sticker"""
    k=r/90; c=PH/2; g=end(q); return f'<g transform="translate({cx-c*k:.1f},{cy-c*k:.1f}) scale({k:.4f})">{g[g.index("<path"):g.rindex(star(c-82,c-82,10,q["end"][5]))]}</g>'
def lip(q,W=PW,h=LIP):
    a,b,cs=q["lip"]; y=h/2; o=rect(0,0,W,h,a); X=[W/2-104,W/2,W/2+104]
    for t,x in zip(("WRAP","COOK","STORE"),X): o+=tx(PB,t,x,y+4.6,12.6,b,"c",ls=.34)
    o+=star(W/2-52,y,11,cs[0])+star(W/2+52,y,11,cs[1]); return o+rect(62,y-.9,W/2-150-62,1.8,b)+rect(W/2+150,y-.9,W/2-150-62,1.8,b)+star(47,y,10,b)+star(W-47,y,10,b)
SH=("art-shawarma.png",628,-69,1/6); FI=("art-fish.png",628,-69,1/6)
CH=("art-chicken-yellow.png",624,-60,.1575)
Q=[dict(n="12",field=YEL,pair=SKY,line=NAVY,title=NAVY,tsh=SKY,oval=SKY,onum=NAVY,osh=WHITE,plq=NAVY,ptxt=(WHITE,YEL),psh=SKY,acc3=RED,on_pair=NAVY,acc=RED,under=WHITE,tag=("Shawarma’s","best friend."),art=SH,end=(NAVY,YEL,RED,NAVY,SKY,WHITE),lip=(NAVY,YEL,(RED,WHITE))),
   dict(n="30",field=NAVY,pair=YEL,line=RED,title=YEL,tsh=RED,oval=YEL,onum=NAVY,osh=SKY,plq=YEL,ptxt=(NAVY,RED),psh=RED,acc3=NAVY,on_pair=NAVY,acc=RED,under=WHITE,tag=("Fish night,","sorted."),art=FI,end=(NAVY,YEL,RED,NAVY,SKY,WHITE),lip=(YEL,NAVY,(RED,NAVY))),
   dict(n="100",field=RED,pair=SKY,line=NAVY,title=YEL,tsh=NAVY,oval=YEL,onum=NAVY,osh=SKY,plq=NAVY,ptxt=(WHITE,YEL),psh=YEL,acc3=RED,on_pair=NAVY,acc=RED,under=WHITE,tag=("Built for","the big trays."),art=CH,end=(NAVY,YEL,RED,NAVY,SKY,WHITE),lip=(NAVY,YEL,(RED,WHITE)))]
ORIG=dict(Q[0],n="75",field=SKY,pair=YEL,title=YEL,tsh=NAVY,oval=YEL,osh=SKY,psh=YEL,art=SH)
def png(name,inner,w,h,k):
    import weasyprint, subprocess; svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{inner}</svg>'
    weasyprint.HTML(string=f"<style>@page{{size:{w}px {h}px;margin:0}}body{{margin:0}}svg{{display:block}}</style>{svg}",base_url=HERE+"/").write_pdf(f"packs/{name}.pdf"); subprocess.run(["pdftoppm","-r",str(96*k),"-png","-singlefile",f"packs/{name}.pdf",f"packs/{name}"])
if __name__=="__main__":
    from concurrent.futures import ProcessPoolExecutor as P; os.makedirs("packs",exist_ok=True); J=[]
    for q in Q: J+=[(f"front-{q['n']}",front(q),PW,PH,3),(f"top-{q['n']}",top(q),PW,PH,3),(f"end-{q['n']}",end(q),PH,PH,3),(f"lip-{q['n']}",lip(q),PW,LIP,3)]
    J+=[("ofront-100",front(Q[2],1690),1690,PH,3),("otop-100",top(Q[2],1300),1300,PH,3),("wfront-30",front(Q[1],1990),1990,PH,2.4),("wtop-30",top(Q[1],1990),1990,PH,2.4),("orig-front",front(ORIG),PW,PH,3),("orig-top",top(ORIG),PW,PH,3)]
    with P(4) as e: list(e.map(png,*zip(*J)))
    from PIL import Image
    s=Image.new("RGB",(1980,1960),"#999"); O=Image.open("/mnt/project-files/silverpot-demo/brandbook/mixed/foil-boxes/shubh-original/dieline-full.png").convert("RGB")
    s.paste(O.crop((243,823,1585,1022)).resize((1680,249),Image.LANCZOS),(5,5)); s.paste(Image.open("packs/orig-front.png").convert("RGB").resize((1680,249),Image.LANCZOS),(5,259))
    for i,q in enumerate(Q):
        y=530+i*480; s.paste(Image.open(f"packs/top-{q['n']}.png").convert("RGB").resize((1500,223),Image.LANCZOS),(5,y)); s.paste(Image.open(f"packs/front-{q['n']}.png").convert("RGB").resize((1500,223),Image.LANCZOS),(5,y+226)); s.paste(Image.open(f"packs/end-{q['n']}.png").convert("RGB").resize((330,330),Image.LANCZOS),(1530,y)); s.paste(Image.open(f"packs/lip-{q['n']}.png").convert("RGB").resize((450,27),Image.LANCZOS),(1515,y+350))
    s.save("packs.png")
