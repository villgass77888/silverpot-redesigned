"""The three pieces of food art. Shawarma is Shubh's own, lifted from the box. Fish is drawn new round his foil and hand. Chicken is his site's platter art."""
import numpy as np, cv2, cairosvg, io, math
from PIL import Image
rng=np.random.default_rng(5); OR=(27,124,222)   # BGR orange cut-out
def flat(im,c,t): return np.abs(im.astype(int)-np.array(c)).max(2)<=t
def save(n,bgr,a): cv2.imwrite(n,np.dstack([np.clip(bgr,0,255),np.clip(a,0,255)]).astype(np.uint8))
def big(m): n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8)); return l==1+np.argmax(s[1:,4])
def over(dst,src,a): a=a[...,None].astype(np.float32)/255 if a.max()>1 else a[...,None].astype(np.float32); return dst*(1-a)+src*a
# ---- shawarma
raw=cv2.imread('comp_raw.png'); H,W=raw.shape[:2]
sky,yel,nav=(244,224,159),(19,209,250),(133,55,42)
for nm,p in (('sky',(300,20)),('yel',(300,600)),): print(nm,raw[p])
sky=tuple(int(v) for v in raw[300,20]); yel=tuple(int(v) for v in raw[300,600])
wh=flat(raw,(255,255,255),40); wh[112:560]=False; raw[95:112,:46]=255; wh[95:112,:46]=True; wh[95:112,300:]=True
bgm=flat(raw,sky,26)|flat(raw,yel,13)|flat(raw,nav,46)|wh
bgm=cv2.morphologyEx(bgm.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)))
seed=np.zeros((H+2,W+2),np.uint8); f=bgm.copy(); out=np.zeros_like(f)
for p in [(5,5),(W-5,5),(5,H-5),(W-5,H-5),(5,300),(W-5,400),(5,110),(W-5,170),(5,545),(W-5,545)]:
    if f[p[1],p[0]]==1: cv2.floodFill(f,seed,p,2)
fg=big(f!=2); fg=cv2.morphologyEx(fg.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))); fg=big(fg).astype(np.uint8); fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((5,5)))
K=3; up=lambda i,m=cv2.INTER_CUBIC: cv2.resize(i,None,fx=K,fy=K,interpolation=m)
# his own full-size art, on black: flood the black away, then lay it exactly where it sits on his box
hi=cv2.imread('/mnt/project-files/silverpot-demo/brandbook/mixed/foil-boxes/shubh-original/hi-shawarma-art.jpg'); hh0,hw0=hi.shape[:2]
z=(hi.max(2)<26).astype(np.uint8); z=cv2.copyMakeBorder(z,1,1,1,1,cv2.BORDER_CONSTANT,value=1); sd=np.zeros((hh0+4,hw0+4),np.uint8); cv2.floodFill(z,sd,(0,0),2)
for p in [(1300,1615),(925,1735),(880,1580),(948,1745),(1290,1600),(900,1560)]:
    if z[p[1]+1,p[0]+1]==1: cv2.floodFill(z,sd,(p[0]+1,p[1]+1),2)
