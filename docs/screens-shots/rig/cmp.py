import sys,glob,os
from PIL import Image,ImageChops
W='/tmp/screens-vm2/shots/'
for t in sorted(glob.glob(W+'t-%s-*.png'%sys.argv[1])):
    m=t[-8:-4]; p=W+'p-%s-0.jpg'%m
    if not os.path.exists(p): print(m,'no picture'); continue
    a=Image.open(t).convert('L'); b=Image.open(p).convert('L')
    if b.size!=(1280,665): print(m,'size',b.size); continue
    d=ImageChops.difference(a.crop((0,87,1280,752)),b).point(lambda v:255 if v>60 else 0)
    print(m,'differs %.2f%%'%(100*sum(d.histogram()[255:])/(1280*665)), os.path.getsize(p)//1000,'KB')
