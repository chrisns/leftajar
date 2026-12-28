import http.server,os,time,urllib.parse as U,re
os.chdir('/usr/local/lab'); os.makedirs('out',exist_ok=True)
PAGE='''<!doctype html><html lang=en-GB><meta charset=utf-8><title>%(n)s</title>%(head)s<style>body{margin:0;font:18px/1.5 sans-serif;background:%(c)s;color:#111}main{padding:18px}h1{font-size:44px;margin:0}#t{font:700 40px monospace;background:#fff;display:inline-block;padding:2px 10px}</style><main><h1>%(n)s</h1><div id=t></div><p>%(b)s</p><button id=f>Full screen</button></main><script>setInterval(()=>{const d=new Date();t.textContent=d.toTimeString().slice(0,8)},100);f.onclick=()=>document.documentElement.requestFullscreen()</script>'''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): open('/usr/local/lab/srv.log','a').write(s.headers.get('host','')+' '+(a[0]%a[1:])+'\n')
    def send(s,b,t='text/html'):
        s.send_response(200); s.send_header('content-type',t); s.send_header('access-control-allow-origin','*'); s.end_headers(); s.wfile.write(b)
    def do_OPTIONS(s):
        s.send_response(200)
        for h in ('origin','headers','methods'): s.send_header('access-control-allow-'+h,'*')
        s.end_headers()
    def do_POST(s):
        b=s.rfile.read(int(s.headers.get('content-length',0))); p=re.sub('[^a-z0-9-]','',s.path); open('out/%d-%s.json'%(time.time()*1000,p),'wb').write(b); s.send(b'ok')
    def do_GET(s):
        u=U.urlparse(s.path); q=dict(U.parse_qsl(u.query))
        if u.path in('/w','/','/pwa/'):
            n=q.get('n') or ('Web app' if u.path=='/pwa/' else 'Page on '+s.headers.get('host',''))
            return s.send((PAGE%dict(n=n,c=q.get('c','#cfe8ff' if u.path!='/pwa/' else '#ffd9b3'),b=q.get('b','The quick brown fox jumps over the lazy dog. '*6),head='<link rel=manifest href=/pwa.webmanifest>' if u.path=='/pwa/' else '')).encode())
        if u.path=='/pip': return s.send(b'''<!doctype html><title>Film page</title><body style="background:#e6dcff;font:18px sans-serif"><h1>Film page</h1><canvas id=c width=320 height=180></canvas><video id=v muted autoplay></video><br><button id=p>Float it</button><script>const x=c.getContext('2d');setInterval(()=>{x.fillStyle='#204';x.fillRect(0,0,320,180);x.fillStyle='#fff';x.font='40px monospace';x.fillText(new Date().toTimeString().slice(0,8),50,100)},100);v.srcObject=c.captureStream(10);p.onclick=()=>v.requestPictureInPicture()</script>''')
        super().do_GET()
    def guess_type(s,p): return 'application/x-chrome-extension' if p.endswith('.crx') else 'application/manifest+json' if p.endswith('.webmanifest') else super().guess_type(p)
http.server.ThreadingHTTPServer(('127.0.0.1',8000),H).serve_forever()
