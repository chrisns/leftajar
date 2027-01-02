// The made-up sites that the demo's laptop can open, and a made-up film. Nothing in the demo goes to the internet.
import type { Browser } from 'playwright';
import { pages } from './made-up-hour.ts';

export const places = {
  castles: 'https://docs.google.com/document/d/castles/edit', hamsters: 'https://hamsters.example/', race: 'https://games.example/race', help: 'https://www.childline.org.uk/',
};
/** Something on every page moves, so that the laptop is in use while the person giving the demo talks. */
const moving = `<video autoplay muted width=2 height=2 style="position:absolute"></video><script>{const v=document.querySelector('video'),k=document.createElement('canvas'),d=k.getContext('2d');let n=0;setInterval(()=>{d.fillStyle=n++%2?'#fff':'#fefefe';d.fillRect(0,0,300,150)},200);v.srcObject=k.captureStream(5);v.play()}</script>`;
const typing = '<textarea id=t rows=4 aria-label="My notes" placeholder="Type here" style="width:100%;box-sizing:border-box;font:inherit;padding:10px"></textarea>';
/** A race that can be played, with the arrow keys. It never ends. */
const race = `<style>body{margin:0;background:#17324d;overflow:hidden}canvas{display:block;width:100vw;height:100vh;object-fit:cover;object-position:top}</style><canvas width=1366 height=768></canvas><script>{
const c=document.querySelector('canvas').getContext('2d'),box=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};let n=0,me=0,to=0,won=0,other={lane:1,far:0};
const car=(x,y,s,f)=>{box('#25272b',x-95*s,y-28*s,36*s,40*s);box('#25272b',x+59*s,y-28*s,36*s,40*s);box(f,x-83*s,y-80*s,166*s,70*s);box('#bfe3f5',x-53*s,y-104*s,106*s,34*s)};
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')to=Math.max(-1,to-1);if(e.key==='ArrowRight')to=Math.min(1,to+1)});
setInterval(()=>{n+=5;me+=(to-me)*.2;other.far+=.012;if(other.far>1.15){won++;other={lane:Math.floor(Math.random()*3)-1,far:0}}
box('#7ec4e8',0,0,1366,330);box('#4f9a4a',0,330,1366,438);c.fillStyle='#fbe38a';c.beginPath();c.arc(1100,110,50,0,7);c.fill();
c.fillStyle='#555c66';c.beginPath();c.moveTo(620,330);c.lineTo(746,330);c.lineTo(1226,768);c.lineTo(140,768);c.fill();
for(const side of [-1,1])for(let i=0;i<6;i++){const t=((i*60+n)%360)/360,y=330+438*t*t;box('#fff',683+side*(21+160*t*t)-5*t,y,10*t+1,46*t+2)}
const f=other.far*other.far;if(other.far<=1)car(683+other.lane*(42+320*f),340+428*f,.12+.95*f,'#e0a92b');
car(683+me*300,740,1,'#d3392f');if(other.far>1&&Math.abs(me-other.lane)<.5){won=0}
c.fillStyle='#fff';c.textAlign='center';c.font='700 34px system-ui';c.fillText('Made-up race   Passed '+won,683,140);c.font='20px system-ui';c.fillText('Arrow keys to steer',683,172)},40)}</script>`;
const made = (title: string, body: string): string => `<!doctype html><meta charset=utf-8><title>${title}</title>${body}${moving}`;

export function answer(host: string): string {
  if (host.startsWith('docs.google')) return made(pages.doc[0], pages.doc[2].replace('</main>', typing + '</main>'));
  if (host.startsWith('games.')) return made(pages.race[0], race);
  if (host.startsWith('hamsters.')) return made(pages.hamsters[0], pages.hamsters[2].replace('</main>', typing + '</main>'));
  if (/^(www\.)?childline\.org\.uk$/.test(host)) return made('A help site', '<style>body{font:18px/1.6 system-ui;padding:36px;background:#fff}</style><h1>A help site</h1><p>This stands for the real one. Nothing here is pictured, and nobody is told that it was opened.</p>');
  return made('A made-up site', '<style>body{font:18px/1.6 system-ui;padding:36px;background:#fff}</style><h1>A made-up site</h1><p>The demo has no internet, so every address ends here.</p>' + typing);
}

/** The made-up race, filmed here and now with a tune. Chrome's own player plays it: one with no sound would go to VLC's. */
export async function makeFilm(browser: Browser, seconds: number): Promise<Buffer> {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  try {
    await page.setContent('<!doctype html>' + race);
    const film = await page.evaluate<string>(`(async () => {
      const sound = new AudioContext(), out = sound.createMediaStreamDestination(), notes = [262, 330, 392, 523, 392, 330];
      const tune = sound.createOscillator(), quiet = sound.createGain();
      quiet.gain.value = 0.15; tune.connect(quiet).connect(out);
      for (let i = 0; i < ${seconds} * 2; i++) tune.frequency.setValueAtTime(notes[i % notes.length], sound.currentTime + i / 2);
      tune.start(); await sound.resume();
      const stream = document.querySelector('canvas').captureStream(25); stream.addTrack(out.stream.getAudioTracks()[0]);
      const made = new MediaRecorder(stream, { mimeType: 'video/webm', videoBitsPerSecond: 3e6 }), got = [];
      made.ondataavailable = (e) => got.push(e.data);
      made.start(); await new Promise((d) => setTimeout(d, ${seconds} * 1000));
      await new Promise((d) => { made.onstop = d; made.stop(); });
      const all = new Uint8Array(await new Blob(got).arrayBuffer());
      let text = ''; for (let i = 0; i < all.length; i += 8192) text += String.fromCharCode(...all.subarray(i, i + 8192));
      return btoa(text);
    })()`);
    return Buffer.from(film, 'base64');
  } finally { await page.close(); }
}
