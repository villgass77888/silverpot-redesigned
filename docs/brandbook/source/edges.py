# copies the art and trims the 2 px colour fringe left by the cut-out; drawings themselves unchanged
from PIL import Image, ImageFilter; import glob, os, shutil, sys
from concurrent.futures import ProcessPoolExecutor
def f(p):
    n=os.path.basename(p); im=Image.open(p)
    if n.startswith('people'):
        im=im.convert('RGBA'); a=im.getchannel('A').filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.7)); im.putalpha(a); im.save('assets2/'+n)
    else: shutil.copy(p,'assets2/'+n)
if __name__=='__main__':
    os.makedirs('assets2',exist_ok=True)
    with ProcessPoolExecutor(8) as e: list(e.map(f, glob.glob('/root/bb/assets/*.png')))
    shutil.copy('/root/bb/assets/silverpot-logo.svg','assets2/')
