// Draws invented pages and saves them as a laptop would, full and small: node parent/scripts/make-pictures.ts
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const out = import.meta.dirname + '/../test/pictures/';
mkdirSync(out, { recursive: true });
const note = (name: string, time: string, text: string): string => `<div class="note"><b>${name}</b><small>${time}</small><p>${text}</p></div>`;
const doc = (side: string, more = ''): string => `<header>Rivers project <span>File Edit View Insert Format Tools</span></header><main><article><h1>How a river begins</h1>
  <p>A river starts at its source. This is often a spring high in the hills. Small streams join together and the river grows wider.</p>
  <p>As it flows it carries sand and stones. These wear away the banks.</p>${more}</article><aside>${side}</aside></main>`;
const severn = '<h2>The River Severn</h2><p>The Severn is the longest river in Great Britain. It starts in Wales and ends in the sea near Bristol.</p>';
const blocks = Array.from({ length: 180 }, (_, i) =>
  `<rect x="${(i % 30) * 46}" y="${560 - Math.floor(i / 30) * 46}" width="45" height="45" fill="hsl(${((i * 37) % 60) + (i > 120 ? 10 : 90)} 55% 45%)"/>`).join('');
const sums = Array.from({ length: 12 }, (_, i) => `<div class="note" style="width:210px;font-size:26px;text-align:center">${i + 3} x ${(i * 5) % 9 + 2} = <b style="color:#0a7">${i < 5 ? (i + 3) * ((i * 5) % 9 + 2) : '?'}</b></div>`).join('');

const pages: Record<string, { body: string; width?: number }> = {
  doc: { body: doc('') },
  'doc-more': { body: doc('', severn) },
  'doc-note': { body: doc(note('Linden Example', '4:04 PM Today', 'your part is rubbish, go away'), severn) },
  volcano: { body: `<header style="background:#7a2e12;color:#fff">Volcano Facts for Kids</header><main><article><h1>Inside a volcano</h1><svg width="420" height="230"><path d="M0 230 L160 40 L240 40 L420 230Z" fill="#7b6a5c"/><path d="M185 230 L190 40 L210 40 L215 230Z" fill="#e2551e"/><circle cx="200" cy="22" r="20" fill="#bbb"/></svg><p>Magma is hot, melted rock under the ground. When it reaches the surface it is called lava.</p></article><aside><h3>More to read</h3><p>Famous eruptions</p><p>Types of volcano</p></aside></main>` },
  'volcano-half': { width: 683, body: `<header style="background:#7a2e12;color:#fff">Volcano Facts for Kids</header><main><article><h1>Types of volcano</h1><p>Some are steep. Some are wide and flat. Some have not erupted for thousands of years.</p></article></main>` },
  'doc-half': { width: 683, body: '<header>Volcano poster</header><main><article><h1>My volcano poster</h1><p>Lava is hot.</p><p>Things to find out: why do they erupt?</p></article></main>' },
  game: { body: `<svg width="1366" height="650" style="background:#8fc7ef">${blocks}<circle cx="1180" cy="90" r="46" fill="#ffe27a"/><text x="30" y="50" font-size="30" font-family="sans-serif">Lava castle   Level 4   Score 1250</text></svg>` },
  race: { body: '<svg width="1366" height="650" style="background:#24324f"><path d="M0 650 L560 260 L806 260 L1366 650Z" fill="#4c5568"/><path d="M683 270 L683 650" stroke="#fff" stroke-width="10" stroke-dasharray="50 40"/><rect x="600" y="470" width="160" height="90" rx="26" fill="#e84f3d"/><text x="40" y="70" font-size="38" fill="#fff" font-family="sans-serif">Lap 2 of 3     4th</text></svg>' },
  film: { body: '<div style="background:#111;color:#eee;height:650px;padding:28px 40px"><svg width="900" height="506" style="background:#2f7d5b"><ellipse cx="450" cy="330" rx="170" ry="100" fill="#d9a05b"/><circle cx="600" cy="240" r="66" fill="#d9a05b"/><circle cx="620" cy="226" r="8"/></svg><h2>How to draw a guinea pig</h2></div>' },
  sums: { body: `<header style="background:#176b87;color:#fff">Times tables practice</header><main style="flex-wrap:wrap">${sums}</main>` },
};
const style = `body{margin:0;font:16px/1.5 Arial,sans-serif;background:#f3f4f7}header{padding:12px 24px;background:#fff;font-size:20px}header span{font-size:13px;color:#555;margin-left:24px}
  main{display:flex;gap:24px;padding:20px 24px}article{background:#fff;padding:16px 48px;flex:1}aside{width:300px;font-size:14px}.note{background:#fff;border:1px solid #ccc;border-radius:8px;padding:12px;margin-bottom:12px}.note small{display:block;font-size:12px;color:#555}.note p{margin:6px 0 0}`;

const browser = await chromium.launch();
try {
  for (const [name, { body, width = 1366 }] of Object.entries(pages)) {
    const page = await browser.newPage({ viewport: { width, height: 650 } });
    await page.setContent(`<style>${style}</style>${body}`);
    const full = await page.screenshot({ path: out + name + '.jpg', type: 'jpeg', quality: 60 });
    await page.setViewportSize({ width: 320, height: Math.round((320 * 650) / width) });
    await page.setContent(`<style>body{margin:0}img{display:block;width:100%}</style><img src="data:image/jpeg;base64,${full.toString('base64')}">`);
    await page.screenshot({ path: out + name + '-small.jpg', type: 'jpeg', quality: 60 });
    await page.close();
  }
} finally { await browser.close(); }
console.log(Object.keys(pages).length + ' pages, full and small, in parent/test/pictures');
