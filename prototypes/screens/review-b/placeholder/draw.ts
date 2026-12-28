// Draws the extra invented pages this folder needs, the way #fixtures does: 1366 wide, JPEG quality 60.
// Run from screens/: node review-b/placeholder/draw.ts
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const out = new URL('./pictures/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const card = (name: string, time: string, text: string): string =>
  `<div class="card"><b>${name}</b><small>${time}</small><p>${text}</p></div>`;
const doc = (title: string, body: string, side = ''): string => `
  <header>${title}<span>File Edit View Insert Format Tools</span></header>
  <main><article>${body}</article><aside>${side}</aside></main>`;
const vikings = (extra: string): string => `<h1>The Vikings</h1><p>The Vikings came from Norway, Denmark and Sweden.</p>
  <p>They sailed in longships. A longship had a flat bottom, so it could go up rivers.</p>${extra}`;
const tudor = `<h1>Our Tudor town</h1><p>We are making a town. Each person makes one building.</p>
  <h2>Who is doing what</h2><p>Wren: the bakery. Nell: the bridge. Linden: the market.</p>`;
const wren = card('Wren Example', '5:22 PM Today', 'haha you idiot, see you at swimming');
const linden1 = card('Linden Example', '5:26 PM Today', 'we voted');
const linden2 = card('Linden Example', '5:27 PM Today', 'its better when you are not here');
const longship = '<svg width="520" height="250" style="background:#bcd9e6"><path d="M40 160 Q260 260 480 160 L440 215 Q260 250 80 215Z" fill="#7a4a22"/><path d="M255 40V180" stroke="#4b2f17" stroke-width="8"/><rect x="170" y="50" width="180" height="95" fill="#c8453b"/></svg>';
const sums = Array.from({ length: 12 }, (_, i) => `<div class="sum">${(i % 6) + 3} x ${(i * 5) % 7 + 4} = <i></i></div>`).join('');
const penguin = (x: number, hat: string): string => `<g transform="translate(${x} 150)"><ellipse cx="90" cy="190" rx="85" ry="130" fill="#26303a"/>
  <ellipse cx="90" cy="215" rx="56" ry="98" fill="#fff"/><circle cx="65" cy="110" r="9" fill="#fff"/><circle cx="115" cy="110" r="9" fill="#fff"/><path d="M75 130h30l-15 20z" fill="#f2a71b"/><rect x="35" y="35" width="110" height="34" rx="12" fill="${hat}"/></g>`;

const pages: Record<string, string> = {
  'vikings-report': doc('Vikings report', vikings('')),
  'vikings-report-more': doc('Vikings report', vikings('<h2>Shields</h2><p>Shields were round and made of wood. They hung on the side of the ship.</p>')),
  longships: `<header style="background:#1f4e5f;color:#fff">History Corner</header><main><article><h1>Viking longships</h1>${longship}
    <p>A longship could carry about sixty people. It used a sail and oars.</p></article><aside><h3>Next</h3><p>Viking homes</p><p>Runes</p></aside></main>`,
  'tudor-quiet': doc('Tudor town', tudor),
  'tudor-joke': doc('Tudor town', tudor, wren),
  'tudor-unkind': doc('Tudor town', tudor, wren + linden1 + linden2),
  otters: `<header style="background:#181818;color:#fff">Video</header><main style="background:#181818;color:#eee;height:560px"><div style="width:900px"><svg width="900" height="470" style="background:#4d8a86">
    <ellipse cx="450" cy="300" rx="260" ry="70" fill="#7b553a"/><circle cx="230" cy="260" r="66" fill="#8a6244"/><circle cx="210" cy="245" r="7"/><circle cx="250" cy="245" r="7"/><path d="M0 330q110-30 225 0t225 0 225 0 225 0V470H0z" fill="#2c6b74"/></svg><h2>Otters being silly for ten minutes</h2></div></main>`,
  tables: `<header style="background:#2f6b34;color:#fff">Times tables practice</header><main><article><h1>Try these</h1><div class="sums">${sums}</div></article></main>`,
  hamsters: `<header style="background:#a45a18;color:#fff">Small Pets</header><main><article><h1>Looking after a hamster</h1>
    <svg width="420" height="210" style="background:#f3e3c4"><ellipse cx="210" cy="135" rx="105" ry="66" fill="#d59a5b"/><circle cx="300" cy="105" r="42" fill="#d59a5b"/><circle cx="314" cy="97" r="5"/><circle cx="286" cy="66" r="13" fill="#b9773b"/></svg>
    <p>Hamsters sleep in the day and wake up in the evening. They need a wheel and deep bedding.</p></article></main>`,
  penguins: `<svg width="1366" height="650" style="background:#cfeaf7">${penguin(260, '#d33b55')}${penguin(590, '#5a47c2')}${penguin(920, '#1d9a6c')}<text x="40" y="60" font-size="34" font-family="sans-serif">Penguin dress up   Pick a hat</text></svg>`,
};
const style = `body{margin:0;font:16px/1.5 Arial,sans-serif;background:#f3f4f7}header{padding:12px 24px;background:#fff;font-size:20px}
  header span{font-size:13px;color:#555;margin-left:24px}main{display:flex;gap:24px;padding:20px 24px}article{background:#fff;padding:16px 48px;flex:1}
  aside{width:300px;font-size:14px}.card{background:#fff;border:1px solid #ccc;border-radius:8px;padding:12px;margin-bottom:12px}.card small{display:block;font-size:12px;color:#555}
  .card p{margin:6px 0 0}.sums{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;font-size:30px}.sum i{display:inline-block;width:70px;height:40px;border:2px solid #888;vertical-align:middle}`;

const facts: Record<string, object> = {};
const browser = await chromium.launch();
try {
  for (const [name, html] of Object.entries(pages)) {
    const page = await browser.newPage({ viewport: { width: 1366, height: 650 } });
    await page.setContent(`<style>${style}</style>${html}`);
    const file = await page.screenshot({ path: out + name + '.jpg', type: 'jpeg', quality: 60 });
    facts[name] = { width: 1366, height: 650, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') };
    await page.close();
  }
} finally {
  await browser.close();
}
writeFileSync(new URL('./pictures.generated.ts', import.meta.url),
  '// Made by draw.ts. Do not edit.\nexport const moreFacts = ' + JSON.stringify(facts, null, 2) + ' as const;\n');
