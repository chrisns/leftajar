import http.server,os
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map={'.crx':'application/x-chrome-extension','.xml':'text/xml','':'text/plain'}
    def log_message(s,*a): open('/usr/local/shots/srv.log','a').write(s.requestline+'\n')
os.chdir('/usr/local/shots/www'); http.server.ThreadingHTTPServer(('127.0.0.1',8000),H).serve_forever()