hm=big(z[1:-1,1:-1]!=2).astype(np.uint8); hm&=(cv2.dilate(cv2.morphologyEx((hi.max(2)<22).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5))),np.ones((5,5)))==0).astype(np.uint8); hm=cv2.erode(hm,np.ones((3,3))); inner=cv2.erode(hm,np.ones((5,5))).astype(np.float32); hf=hi.astype(np.float32)
w3=cv2.GaussianBlur(inner,(0,0),4)[...,None]; ext=cv2.GaussianBlur(hf*inner[...,None],(0,0),4)/np.maximum(w3,1e-3); hf=np.where(inner[...,None]>0,hf,np.where(w3>.004,ext,hf))   # no black fringe
si=cv2.SIFT_create(9000); k1,d1=si.detectAndCompute(hi,hm*255); k2,d2=si.detectAndCompute(up(raw),None); mm=[p for p,q in cv2.BFMatcher().knnMatch(d1,d2,k=2) if p.distance<.72*q.distance]
Mh,il=cv2.estimateAffinePartial2D(np.float32([k1[i.queryIdx].pt for i in mm]),np.float32([k2[i.trainIdx].pt for i in mm]),ransacReprojThreshold=4); print('fit',len(mm),int(il.sum()),Mh.round(3).tolist())
sz=(W*K,H*K); sharp=cv2.warpAffine(hf,Mh,sz,flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); a=np.clip((cv2.GaussianBlur(cv2.warpAffine(hm.astype(np.float32),Mh,sz,flags=cv2.INTER_LINEAR),(0,0),1.1)-.5)*3+.5,0,1)*255
bk=cv2.GaussianBlur(up((fg*255).astype(np.uint8)).astype(np.float32),(0,0),6); bk=np.clip((bk-138)*6,0,255); A=sharp
back=np.zeros((H*K,W*K,3),np.float32); back[:]=OR; save('art-shawarma.png',over(back,sharp,a),np.maximum(bk,a))
S=K/2.; pt=lambda P: np.array([[x*S,y*S] for x,y in P],np.float32)
def pmask(P,shape,blur=.9): z=np.zeros(shape,np.uint8); cv2.fillPoly(z,[np.round(np.array(P)*16).astype(np.int32)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(z,(0,0),blur)
def rough(im,amp=1.7,s=2.2):
    h,w=im.shape[:2]; d=[cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),s) for _ in (0,1)]; d=[x/x.std()*amp for x in d]; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); return cv2.remap(im,xx+d[0],yy+d[1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def svg(s,w,h): return cv2.cvtColor(np.array(Image.open(io.BytesIO(cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">{s}</svg>'.encode()))).convert('RGBA')),cv2.COLOR_RGBA2BGRA).astype(np.float32)
def gouache(l,k=1.0):
    """paper grain and dry-brush tone on flat vector shapes, like his textured art"""
    h,w=l.shape[:2]; n=rng.normal(0,1,(h,w)).astype(np.float32); a_=cv2.GaussianBlur(n,(0,0),1.3); b_=cv2.GaussianBlur(n,(0,0),26); l=rough(l); l[...,:3]+=(k*(a_/a_.std()*4.2+b_/b_.std()*5))[...,None]; return l
def sticker(mask,dx,dy,r,left_only=None):
    """his loose orange cut-out: the silhouette, fattened, shifted and hand-cut"""
    m=cv2.dilate((mask>120).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))); M=np.float32([[1,0,dx],[0,1,dy]]); m=cv2.warpAffine(m,M,(mask.shape[1],mask.shape[0])); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
    if left_only is not None: m=m&(left_only>120)
    m=(cv2.GaussianBlur(m.astype(np.float32),(0,0),9)>.5).astype(np.float32); m=rough(m,7,26); return np.clip((cv2.GaussianBlur(m,(0,0),1.6)-.5)*3+.5,0,1)*255
# ---- fish, in his foil and his hand
h,w=A.shape[:2]; edge=[(462,232),(500,262),(538,302),(562,336),(584,384),(598,440),(610,520),(600,568),(574,602),(552,655),(520,682),(484,704),(455,747),(424,777),(372,791)]
foil=pmask([*pt(edge),*pt([(420,822),(560,835),(618,832),(618,900),(690,970),(770,972),(778,1020),(830,1060),(838,1118),(900,1230),(1220,1230),(1400,900),(1400,600),(800,300)])],(h,w)); hand=a*(foil/255.)
hand=np.where(big(hand>60),hand,0).astype(np.float32)
def lemon(x,y,r,rot=0):
    s=f'<g transform="translate({x},{y}) rotate({rot})"><circle r="{r}" fill="#F7B70B"/><circle r="{r*.88}" fill="#FFF1B0"/>'
    for i in range(8): t=math.radians(i*45+4); t2=math.radians(i*45+41); R1=r*.79; s+=f'<path d="M{r*.1*math.cos((t+t2)/2):.1f},{r*.1*math.sin((t+t2)/2):.1f}L{R1*math.cos(t):.1f},{R1*math.sin(t):.1f}A{R1},{R1} 0 0 1 {R1*math.cos(t2):.1f},{R1*math.sin(t2):.1f}Z" fill="#FFD63A" stroke="#FFD63A" stroke-width="{r*.05}" stroke-linejoin="round"/>'
    return s+'</g>'
def dill(x,y,rot,sc=1,c="#24481F",c2="#3C7A35"):
    s=f'<g transform="translate({x},{y}) rotate({rot}) scale({sc})" stroke-linecap="round" fill="none"><path d="M0,0Q60,-14 150,0" stroke="{c}" stroke-width="9"/>'
    for i in range(7): xx=22+i*19; L=52-i*4.5; s+="".join(f'<path d="M{xx},{-6}q{L*.45},{q*L*.35} {L*.75},{q*L}" stroke="{c if i%2 else c2}" stroke-width="8"/>' for q in (-1,1))
    return s+'</g>'
def leaf(x,y,rot,L=120): return f'<g transform="translate({x},{y}) rotate({rot})"><path d="M0,0C{L*.2},{-L*.42} {L*.75},{-L*.4} {L},0C{L*.75},{L*.36} {L*.2},{L*.36} 0,0Z" fill="#24421D"/><path d="M{L*.22},0Q{L*.5},{-L*.05} {L*.76},0" stroke="#3A7433" stroke-width="7" fill="none" stroke-linecap="round"/></g>'
F=f'''<g transform="translate({560*S},{545*S}) rotate(19) scale({S})">
{leaf(-120,-205,-128,150)}{leaf(-300,150,140,150)}{leaf(-20,-230,-70,130)}
{lemon(-215,-178,104,10)}{lemon(-60,-222,100,30)}{lemon(-170,196,108,50)}
<g transform="translate(-20,236)"><circle r="92" fill="#F4512C"/><circle r="70" fill="#DB2A1E"/><circle r="34" fill="#F4512C"/>{"".join(f'<circle cx="{54*math.cos(i*.7):.0f}" cy="{54*math.sin(i*.7):.0f}" r="7" fill="#FFB24A"/>' for i in range(9))}</g>
{dill(-60,-205,-150,1.15)}{dill(-250,195,160,1.1)}
<path d="M-170,-176C-120,-262 -10,-280 90,-250L110,-150L-150,-140Z" fill="#E8702A"/>{"".join(f'<path d="M{-128+i*42},{-222-i*9}L{-112+i*42},-160" stroke="#B9441B" stroke-width="9" stroke-linecap="round"/>' for i in range(5))}
<path d="M190,-196C-20,-222 -200,-196 -318,-118C-400,-66 -446,-30 -470,2C-476,14 -466,24 -446,26C-452,40 -440,56 -410,72C-300,170 -110,216 190,204Z" fill="#7CC7C0"/>
<path d="M190,-196C-20,-222 -200,-196 -318,-118C-400,-66 -446,-30 -470,2C-380,-28 -300,-62 -200,-78C-60,-98 60,-92 190,-86Z" fill="#23707A"/>
<path d="M-446,26C-452,40 -440,56 -410,72C-300,170 -110,216 190,204L190,120C40,136 -120,118 -240,72C-310,46 -380,34 -446,26Z" fill="#FFF0C4"/>
<path d="M-214,-150C-160,-90 -154,40 -206,134" fill="none" stroke="#17525A" stroke-width="15" stroke-linecap="round"/><path d="M-250,-122C-214,-70 -210,20 -244,92" fill="none" stroke="#4FA39F" stroke-width="10" stroke-linecap="round"/>
<circle cx="-338" cy="-40" r="37" fill="#FFF7DF"/><circle cx="-343" cy="-38" r="20" fill="#14233A"/><circle cx="-351" cy="-46" r="6.5" fill="#FFF7DF"/>
<path d="M-464,16Q-420,30 -392,20" fill="none" stroke="#17525A" stroke-width="10" stroke-linecap="round"/>
{"".join(f'<path d="M{x},{-128}Q{x-44},{-20} {x-64},{92}" fill="none" stroke="#7B2A17" stroke-width="27" stroke-linecap="round"/><path d="M{x-1},{-112}Q{x-42},{-16} {x-60},{72}" fill="none" stroke="#E8702A" stroke-width="9" stroke-linecap="round"/>' for x in (-60,26,112))}
{"".join(f'<path d="M{x},{y}q-15,12 0,26" fill="none" stroke="#4FA39F" stroke-width="7" stroke-linecap="round"/>' for x,y in ((-132,-44),(-118,10),(-150,24),(-20,-56),(-34,-4),(66,-50),(52,6)))}
<path d="M-186,52C-150,40 -96,66 -70,118C-120,132 -170,110 -186,52Z" fill="#E8702A"/><path d="M-166,66L-104,110M-150,60L-92,100" stroke="#B9441B" stroke-width="7" stroke-linecap="round"/>
</g>'''
L=gouache(svg(F,w,h)); fa=L[...,3]; L[...,:3]=np.where(fa[...,None]>4,L[...,:3],0)
un=np.maximum(fa,hand); lim=pmask(pt([(-200,-200),(700,-200),(700,300),(1010,900),(1010,1400),(-200,1400)]),(h,w)); st=sticker(un,-34,26,22,lim)
img=np.zeros((h,w,3),np.float32); img[:]=OR; img+=(cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),1.1)*7)[...,None]; img=over(img,L[...,:3]*1.0,fa); img=over(img,sharp,hand); save('art-fish.png',img,np.maximum(np.maximum(st,fa),hand)*((np.arange(h)[:,None]<1203*S)))
# ---- roast chicken on the big foil tray, drawn in his flat gouache style and carried by his hand, twice
P=[(905,765),(985,800),(995,690),(1060,668),(1130,740),(1200,688),(1275,735),(1300,860),(1360,838),(1425,900),(1436,1000),(1436,1200),(1330,1440),(1275,1560),(1335,1580),(1335,1665),(1300,1675),(1440,1975),(1430,1995),(1040,1995),(955,1795),(885,1785),(885,1700),(930,1690),(835,1625),(835,1530),(885,1515),(750,1450),(645,1290),(645,1190),(700,1195),(850,1305),(890,1300),(872,850)]
hb=hi.astype(int); foilc=(hb[...,0]>hb[...,2]-18); foilc=cv2.dilate(cv2.morphologyEx((foilc&(hm>0)).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3))),np.ones((5,5)))
ho=(pmask(P,hi.shape[:2],.01)>128)&(hm>0)&(foilc==0); ho=big(cv2.morphologyEx(ho.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))).astype(np.uint8); ho=cv2.morphologyEx(ho,cv2.MORPH_CLOSE,np.ones((7,7)))
def hand_at(cx,cy,sc,rot,flip):
    M=cv2.getRotationMatrix2D((1160,900),rot,sc); M[0,2]+=cx-1160; M[1,2]+=cy-900
    if flip: M=np.float32([[-1,0,2*cx],[0,1,0]])@np.vstack([M,[0,0,1]])
    q=cv2.erode(ho,np.ones((5,5))); w4=cv2.GaussianBlur(q.astype(np.float32),(0,0),4)[...,None]; e4=cv2.GaussianBlur(hi.astype(np.float32)*q[...,None],(0,0),4)/np.maximum(w4,1e-3); c4=np.where(q[...,None]>0,hi.astype(np.float32),e4)
    return cv2.warpAffine(c4,M,(w,h),flags=cv2.INTER_AREA),np.clip((cv2.warpAffine(ho.astype(np.float32),M,(w,h),flags=cv2.INTER_LINEAR)-.4)*4,0,1)*255
