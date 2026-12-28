// Draws the extra invented pages this folder's practice day needs, as the laptop would save them: 1366 wide, JPEG quality 60.
// Run: node review-a/practice/make-pictures.ts   Every name, page and message is made up.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const out = new URL('./pictures/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const card = (name: string, time: string, text: string): string =>
  `<div class="card"><b>${name}</b><small>${time}</small><p>${text}</p></div>`;
const voted = card('Rowan Example', '5:05 PM Today', 'we voted');
const better = card('Rowan Example', '5:06 PM Today', 'its better when you are not here');
const okay = card('Linden Example', '5:08 PM Today', 'ok');
const nell = card('Nell Example', '5:09 PM Today', 'i already did my page though');
const news = (side: string, extra = ''): string => `
  <header>Class newspaper <span>File Edit View Insert Format Tools</span></header>
  <main><article><h1>The Oak Class Times</h1><h2>Our trip to the canal</h2><p>On Thursday we walked to the canal. We saw two narrowboats and a heron.</p>
  <p>The lock keeper showed us how the gates work.</p>${extra}</article><aside>${side}</aside></main>`;
const morning = '<h2>Weather</h2><p>Cold with some rain. Bring a coat on Friday.</p>';

const tables = `<header style="background:#1d4f91;color:#fff">Times Table Trainer</header><main><article style="text-align:center"><h1 style="font-size:90px;margin:60px 0 20px">7 x 8 = 56</h1>
  <p style="font-size:26px">14 right so far</p></article></main>`;
const work = `<header>Oak Class <span>Stream Classwork People</span></header><main><article><h1>Classwork</h1><h3>Class newspaper: finish your page</h3><p>Due Friday</p><hr>
  <h3>Times tables: 10 minutes</h3><p>Due Friday</p><hr><h3>Volcano poster</h3><p>Due 6 January</p></article></main>`;
const video = (title: string, back: string, shape: string): string => `<header>Video site <span>Home Watch later</span></header><main><article style="padding:0;background:none">
  <svg width="900" height="480" style="background:${back};border-radius:10px">${shape}<rect x="0" y="466" width="900" height="6" fill="#777"/><rect x="0" y="466" width="330" height="6" fill="#e22"/></svg><h2>${title}</h2></article>
  <aside><h3>Up next</h3><p>Ten strange islands</p><p>How rivers bend</p></aside></main>`;
const cone = '<path d="M150 466 L380 180 L520 180 L750 466Z" fill="#54463c"/><path d="M400 180 Q450 20 500 180Z" fill="#f4762a"/><circle cx="450" cy="90" r="50" fill="#999" opacity=".6"/>';
const hamster = (y: number, inner: string): string => `<svg width="420" height="240" style="background:#f6e6c8;border-radius:10px"><circle cx="210" cy="${y}" r="80" fill="#c98b4b"/><circle cx="160" cy="${y - 70}" r="20" fill="#c98b4b"/>
  <circle cx="260" cy="${y - 70}" r="20" fill="#c98b4b"/><circle cx="185" cy="${y - 15}" r="7"/><circle cx="235" cy="${y - 15}" r="7"/><ellipse cx="210" cy="${y + 10}" rx="9" ry="6" fill="#733"/>${inner}</svg>`;
const pets = `<header style="background:#2c6e49;color:#fff">Small Pets Guide</header><main><article><h1>Looking after a hamster</h1>${hamster(140, '')}
  <p>Hamsters sleep in the day and wake up in the evening. They store food in their cheeks.</p></article><aside><h3>More to read</h3><p>What hamsters eat</p><p>Making a run</p></aside></main>`;
const food = `<header style="background:#2c6e49;color:#fff">Small Pets Guide</header><main><article><h1>What hamsters eat</h1><ul style="font-size:20px"><li>Dry hamster mix</li><li>A little broccoli or cucumber</li><li>Fresh water every day</li></ul>
  <p>Never give them chocolate.</p></article><aside><h3>More to read</h3><p>Looking after a hamster</p></aside></main>`;

const pages: Record<string, string> = {
  'news-quiet': news(''), 'news-voted': news(voted), 'news-better': news(voted + better), 'news-ok': news(voted + better + okay),
  'news-nell': news(voted + better + okay + nell), 'news-late': news(voted + better + okay + nell, morning),
  tables, work, 'video-volcano': video('How volcanoes erupt', '#26324a', cone),
  'video-hamster': video('Hamster goes down a tunnel', '#8a6a3f', '<circle cx="450" cy="250" r="190" fill="#3b2a18"/><circle cx="450" cy="300" r="90" fill="#c98b4b"/><circle cx="420" cy="280" r="8"/><circle cx="480" cy="280" r="8"/>'),
  pets, food,
};
const style = `body{margin:0;font:16px/1.5 Arial,sans-serif;background:#f3f4f7}header{padding:12px 24px;background:#fff;font-size:20px}
  header span{font-size:13px;color:#555;margin-left:24px}main{display:flex;gap:24px;padding:20px 24px}
  article{background:#fff;padding:16px 48px;flex:1}aside{width:300px;font-size:14px}
  .card{background:#fff;border:1px solid #ccc;border-radius:8px;padding:12px;margin-bottom:12px}.card small{display:block;font-size:12px;color:#555}.card p{margin:6px 0 0}`;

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
  '// Made by make-pictures.ts. Do not edit.\nexport const practiceFacts = ' + JSON.stringify(facts, null, 2) + ' as const;\n');
console.log(Object.keys(facts).length + ' pictures');
