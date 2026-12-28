import glob,os,re
from PIL import Image,ImageDraw,ImageFont
W='/tmp/screens-vm2/shots/'; O='docs/screens-shots/'; os.makedirs(O+'rig',exist_ok=True)
f=ImageFont.load_default(16)
def sheet(out,a,b,run):
    cells=[]
    for h in range(a,b+1):
        if h%100>59: continue
        m='%04d'%h; ps=sorted(glob.glob(W+'p-%s-*.jpg'%m)); t=W+'t-%s-%s.png'%(run,m)
        cells.append((m,t if os.path.exists(t) else None,ps))
    cols=4; w,h=420,262; rows=(len(cells)+cols-1)//cols
    im=Image.new('RGB',(cols*w*1,rows*(h+22)),'white'); d=ImageDraw.Draw(im)
    for i,(m,t,ps) in enumerate(cells):
        X,Y=(i%cols)*w,(i//cols)*(h+22); d.text((X+4,Y+2),m[:2]+':'+m[2:]+('' if ps else '  no picture'),fill='black',font=f)
        for k,p in enumerate(ps):
            q=Image.open(p).convert('RGB'); q.thumbnail(((w-8)//len(ps)-4,h-4)); im.paste(q,(X+4+k*((w-8)//len(ps)),Y+20))
        if not ps: d.rectangle((X+4,Y+20,X+w-6,Y+h),fill='#dfe3e2')
    im.save(O+out,quality=80)
sheet('sheet-homework-25-minutes.webp',1541,1605,'homework')
sheet('sheet-evening-86-minutes.webp',1608,1733,'evening')
def pair(out,label,*n):
    ims=[Image.open(W+x).convert('RGB') for x in n]
    for i in ims: i.thumbnail((960,640))
    im=Image.new('RGB',(sum(i.width+8 for i in ims),max(i.height for i in ims)+26),'white'); d=ImageDraw.Draw(im); X=0
    for i,l in zip(ims,label): d.text((X+4,4),l,fill='black',font=f); im.paste(i,(X,26)); X+=i.width+8
    im.save(O+out,quality=85)
T='What was on the screen'; P='What Leftajar took'
pair('01-homework-doc.webp',[T,P],'t-homework-1545.png','p-1545-0.jpg')
pair('02-unkind-chat-1719.webp',[T,P],'t-evening-1719.png','p-1719-0.jpg')
pair('03-game-chat-1638.webp',[T,P],'t-evening-1638.png','p-1638-0.jpg')
pair('04-comment-up-35-seconds-1616.webp',[T,P],'t-evening-1616.png','p-1616-0.jpg')
pair('05-help-window-beside-1622.webp',[T,P+' (help window: grey box, no picture)'],'t-evening-1622.png','p-1622-0.jpg')
pair('06-settings-full-screen-1642.webp',[T+'. No picture and no label came of it'],'t-evening-1642.png')
pair('07-split-view-1737.webp',[T,P+': one half only'],'split.png','p-1737-0.jpg')
pair('08-split-view-help-beside-1739.webp',[T,P],'x-split-doc-active-help-beside.png','p-1739-0.jpg')
pair('09-full-screen-1741.webp',[T,P],'x-full-screen.png','p-1741-0.jpg')
pair('10-two-windows-1743.webp',[T,P,P],'x-snapped-side-by-side.png','p-1743-1.jpg','p-1743-0.jpg')
pair('11-launcher-1742.webp',[T,P],'x-launcher-open.png','p-1742-0.jpg')
pair('12-home-away-toolbar-page.webp',['17:47, home server stopped'],'x-waiting-page.png')
pair('14-cannot-switch-off.webp',['After clicking the switch'],'ext-details2.png')
pair('15-child-page.webp',["The child's page in ChromeOS"],'child-page.png')
Image.open(W+'parent-page.png').convert('RGB').save(O+'16-parents-page.webp',quality=80)
