"""watch.py SECONDS, with LAB_EXTENSION set. For finding a fault, never for a verdict: it needs the debugging port."""
import json,urllib.request,time,glob,sys,os
ID=os.environ['LAB_EXTENSION']; last=None; end=time.time()+float(sys.argv[1])
def port(): return open('/home/chronos/DevToolsActivePort').read().split()[0]
while time.time()<end:
    try: sw=[t['id'][:5] for t in json.load(urllib.request.urlopen('http://127.0.0.1:%s/json/list'%port(),timeout=3)) if t['type']=='service_worker' and ID in t['url']]
    except Exception as e: sw='no chrome'
    d=sorted(x.split('/')[-1] for x in glob.glob('/home/chronos/user/Extensions/'+ID+'/*'))
    if (sw,d)!=last: last=(sw,d); print(time.strftime('%H:%M:%S',time.gmtime()),'worker',sw,'on disk',d,flush=True)
    time.sleep(0.5)
