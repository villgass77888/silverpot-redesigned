"""Lift Shubh's own shawarma art off the box picture. Full hand and top edge come from the second, smaller picture."""
from PIL import Image; import numpy as np, cv2
O='/mnt/project-files/silverpot-demo/brandbook/mixed/foil-boxes/shubh-original/'
b=cv2.imread(O+'crop-b.png')[:,:,:3]; f=cv2.imread(O+'front-back-pieces.png')[:,:,:3]
# align small full picture to the sharp one with feature matching
A=b[430:822,20:700]; F=f[1440:1740,900:1260]; F2=cv2.resize(F,None,fx=2.04,fy=2.04,interpolation=cv2.INTER_LANCZOS4)
s=cv2.SIFT_create(6000); k1,d1=s.detectAndCompute(F2,None); k2,d2=s.detectAndCompute(A,None); m=[x for x,y in cv2.BFMatcher().knnMatch(d1,d2,k=2) if x.distance<.7*y.distance]
M,inl=cv2.estimateAffinePartial2D(np.float32([k1[i.queryIdx].pt for i in m]),np.float32([k2[i.trainIdx].pt for i in m]),ransacReprojThreshold=2); print(len(m),int(inl.sum()),M)
pad=140; H=392+2*pad; W=680; M2=M.copy(); M2[1,2]+=pad; T=cv2.warpAffine(F2,M2,(W,H),flags=cv2.INTER_LANCZOS4,borderValue=(255,255,255)); T0=T.copy()
T[pad+6:pad+388]=A[6:388]
cv2.imwrite('comp.png',cv2.resize(T,None,fx=2,fy=2,interpolation=cv2.INTER_LANCZOS4)); cv2.imwrite('comp_raw.png',T); cv2.imwrite('comp_small.png',T0)
