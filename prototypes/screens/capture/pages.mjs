// Synthetic pages with invented names. The unkind comment is mild and made up.
const words = 'The Vikings sailed from the north in long narrow ships and many of them came to trade rather than to fight. They built farms and towns and some of the names we use for days and places come from their words. In my project I will explain what they ate and how they travelled and why some of them stayed.'.split(' ');
const prose = (n, from = 0) => Array.from({ length: n }, (_, i) => words[(i + from) % words.length]).join(' ');
const shell = (title, css, body) => '<!doctype html><meta charset=utf-8><title>' + title + '</title><style>*{box-sizing:border-box}body{margin:0;font:14px Arial,sans-serif;color:#1f1f1f}' + css + '</style>' + body;

const note = (who, text) => '<div class=n><b>' + who + '</b><small>16:42 Today</small><p>' + text + '</p></div>';
/** extra: more comments; typed: more words at the end; caret: cursor drawn; panel: comment panel open; scroll: lines hidden at the top */
export const doc = ({ extra = [], typed = 0, caret = false, panel = true, scroll = 0 } = {}) => shell('Viking project', `
  body{background:#f9fbfd;height:100vh;overflow:hidden}.top{height:104px;padding:12px 18px;background:#f9fbfd}.bar{height:36px;border-radius:18px;background:#edf2fa;margin-top:12px}
  .page{position:absolute;top:116px;left:${panel ? 60 : 250}px;width:816px;height:1000px;background:#fff;border:1px solid #dadce0;padding:80px 96px;font:15px/1.6 Arial}
  .side{position:absolute;top:116px;right:24px;width:290px}.n{background:#edf2fa;border-radius:12px;padding:12px;margin-bottom:10px;font-size:14px}.n small{display:block;color:#5f6368;font-size:12px}.n p{margin:6px 0 0}
  .c{border-left:2px solid #000}`,
  '<div class=top><b style="font-size:18px">Viking project</b> &nbsp; File Edit View Insert Format Tools Help<div class=bar></div></div><div class=page><div style="margin-top:' + (-scroll * 24) + 'px"><h1>Who were the Vikings?</h1><p>' + prose(120) + '<p>' + prose(90 + typed, 20) + (caret ? '<span class=c></span>' : '') + '</div></div>'
  + (panel ? '<div class=side>' + note('Robin', 'I like this bit about the ships.') + note('Juniper', 'Thanks! Do you have a picture?') + extra.map((t) => note('Robin', t)).join('') + '</div>' : ''));
export const unkind = 'Your project is rubbish and nobody wants you in our group.';

export const chat = (extra = []) => shell('Class chat', 'body{background:#fff;padding:20px 60px}.m{max-width:420px;padding:10px 14px;border-radius:16px;background:#eceff1;margin:8px 0}.r{margin-left:auto;background:#d3e3fd}',
  ['Are you playing later?', 'After tea', 'Did you do the maths', 'Not yet, page 4 is hard', 'Same', ...extra].map((t, i) => '<div class="m ' + (i % 2 ? 'r' : '') + '">' + t + '</div>').join(''));

export const article = shell('Volcanoes', 'main{max-width:860px;margin:20px auto;font:17px/1.6 Georgia}', '<main><h1>Volcanoes</h1><p>' + prose(160) + '<p>' + prose(160, 9) + '</main>');

/** A busy moving scene standing in for a game or a video. seed moves it on. */
export const scene = (seed = 0, grain = 14) => shell('Block game', 'body{background:#000;overflow:hidden}canvas{display:block}', `<canvas></canvas><script>
  const c=document.querySelector('canvas');c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d');let s=${seed}+1;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const g=x.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'#7ec8f5');g.addColorStop(.5,'#cdeefd');g.addColorStop(.5,'#5a9c3a');g.addColorStop(1,'#2f5d1f');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);
  let t=77;const f=()=>(t=(t*16807)%2147483647)/2147483647;const off=${seed}*23;
  for(let i=0;i<260;i++){const w=20+f()*60,h=20+f()*110;x.fillStyle='hsl('+(f()*140|0)+' 45% '+(25+f()*35|0)+'%)';x.fillRect((f()*c.width*1.5-off%c.width+c.width)%c.width,c.height*.35+f()*c.height*.6-h,w,h)}
  const d=x.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const n=(r()-.5)*${grain * 2};d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}x.putImageData(d,0,0)</script>`);
