import * as L from './lib.ts';
const doc='https://docs.google.com/document/d/invented-rivers/edit?tab=t.0', help='https://www.childline.org.uk/invented-page';
const X='chrome-extension://'+L.EXT+'/waiting.html';
const read=async(m:string)=>{const t=await L.openTab(X); const r=await L.ev(t,'(async()=>{const o=[];for(let i=0;i<8;i++){o.push(Math.round(performance.now())+"ms "+await chrome.action.getBadgeText({}));await new Promise(r=>setTimeout(r,60))}return o.join(", ")})()');console.log(new Date().toISOString().slice(11,23)+' '+m+': '+r);await L.close(t)};
for (const t of await L.list()) if (t.type==='page' && !t.url.startsWith('chrome://newtab')) await L.close(t.id);
await L.openTab(doc); await L.wait(6000); await read('Doc opened 6 s ago');
for(let i=0;i<4;i++){ while(new Date().getUTCSeconds()>12&&new Date().getUTCSeconds()<33) await L.wait(300);
 await L.wait(2000); await L.q('key','meta_l','--','sleep','1.5','--','type','settings','--','sleep','2.5','--','key','ret','--','sleep','3'); await L.q('key','ctrl-w'); await L.wait(6000); await read('Settings closed 6 s ago'); }
const h=await L.openTab(help); await L.wait(6000); await read('help page 6 s');
await L.q('key','ctrl-2'); await L.wait(6000); await read('back on Doc 6 s');
