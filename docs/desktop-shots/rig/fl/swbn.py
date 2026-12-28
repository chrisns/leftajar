"""A small signed web bundle writer. swbn.py DIR KEY OUT ; prints the web bundle id. Format: WICG webpackage b2 + integrity block v2."""
import sys,os,struct,hashlib,base64,mimetypes
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey as K
from cryptography.hazmat.primitives import serialization as Z
d,kf,out=sys.argv[1:4]
if not os.path.exists(kf): open(kf,'wb').write(K.generate().private_bytes(Z.Encoding.Raw,Z.PrivateFormat.Raw,Z.NoEncryption())); os.chmod(kf,0o600)
k=K.from_private_bytes(open(kf,'rb').read()); pub=k.public_key().public_bytes(Z.Encoding.Raw,Z.PublicFormat.Raw)
wid=base64.b32encode(pub+b'\0\1\2').decode().lower().rstrip('=')
def hd(m,n):
    return bytes([m<<5|n]) if n<24 else bytes([m<<5|24,n]) if n<256 else bytes([m<<5|25])+struct.pack('>H',n) if n<65536 else bytes([m<<5|26])+struct.pack('>I',n)
def e(x):
    if isinstance(x,bytes): return hd(2,len(x))+x
    if isinstance(x,str): x=x.encode(); return hd(3,len(x))+x
    if isinstance(x,int): return hd(0,x)
    if isinstance(x,list): return hd(4,len(x))+b''.join(map(e,x))
    if isinstance(x,dict): return hd(5,len(x))+b''.join(a+e(v) for a,v in sorted(((e(q),v) for q,v in x.items()),key=lambda t:(len(t[0]),t[0])))
mimetypes.add_type('application/manifest+json','.webmanifest'); mimetypes.add_type('text/javascript','.js')
fs=[]
for r,_,ns in os.walk(d):
    for n in sorted(ns): p=os.path.join(r,n); fs.append(('/'+os.path.relpath(p,d),open(p,'rb').read(),mimetypes.guess_type(p)[0]))
rs=[]; idx={}; pos=len(hd(4,len(fs)))
for p,b,t in fs:
    x=e([e({b':status':b'200',b'content-type':t.encode()}),b]); idx['isolated-app://'+wid+p]=[pos,len(x)]
    if p=='/index.html': idx['isolated-app://'+wid+'/']=[pos,len(x)]
    pos+=len(x); rs.append(x)
resp=hd(4,len(fs))+b''.join(rs); index=e(idx)
body=bytes([0x85])+e('🌐📦'.encode())+e(b'b2\0\0')+e(e(['index',len(index),'responses',len(resp)]))+hd(4,2)+index+resp
body+=e(struct.pack('>Q',len(body)+9))
ib=lambda st: bytes([0x84])+e('🖋📦'.encode())+e(b'2b\0\0')+e({'webBundleId':wid})+st
at=e({'ed25519PublicKey':pub}); f=lambda b: struct.pack('>Q',len(b))+b
sig=k.sign(f(hashlib.sha512(body).digest())+f(ib(hd(4,0)))+f(at))
open(out,'wb').write(ib(hd(4,1)+hd(4,2)+at+e(sig))+body); print(wid)
