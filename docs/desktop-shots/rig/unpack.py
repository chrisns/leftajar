import json,sys,base64,glob,os
d=sys.argv[1]; o=d+'/pics'; os.makedirs(o,exist_ok=True)
for f in sorted(glob.glob(d+'/out/*-minute.json')):
    m=json.load(open(f)); t=m['takenAt']//1000; k=round(t/60)*60
    if m.get('skipped'): print(k,m['takenAt'],'SKIPPED',m['skipped']); continue
    r=m['rebuilt']; s=m['shared']
    for w,x in (('rebuilt',r),('shared',s)):
        for i,p in enumerate(x['pictures']): open('%s/%d-%s-%d.webp'%(o,k,w,i),'wb').write(base64.b64decode(p['image'].split(',')[1]))
    print(k,m['takenAt'],'rebuild',r['tookMs'],'ms',r['notes'],[(w['title'],w['type'],w['seen'],round(w['showing'],2) if 'showing' in w else None,w.get('label'),w.get('beside'),(w.get('error') or '')[:60]) for w in r['windows']],'| share live',s.get('live'),s.get('tookMs'),s['notes'],[p['bytes'] for p in s['pictures']],[p['bytes'] for p in r['pictures']])
