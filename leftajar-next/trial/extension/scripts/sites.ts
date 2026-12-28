// Usage: node scripts/sites.ts https://one.example/ https://two.example/
// Opens real pages, signed out, and says whether each is pictured. A page wrongly left out looks like any other gap, so nothing
// else would tell us. Pictures stay in memory and go nowhere. Says why, which the extension itself must never do.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { buildExtension } from './build.ts';
import { join, minuteNow, openBrowser, pause, Receiver, until, worker } from './rig.ts';

const work = mkdtempSync(path(tmpdir(), 'leftajar-sites-'));
const { directory } = await buildExtension({ out: path(work, 'built'), updateUrl: null });
const receiver = new Receiver();
await receiver.start();
const context = await openBrowser(directory, path(work, 'profile'), [], true);
let missed = 0;
try {
  await join(context, receiver);
  for (const extra of context.pages().slice(1)) await extra.close();
  const page = context.pages()[0]!;
  // A small window of our own beside it, playing something, so the laptop counts as in use.
  const w = await worker(context);
  await w.evaluate(async () => { const [first] = await chrome.windows.getAll(); await chrome.windows.update(first!.id!, { left: 0, top: 0, width: 900, height: 700 }); });
  const [small] = await Promise.all([context.waitForEvent('page'), w.evaluate(() => chrome.windows.create({ url: 'about:blank', left: 910, top: 0, width: 440, height: 400 }))]);
  await small.goto('https://docs.example/');
  for (const url of process.argv.slice(2)) {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30_000 }).catch(() => undefined);
    await pause(6000);
    const before = receiver.server.minutes.length;
    await minuteNow(context);
    const minute = await until('a minute', 30, () => (receiver.server.minutes.length > before ? receiver.server.minutes.at(-1) : null));
    const shot = minute.windows.find((v) => v.pictured && !v.page.url.startsWith('https://docs.example'));
    if (shot?.pictured) { console.log('PICTURED  ' + shot.page.url + '  ' + Math.round(shot.picture.full.length * 0.75 / 1000) + ' KB'); continue; }
    missed += 1;
    const boxes = await Promise.all(page.frames().map((f) => f.evaluate(() => [location.host, document.readyState, ...[...document.querySelectorAll('input')]
      .filter((i) => i.type === 'password' || /password/.test(i.autocomplete)).map((i) => [i.type, i.name, i.checkVisibility({ visibilityProperty: true }), JSON.stringify(i.getBoundingClientRect())].join(' '))]).catch(String)));
    console.log('LEFT OUT  ' + page.url() + '  ' + JSON.stringify(boxes));
  }
} finally { await context.close(); await receiver.stop(); rmSync(work, { recursive: true, force: true }); }
process.exit(missed === 0 ? 0 : 1);
