import http.server,sys
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(s):
        b=s.rfile.read(int(s.headers.get('content-length',0))); open('/usr/local/lab/report.json','ab').write(b+b'\n'); s.send_response(200); s.end_headers()
    def do_GET(s):
        if s.path.split('?')[0] in ('/wr-blocked','/dnr-blocked','/plain','/page.html'):
            s.send_response(200); s.send_header('content-type','text/html'); s.end_headers(); s.wfile.write(('<title>LOADED '+s.path+'</title><h1>'+s.path+'</h1>').encode()); return
        super().do_GET()
    def guess_type(s,p): return 'application/x-chrome-extension' if p.endswith('.crx') else super().guess_type(p)
import os; os.chdir('/usr/local/lab'); http.server.ThreadingHTTPServer(('127.0.0.1',8000),H).serve_forever()
