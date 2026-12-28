import http.server,socketserver,time,json
R='/usr/local/v4/'; LOG=open(R+'pages.log','a',buffering=1)
C={'homework.example':('#dbeafe','Rivers homework'),'game.example':('#fee2e2','Rocket game'),'film.example':('#111827','Volcano film'),'www.childline.org.uk':('#fef9c3','HELP SITE pretend page'),'login.example':('#dcfce7','Sign in')}
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def do_GET(s):
        h=(s.headers.get('host') or '').split(':')[0]; LOG.write(json.dumps([round(time.time(),2),h,s.path])+'\n')
        if s.path=='/v.webm':
            b=open(R+'v.webm','rb').read(); r=s.headers.get('range')
            a=int(r.split('=')[1].split('-')[0]) if r else 0
            s.send_response(206 if r else 200); s.send_header('content-type','video/webm'); s.send_header('accept-ranges','bytes')
            if r: s.send_header('content-range','bytes %d-%d/%d'%(a,len(b)-1,len(b)))
            s.send_header('content-length',str(len(b)-a)); s.end_headers(); s.wfile.write(b[a:]); return
        c,t=C.get(h,('#eee',h)); import urllib.parse as U; q=U.unquote_plus(s.path); t=t if h in C else ('stand-in for '+h); body='<!doctype html><meta charset=utf-8><title>%s</title><style>body{margin:0;background:%s;font:28px sans-serif;padding:24px;color:%s}#c{font:bold 64px monospace}</style><h1>%s</h1><p>%s%s<div id=c></div>'%(t,c,'#fff' if h=='film.example' else '#111',t,h,s.path)
        if h=='film.example': body+='<video id=v src=/v.webm width=480 loop controls></video>'
        if h=='login.example': body+='<form><input name=u value=pat><input type=password value=notreal></form>'
        if h=='homework.example': body+='<textarea rows=4 cols=30 autofocus></textarea>'
        body+='<script>setInterval(()=>{c.textContent=new Date().toISOString().slice(11,19)+"Z"},250)</script>'
        b=body.encode(); s.send_response(200); s.send_header('content-type','text/html; charset=utf-8'); s.send_header('content-length',str(len(b))); s.send_header('cache-control','no-store'); s.end_headers(); s.wfile.write(b)
class S(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True; allow_reuse_address=True
import ssl,threading,subprocess,os
if not os.path.exists(R+'c.pem'): subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-keyout',R+'c.pem','-out',R+'c2.pem','-days','9','-subj','/CN=lab'],check=True)
t=S(('127.0.0.1',8443),H); x=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); x.load_cert_chain(R+'c2.pem',R+'c.pem'); t.socket=x.wrap_socket(t.socket,server_side=True)
threading.Thread(target=t.serve_forever,daemon=True).start()
S(('127.0.0.1',8000),H).serve_forever()
