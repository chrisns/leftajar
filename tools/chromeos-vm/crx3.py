"""Pack a directory into a signed CRX3 file: crx3.py DIR KEY.pem OUT.crx. Prints the extension id."""
import sys,os,io,zipfile,hashlib,struct,subprocess
d,key,out=sys.argv[1:4]
if not os.path.exists(key): subprocess.run(['openssl','genpkey','-algorithm','RSA','-pkeyopt','rsa_keygen_bits:2048','-out',key],check=True,stderr=subprocess.DEVNULL); os.chmod(key,0o600)
pub=subprocess.run(['openssl','rsa','-in',key,'-pubout','-outform','DER'],check=True,capture_output=True).stdout
def vi(n):
    b=b''
    while True:
        c=n&127; n>>=7; b+=bytes([c|(128 if n else 0)])
        if not n: return b
f=lambda no,v: vi(no<<3|2)+vi(len(v))+v
crx=hashlib.sha256(pub).digest()[:16]
z=io.BytesIO()
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as zf:
    for r,_,fs in os.walk(d):
        for n in sorted(fs): p=os.path.join(r,n); zf.write(p,os.path.relpath(p,d))
z=z.getvalue(); sh=f(1,crx)
msg=b'CRX3 SignedData\0'+struct.pack('<I',len(sh))+sh+z
sig=subprocess.run(['openssl','dgst','-sha256','-sign',key],input=msg,check=True,capture_output=True).stdout
h=f(2,f(1,pub)+f(2,sig))+f(10000,sh)
open(out,'wb').write(b'Cr24'+struct.pack('<II',3,len(h))+h+z)
print(''.join(chr(97+int(c,16)) for c in crx.hex()))
