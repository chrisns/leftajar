import sys,glob,os,json
from PIL import Image,ImageDraw,ImageFont
d,run,outd=sys.argv[1:4]; third=sys.argv[4] if len(sys.argv)>4 else 'shared'
os.makedirs(outd,exist_ok=True)
F=ImageFont.load_default(22)
ref={}
for f in glob.glob(d+'/refs/'+run+'/*.png'):
    i,k,o=os.path.basename(f)[:-4].split('-'); ref[(int(k),float(o))]=(i,f)
ks=sorted({k for k,_ in ref})
for k in ks:
    offs=0.3; i,f=ref[(k,offs)]
    cells=[('True screen, :00.3',f)]
    r='%s/pics/%d-rebuilt-0.webp'%(d,k); cells.append(('Way 1, rebuilt from windows',r))
    r='%s/pics/%d-%s-0.webp'%(d,k,third); cells.append(({'shared':'Way 2, screen share','iwa':'Approved-app route, DEVELOPER FLAG ONLY'}[third],r))
    W,H=800,500; im=Image.new('RGB',(W*3+40,H+50),'white'); g=ImageDraw.Draw(im)
    for n,(t,p) in enumerate(cells):
        x=10+n*(W+10); g.text((x,12),t,fill='black',font=F)
        if os.path.exists(p): im.paste(Image.open(p).convert('RGB').resize((W,H)),(x,45))
        else: g.rectangle((x,45,x+W,45+H),outline='red'); g.text((x+250,270),'NO PICTURE',fill='red',font=F)
    im.save('%s/%s.png'%(outd,i)); print(i,k)
