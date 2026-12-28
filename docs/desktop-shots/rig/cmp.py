import glob,sys,os
from PIL import Image,ImageChops
S=sys.argv[1]
for run,start,kind in (('runA',int(sys.argv[2]),'shared'),('runB',int(sys.argv[3]),'iwa')):  # first minute of each run (epoch)
    d='%s/pull/%s'%(S,run)
    st=start
    for i in range(16):
        p='%s/pics/%d-%s-0.webp'%(d,st+60*i,kind); r=glob.glob('%s/refs/%s/%02d-*-0.3.png'%(d,run,i))
        if not os.path.exists(p) or not r: print(run,i,'none'); continue
        a=Image.open(p).convert('RGB'); b=Image.open(sorted(r)[0]).convert('RGB')
        m=ImageChops.difference(a,b).convert('L').point(lambda v:255 if v>40 else 0)
        print(run,i,a.size,b.size,'%.3f%%'%(100*sum(1 for v in m.getdata() if v)/(b.width*b.height)),m.getbbox())
