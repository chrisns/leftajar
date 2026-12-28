"""Runs in the container. One scene a minute, set up between :14 and :50, photographed at :00. run.py NAME START(epoch)"""
import sys,subprocess,time,os,json,re
name,start=sys.argv[1],int(sys.argv[2]); out='/vm/'+name; os.makedirs(out,exist_ok=True)
log=open(out+'/run.log','a',buffering=1)
def ssh(cmd,t=25):
    try: r=subprocess.run(['sshpass','-p','test0000','ssh','-p','2222','-o','LogLevel=ERROR','-o','UserKnownHostsFile=/dev/null','-o','StrictHostKeyChecking=no','root@127.0.0.1','bash -s'],input=cmd.encode(),capture_output=True,timeout=t); return (r.stdout+r.stderr).decode()
    except Exception as e: return 'ERR '+str(e)
H='''const U=(n,c)=>'http://docs.example:8000/w?n='+encodeURIComponent(n)+'&c='+encodeURIComponent(c);const nap=(ms)=>new Promise(r=>setTimeout(r,ms));
const all=()=>chrome.windows.getAll({populate:true,windowTypes:['normal','popup','app']});
const clear=async()=>{for(const w of await all()){if(w.tabs[0].url.startsWith('isolated-app'))await chrome.windows.update(w.id,{state:'minimized'});else await chrome.windows.remove(w.id).catch(()=>0)}await nap(300)};
const put=async(id,l,t,w,h)=>{await chrome.windows.update(id,{state:'normal'});await chrome.windows.update(id,{left:l,top:t,width:w,height:h})};
const mk=async(n,c,l,t,w,h,url)=>{const x=await chrome.windows.create({url:url||U(n,c)});if(w)await put(x.id,l,t,w,h);return x.id};
const find=async(s)=>(await all()).find(w=>w.tabs[0].url.includes(s))?.id;
'''
def sw(js):
    q="'"+("(async()=>{"+H+js+"})()").replace("'","'\\''")+"'"
    r=ssh('python3 /usr/local/lab/cdp.py sw oikpddohnmgfjnnapenjbedogppaglcn '+q); log.write(time.strftime('%H:%M:%S ')+js[:90]+' -> '+r.strip()[:300]+'\n'); return r
def q(*a): r=subprocess.run(['python3','/vm/q.py']+list(a),capture_output=True); log.write(time.strftime('%H:%M:%S ')+' '.join(a)+' '+(r.stdout+r.stderr).decode()[:200]+'\n')
page="await clear();await mk('Main page','#cfe8ff');"
def s0(): sw(page)
def s1():
    sw("await clear();await mk('Window A','#cfe8ff',40,40,620,420);await mk('Window B','#d6f5d6',240,160,620,420);await mk('Window C','#ffd6e8',440,280,620,420);")
    q('sleep','1','--','click','420','60')
def s2():
    sw("await clear();await mk('Page behind the web app','#cfe8ff');"); q('key','meta_l','--','sleep','1.5','--','type','drawing app','--','sleep','3','--','key','ret','--','sleep','4')
    sw("const i=await find('/pwa/');if(i)await put(i,420,140,680,480);return i")
def s3():
    sw("await clear();await mk('Page behind Files','#cfe8ff');"); q('key','alt-shift-m','--','sleep','4'); sw("const i=await find('file-manager');if(i)await put(i,460,160,760,500);return i")
def s4():
    sw("await clear();await mk('Page behind Settings','#cfe8ff');"); q('key','meta_l','--','sleep','1.5','--','type','settings','--','sleep','3','--','key','ret','--','sleep','4'); sw("const i=await find('os-settings');if(i)await put(i,120,120,800,520);return i")
def s5():
    sw("await clear();const w=await chrome.windows.create({url:[U('Left half','#cfe8ff'),U('Right half','#d6f5d6')]});await nap(500);return chrome.tabs.createSplit(w.tabs.map(t=>t.id))"); q('sleep','2','--','click','900','600')
def s6():
    sw("await clear();await mk('Snapped left','#cfe8ff');"); q('sleep','1','--','key','alt-bracket_left','--','sleep','1'); sw("await mk('Snapped right','#d6f5d6');"); q('sleep','1','--','key','alt-bracket_right','--','sleep','1.5')
def s7():
    sw("await clear();await mk('On desk one','#cfe8ff');"); q('key','meta_l','--','sleep','1.5','--','type','settings','--','sleep','3','--','key','ret','--','sleep','3','--','key','meta_l-shift-equal','--','sleep','2')
    sw("await mk('On desk two','#ffd6e8',300,120,700,480);")
def s8(): q('key','meta_l-shift-minus','--','sleep','1.5'); sw(page); q('sleep','2','--','click','58','326','--','sleep','1','--','move','640','500')
def s9(): q('key','esc'); sw(page); q('sleep','1','--','key','meta_l','--','sleep','1.5')
def s10(): q('key','esc'); sw("await clear();await mk('Main page','#cfe8ff');await mk('','',420,150,640,440,'http://www.childline.org.uk:8000/');")
def s11(): sw("await clear();await mk('','',0,0,0,0,'http://docs.example:8000/pip');"); q('sleep','2','--','click','43','358','--','sleep','2')
def s12(): sw("await clear();await mk('Main page','#cfe8ff');"); q('sleep','1','--','key','alt-shift-s','--','sleep','2')
def s13():
    q('key','alt-shift-s'); sw("await clear();await mk('Window A','#cfe8ff',40,40,620,420);await mk('Window B','#d6f5d6',240,160,620,420);await mk('Window C','#ffd6e8',440,280,620,420);const d=await mk('Put away','#ffffff',100,100,500,400);await chrome.windows.update(d,{state:'minimized'});const x=await find('Window%20C');await chrome.windows.update(x,{focused:true})")
    q('sleep','1','--','raw','send-key','{"keys":[{"type":"qcode","data":"alt"},{"type":"qcode","data":"tab"}],"hold-time":200}','--','sleep','1.5')
def s14(): sw(page); q('sleep','6','--','key','meta_l-l')
def s15(): q('type','test0000','--','sleep','0.4','--','key','ret','--','sleep','5'); sw("await clear();await mk('After unlock','#d6f5d6');")
S=[s0,s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12,s13,s14,s15]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(len(S))
for k,i in enumerate(only):
    t=start+k*60
    if k: time.sleep(max(0,t-46-time.time()))
    log.write('--- scene %d for %s\n'%(i,time.strftime('%H:%M:%S',time.gmtime(t))))
    try: S[i]()
    except Exception as e: log.write('FAILED '+repr(e)+'\n')
    log.write('ready %.1f s before\n'%(t-time.time()))
    time.sleep(max(0,t+0.3-time.time())); q('shot','%s/%02d.png'%(out,k))
log.write('DONE\n')
