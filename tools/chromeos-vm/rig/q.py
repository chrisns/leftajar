"""Drive the lab VM over QMP. Runs in the container as /vm/q.py. q.py shot FILE | click X Y [n] | move X Y | drag X Y X2 Y2 | key ctrl-alt-t | type TEXT | sleep S ; several separated by --"""
import socket,json,sys,time,subprocess
W,H=1280,800
s=socket.socket(socket.AF_UNIX); s.connect('/vm/qmp.sock'); f=s.makefile('rw')
f.readline()
def c(m,**a):
    f.write(json.dumps({'execute':m,'arguments':a})+'\n'); f.flush()
    while True:
        j=json.loads(f.readline())
        if 'return' in j: return j['return']
        if 'error' in j: raise SystemExit(m+': '+str(j['error']))
c('qmp_capabilities')
def size():
    global W,H
    try: W,H=json.load(open('/vm/size.json'))
    except Exception: pass
size()
def ev(*e): c('input-send-event',events=list(e))
def move(x,y): ev({'type':'abs','data':{'axis':'x','value':int(int(x)*32767/W)}},{'type':'abs','data':{'axis':'y','value':int(int(y)*32767/H)}})
def btn(d): ev({'type':'btn','data':{'down':d,'button':'left'}})
KM={'?':('shift','slash'),'=':'equal','+':('shift','equal'),' ':'spc','.':'dot',',':'comma','-':'minus','/':'slash',':':('shift','semicolon'),'\n':'ret','_':('shift','minus')}
def key(k,hold=80): c('send-key',keys=[{'type':'qcode','data':x} for x in k],**{'hold-time':hold}); time.sleep(.12)
a=sys.argv[1:]; cmds=[]; cur=[]
for x in a+['--']:
    if x=='--':
        if cur: cmds.append(cur)
        cur=[]
    else: cur.append(x)
for m in cmds:
    if m[0]=='shot': t=time.time(); c('screendump',filename=m[1],format='png'); print('shot',m[1],round(t,2))
    elif m[0]=='move': move(m[1],m[2])
    elif m[0]=='click':
        move(m[1],m[2]); time.sleep(.15)
        for _ in range(int(m[3]) if len(m)>3 else 1): btn(True); time.sleep(.06); btn(False); time.sleep(.1)
    elif m[0]=='drag':
        x,y,u,w=map(int,m[1:5]); move(x,y); time.sleep(.2); btn(True); time.sleep(.2)
        for i in range(1,21): move(x+(u-x)*i//20,y+(w-y)*i//20); time.sleep(.03)
        time.sleep(.3); btn(False)
    elif m[0]=='rclick':
        move(m[1],m[2]); time.sleep(.15)
        for d in (True,False): ev({'type':'btn','data':{'down':d,'button':'right'}}); time.sleep(.08)
    elif m[0]=='key': key(m[1].split('-'))
    elif m[0]=='type':
        for ch in ' '.join(m[1:]):
            k=KM.get(ch,ch if not ch.isupper() else ('shift',ch.lower())); key([k] if isinstance(k,str) else list(k),40)
    elif m[0]=='sleep': time.sleep(float(m[1]))
    elif m[0]=='raw': print(c(m[1],**(json.loads(m[2]) if len(m)>2 else {})))
