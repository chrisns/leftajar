"""Drive the VM's Chrome over DevTools. cdp.py URL JS : open URL in a tab, eval JS, print. cdp.py list"""
import sys,json,socket,os,base64,struct,urllib.request,time
port=open('/home/chronos/DevToolsActivePort').read().split('\n')[0]
def http(p,m='GET'): return json.load(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%s%s'%(port,p),method=m)))
class WS:
    def __init__(s,u):
        path=u.split('/',3)[3]; s.s=socket.create_connection(('127.0.0.1',int(port))); s.s.settimeout(40)
        s.s.sendall(('GET /%s HTTP/1.1\r\nHost: 127.0.0.1\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n'%(path,base64.b64encode(os.urandom(16)).decode())).encode())
        s.b=b''
        while b'\r\n\r\n' not in s.b: s.b+=s.s.recv(4096)
        s.b=s.b.split(b'\r\n\r\n',1)[1]; s.i=0
    def rd(s,n):
        while len(s.b)<n: s.b+=s.s.recv(65536)
        r,s.b=s.b[:n],s.b[n:]; return r
    def call(s,m,**p):
        s.i+=1; d=json.dumps({'id':s.i,'method':m,'params':p}).encode(); k=os.urandom(4); L=len(d)
        s.s.sendall(b'\x81'+(bytes([128|L]) if L<126 else b'\xfe'+struct.pack('>H',L) if L<65536 else b'\xff'+struct.pack('>Q',L))+k+bytes(c^k[i%4] for i,c in enumerate(d)))
        while True:
            o,l=s.rd(2); l&=127
            if l==126: l=struct.unpack('>H',s.rd(2))[0]
            elif l==127: l=struct.unpack('>Q',s.rd(8))[0]
            j=s.rd(l)
            if o&15==1 or o&15==0:
                try: j=json.loads(j)
                except Exception: continue
                if j.get('id')==s.i: return j
def ev(w,js): 
    r=w.call('Runtime.evaluate',expression=js,awaitPromise=True,returnByValue=True).get('result',{}); return r.get('exceptionDetails',{}).get('exception',{}).get('description') or r.get('result',{}).get('value')
if __name__=='__main__':
    if sys.argv[1]=='list':
        for t in http('/json/list'): print(t['type'],t['url'],t['title'])
    elif sys.argv[1]=='sw':
        t=[t for t in http('/json/list') if t['type']=='service_worker' and sys.argv[2] in t['url']][0]; print(json.dumps(ev(WS(t['webSocketDebuggerUrl']),sys.argv[3]),indent=1))
    elif sys.argv[1]=='hold':
        while True:
            try:
                t=[t for t in http('/json/list') if t['type']=='service_worker' and sys.argv[2] in t['url']][0]; w=WS(t['webSocketDebuggerUrl']); print('held',time.time(),flush=True)
                while True: ev(w,'1'); time.sleep(10)
            except Exception as e: time.sleep(1)
    elif sys.argv[1]=='on':
        t=[t for t in http('/json/list') if sys.argv[2] in t['url']][0]; print(json.dumps(ev(WS(t['webSocketDebuggerUrl']),sys.argv[3])))
    else:
        t=http('/json/new?'+sys.argv[1],'PUT'); time.sleep(3); print(json.dumps(ev(WS(t['webSocketDebuggerUrl']),sys.argv[2]),indent=1))
