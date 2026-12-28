// On the desktop computer: logging pass-through in front of each server, a log of what the server says every 2 seconds.
import http from 'node:http'; import { appendFileSync, readFileSync } from 'node:fs';
const V=process.env.LAB_DIR; if(!V) throw new Error('Set LAB_DIR'); const log=(o)=>appendFileSync(V+'/log.jsonl',JSON.stringify({t:new Date().toISOString(),...o})+'\n');
for (const [name,from,to] of [['family',18080,8080],['updates',18081,8081]]) http.createServer((q,r)=>{
  const p=http.request({host:'127.0.0.1',port:to,method:q.method,path:q.url,headers:q.headers},(a)=>{ log({via:name,m:q.method,path:q.url.slice(0,400),status:a.statusCode,bytes:Number(q.headers['content-length']||0)}); r.writeHead(a.statusCode,a.headers); a.pipe(r); });
  p.on('error',(e)=>{ log({via:name,path:q.url.slice(0,60),dead:e.code}); r.destroy(); }); q.pipe(p);
}).listen(from,'127.0.0.1');
let cookie='',last='';
const O='http://127.0.0.1:8080';
async function call(n,b){ const a=await fetch(O+'/api/'+n,{method:'POST',headers:{'content-type':'application/json',origin:O,cookie},body:JSON.stringify(b)}); const s=a.headers.get('set-cookie'); if(s) cookie=s.split(';')[0]; if(!a.ok) throw new Error(n+' '+a.status+' '+(await a.text()).slice(0,150)); return a.json(); }
setInterval(async()=>{ try{ if(!cookie) await call('signIn',{name:'Alex',passphrase:readFileSync(V+'/stage/passphrase.txt','utf8').trim()});
  const o=await call('overview',{}); const s=JSON.stringify([o.newestVersion,o.children[0].laptops.map(l=>[l.name,l.version,l.lastHeardAt,l.lastPictureAt,l.waiting,l.picturesFailing])]); if(s!==last){ last=s; log({overview:JSON.parse(s)}); } }
  catch(e){ const s=String(e); if(/ 401 /.test(s)) cookie=''; if(s!==last){ last=s; log({overviewError:s}); } } },2000);
