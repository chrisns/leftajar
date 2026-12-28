// Draws the invented pages and saves them as the laptop would: 1366 wide, JPEG quality 60. Run: npm run fixtures:pictures
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const out = new URL('./pictures/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const card = (name: string, time: string, text: string): string =>
  `<div class="card"><b>${name}</b><small>${time}</small><p>${text}</p></div>`;
const linden = card('Linden Example', '4:04 PM Today', 'your part is rubbish, go away');
const rowan = card('Nell Example', '4:05 PM Today', 'that is not kind');
const doc = (side: string): string => `
  <header>Rivers project <span>File Edit View Insert Format Tools</span></header>
  <main><article><h1>How a river begins</h1><p>A river starts at its source. This is often a spring high in the hills.
  Small streams join together and the river grows wider.</p><p>As it flows it carries sand and stones. These wear away the banks.</p>
  <h2>The River Severn</h2><p>The Severn is the longest river in Great Britain.</p></article><aside>${side}</aside></main>`;
const volcano = `
  <header style="background:#7a2e12;color:#fff">Volcano Facts for Kids</header>
  <main><article><h1>Inside a volcano</h1><svg width="420" height="230"><path d="M0 230 L160 40 L240 40 L420 230Z" fill="#7b6a5c"/>
  <path d="M185 230 L190 40 L210 40 L215 230Z" fill="#e2551e"/><circle cx="200" cy="22" r="20" fill="#bbb"/></svg>
  <p>Magma is hot, melted rock under the ground. When it reaches the surface it is called lava.</p></article>
  <aside><h3>More to read</h3><p>Famous eruptions</p><p>Types of volcano</p></aside></main>`;
const blocks = Array.from({ length: 180 }, (_, i) =>
  `<rect x="${(i % 30) * 46}" y="${560 - Math.floor(i / 30) * 46}" width="45" height="45" fill="hsl(${(i * 37) % 60 + (i > 120 ? 10 : 90)} 55% 45%)"/>`).join('');
const game = `<svg width="1366" height="650" style="background:#8fc7ef">${blocks}<text x="30" y="50" font-size="30" font-family="sans-serif">Lava castle   Level 4   Score 1250</text></svg>`;

const pages: Record<string, { html: string; width: number }> = {
  'doc-quiet': { html: doc(''), width: 1366 },
  'doc-comment': { html: doc(linden), width: 1366 },
  'doc-reply': { html: doc(linden + rowan), width: 1366 },
  'doc-after': { html: doc(rowan), width: 1366 },
  volcano: { html: volcano, width: 1366 },
  'volcano-half': { html: volcano, width: 683 },
  game: { html: game, width: 1366 },
};
const style = `body{margin:0;font:16px/1.5 Arial,sans-serif;background:#f3f4f7}header{padding:12px 24px;background:#fff;font-size:20px}
  header span{font-size:13px;color:#555;margin-left:24px}main{display:flex;gap:24px;padding:20px 24px}
  article{background:#fff;padding:16px 48px;flex:1}aside{width:300px;font-size:14px}
  .card{background:#fff;border:1px solid #ccc;border-radius:8px;padding:12px;margin-bottom:12px}.card small{display:block;font-size:12px;color:#555}.card p{margin:6px 0 0}`;

const facts: Record<string, object> = {};
const browser = await chromium.launch();
try {
  for (const [name, { html, width }] of Object.entries(pages)) {
    const page = await browser.newPage({ viewport: { width, height: 650 } });
    await page.setContent(`<style>${style}</style>${html}`);
    const file = await page.screenshot({ path: out + name + '.jpg', type: 'jpeg', quality: 60 });
    facts[name] = { width, height: 650, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') };
    await page.close();
    console.log(name);
  }
} finally {
  await browser.close();
}
writeFileSync(new URL('./pictures.generated.ts', import.meta.url),
  '// Made by make-pictures.ts. Do not edit.\nexport const pictureFacts = ' + JSON.stringify(facts, null, 2) + ' as const;\n');
