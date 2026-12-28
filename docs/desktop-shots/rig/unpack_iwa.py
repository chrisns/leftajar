import json,sys,base64
d=sys.argv[1]; ev,ps=json.loads(json.load(open(d+'/iwa-pics.json'))); print(ev)
for p in ps:
    k=round(p['at']/60000)*60; b=base64.b64decode(p['image'].split(',')[1]); open('%s/pics/%d-iwa-0.webp'%(d,k),'wb').write(b); print(k,p['at']-k*1000,'ms after',len(b))