L1,L2,L3,L4="#B7ACCF","#9A92BE","#7F79AA","#FFFDF6"; r2=np.random.default_rng(3); cx,cy,RX,RY=1010,985,770,118
rim=lambda t,k=1,dy=0: (cx+RX*k*math.cos(t),cy+RY*k*math.sin(t)+dy)
wall=lambda t: (cx+RX*.80*math.cos(t),cy+265+RY*.72*math.sin(t))
N=15; T=[math.pi*(1-(j+(r2.uniform(-.22,.22) if 0<j<N else 0))/N) for j in range(N+1)]; pth=lambda P,c: f'<path d="M'+"L".join(f"{x:.1f},{y:.1f}" for x,y in P)+f'Z" fill="{c}"/>'
def arc(f,a_,b_,n=8): return [f(a_+(b_-a_)*i/n) for i in range(n+1)]
W_=""
for j in range(N):
    a_,b_=T[j],T[j+1]; W_+=pth(arc(rim,a_,b_)+arc(wall,b_,a_),(L1,L2,L1,L3,L2)[j%5]); m1=(a_+b_)/2; p,q_,r_=rim(a_,1,26),wall(m1),rim(b_,1,26); u=r2.uniform(.35,.8)
    W_+=pth([p,r_,(p[0]+(q_[0]-p[0])*u,p[1]+(q_[1]-p[1])*u)],(L2,L3,L2,L1,L1)[j%5])
    if j%3!=1 and 1<j<N-2: s1=rim(a_,1,30); s2=wall(a_); W_+=pth([s1,(s1[0]+30,s1[1]+44),(s1[0]*.35+s2[0]*.65+8,s1[1]*.35+s2[1]*.65),(s1[0]*.6+s2[0]*.4-7,s1[1]*.6+s2[1]*.4)],L4)
