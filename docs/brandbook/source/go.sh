time python3 build.py || exit 1; mkdir -p r; rm -f r/*.png; N=$(pdfinfo silverpot-book.pdf | awk '/Pages/{print $2}'); seq 1 $N | xargs -P 8 -I{} pdftoppm -r 220 -f {} -l {} -png silverpot-book.pdf r/p
python3 - <<'P'
from concurrent.futures import ProcessPoolExecutor as E
from PIL import Image; import glob
def d(x): im=Image.open(x).convert('RGB'); w,h=im.size; im.crop((0,0,w-3,h-3)).resize((2000,1415),Image.LANCZOS).save(x)
with E(8) as e: list(e.map(d,glob.glob('r/p-*.png')))
P
python3 - <<'P'
from PIL import Image; import glob
f=sorted(glob.glob('r/p-*.png'))
for k in range(0,len(f),6):
    s=Image.new('RGB',(2000,2130),'#777')
    for i,x in enumerate(f[k:k+6]): s.paste(Image.open(x).convert('RGB').resize((995,704)),((i%2)*1005,(i//2)*713))
    s.save(f's{k//6}.png')
P