lip=pth(arc(lambda t:rim(t,1.035,-6),math.pi+.04,-.04,40)+arc(lambda t:rim(t,1.0,30),-.02,math.pi+.02,40),L1)+pth(arc(lambda t:rim(t,1.03,2),math.pi*.93,math.pi*.60,14)+arc(lambda t:rim(t,1.01,16),math.pi*.62,math.pi*.90,14),L4)+pth(arc(lambda t:rim(t,1.03,4),math.pi*.42,math.pi*.16,14)+arc(lambda t:rim(t,1.01,17),math.pi*.2,math.pi*.4,14),L4)
def tom(x,y,r): return f'<g transform="translate({x},{y})"><circle r="{r}" fill="#F4512C"/><circle r="{r*.76}" fill="#DB2A1E"/><circle r="{r*.38}" fill="#F4512C"/>{"".join(f"<circle cx={chr(34)}{r*.57*math.cos(i*.7):.0f}{chr(34)} cy={chr(34)}{r*.57*math.sin(i*.7):.0f}{chr(34)} r={chr(34)}{r*.075}{chr(34)} fill={chr(34)}#FFB24A{chr(34)}/>" for i in range(9))}</g>'
def fry(x,y,rot,L_=210): return f'<g transform="translate({x},{y}) rotate({rot})"><rect x="{-L_/2}" y="-37" width="{L_}" height="74" rx="26" fill="#FABD0B"/><path d="M{-L_*.28},4L{L_*.26},0" stroke="#D97C15" stroke-width="18" stroke-linecap="round"/></g>'
def onion(x,y,r,rot): return f'<g transform="translate({x},{y}) rotate({rot})" fill="none" stroke-linecap="butt"><path d="M{-r},0A{r},{r} 0 0 1 {r},0" stroke="#C02AA0" stroke-width="{r*.52}"/><path d="M{-r*.9},0A{r*.9},{r*.9} 0 0 1 {r*.9},0" stroke="#E07CC8" stroke-width="{r*.34}"/></g>'
dst="#7A2318"
bird=f"""<path d="M1395,640C1470,560 1560,520 1640,500L1672,560C1610,610 1540,680 1470,760Z" fill="#C2501B"/>
<path d="M1630,520L1700,478C1690,440 1735,418 1757,452C1800,440 1822,486 1786,510C1772,530 1745,528 1735,520L1664,566Z" fill="#FBE98F"/>
<path d="M430,960C400,800 520,600 760,520C1000,440 1290,480 1420,640C1530,780 1500,930 1450,1000L470,1010Z" fill="#D8661F"/>
<path d="M455,860C500,690 640,580 800,540C980,500 1180,520 1290,600C1130,560 960,570 820,620C660,680 540,780 455,860Z" fill="#F99F3D"/>
<path d="M480,985C560,1010 700,900 760,985L760,1030L480,1030Z" fill="{dst}" opacity=".85"/>
<path d="M640,800C720,700 880,700 930,790C960,850 900,930 820,930C760,985 640,960 620,900C612,860 620,830 640,800Z" fill="#B24717"/><path d="M668,820C730,745 840,742 886,790C820,780 740,800 690,862Z" fill="#F08A2E"/><path d="M850,880C930,880 990,850 1010,800" fill="none" stroke="#B24717" stroke-width="44" stroke-linecap="round"/>
<path d="M1010,960C990,820 1100,690 1260,690C1400,690 1480,790 1470,900C1460,980 1400,1010 1320,1010L1060,1010Z" fill="#C2501B"/><path d="M1050,900C1060,800 1150,730 1260,730C1310,732 1350,750 1376,776C1260,756 1130,800 1050,900Z" fill="#F08A2E"/>
<path d="M1360,850C1460,780 1560,740 1650,730L1672,790C1590,830 1490,900 1430,960Z" fill="#C2501B"/><path d="M1640,742L1712,722C1712,684 1760,674 1774,712C1814,712 1824,760 1784,774C1764,792 1742,782 1734,774L1664,792Z" fill="#FBE98F"/>
{"".join(f'<path d="M{x},{y}l{dx},{dy}" stroke="{dst}" stroke-width="17" stroke-linecap="round"/>' for x,y,dx,dy in ((980,560,80,14),(1090,602,86,30),(1000,630,60,12),(1180,850,54,-26),(1250,820,60,-20),(1200,910,70,-28),(560,800,40,-46),(610,720,46,-40),(700,640,60,-30)))}
{"".join(f'<ellipse cx="{x}" cy="{y}" rx="12" ry="9" fill="#FBE98F"/>' for x,y in ((880,610),(930,668),(1140,560),(1230,640),(770,700),(1330,800),(1100,780)))}"""
C_=f"""{pth(arc(lambda t:rim(t,1.035,-6),0,2*math.pi,60),L1)}{pth(arc(lambda t:rim(t,.96,4),0,2*math.pi,60),"#5F5890")}
{leaf(360,930,-118,210)}{leaf(300,985,-160,200)}{fry(420,860,58,250)}{leaf(520,760,-100,190)}{lemon(1640,900,120,20)}{leaf(1600,850,-60,190)}{bird}
{lemon(385,985,112,14)}{tom(560,1010,104)}{onion(690,1040,92,-20)}{leaf(700,1040,-60,170)}{fry(830,1010,-24,220)}{lemon(985,1030,104,44)}{leaf(1090,1050,-30,170)}{tom(1200,1040,98)}{onion(1330,1050,88,14)}{fry(1440,1000,30,220)}{leaf(1500,1040,-70,170)}{tom(1600,1000,92)}
{W_}{lip}"""
CH=gouache(svg(C_,w,h)); H1=hand_at(660,1128,.60,6,True); H2=hand_at(1360,1128,.60,6,False); ca=CH[...,3]
un=np.maximum(np.maximum(ca,H1[1]),H2[1]); st=sticker(un,-30,26,26); OK=(26,126,221)
for nm,col in (('orange',OR),('yellow',(19,208,249)),('cream',(226,251,255))):
    img=np.zeros((h,w,3),np.float32); img[:]=col; img=over(img,CH[...,:3],ca)
    for sh,al in (H1,H2): img=over(img,sh,al)
    save(f'art-chicken-{nm}.png',img,np.maximum(st,un))
s_=Image.new('RGB',(2000,1400),'#2E368F'); d=[('art-shawarma.png','#F9D015'),('art-fish.png','#2E368F'),('art-chicken-yellow.png','#EC2027'),('art-chicken-orange.png','#EC2027')]
for i,(n_,c_) in enumerate(d): im=Image.open(n_).crop((0,300,2040,1700)); im.thumbnail((996,700)); t=Image.new('RGB',(1000,700),c_); t.paste(im,(2,0),im); s_.paste(t,(i%2*1000,i//2*700))
s_.save('art.png')
