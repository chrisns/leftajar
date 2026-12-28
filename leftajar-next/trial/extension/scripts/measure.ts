// Usage: node scripts/measure.ts     How big pictures are and how long they take, on this computer, not a Chromebook.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join as path } from 'node:path';
import { buildExtension } from './build.ts';
import { join, minuteNow, openBrowser, pages, pause, Receiver, until, worker } from './rig.ts';

const middle = (all: number[]): number => all.toSorted((a, b) => a - b)[Math.floor(all.length / 2)]!;
const kb = (base64: string | null): string => (base64 ? (Buffer.from(base64, 'base64').length / 1000).toFixed(0) : 'none') + ' KB';
const work = mkdtempSync(path(tmpdir(), 'leftajar-measure-'));
const { directory } = await buildExtension({ out: path(work, 'built'), updateUrl: null });
pages['huge.example'] = '<h1>Huge</h1>' + '<div><p><span>word</span></p></div>'.repeat(10_000);
for (const scale of [1, 2]) {
  const receiver = new Receiver();
  await receiver.start();
  const context = await openBrowser(directory, path(work, 'profile' + scale), ['--force-device-scale-factor=' + scale]);
  try {
    await join(context, receiver);
    for (const extra of context.pages().slice(1)) await extra.close();
    const page = context.pages()[0]!;
    for (const site of ['docs.example', 'news.example', 'game.example', 'huge.example']) {
      await page.goto('https://' + site + '/');
      await pause(1500);
      const before = receiver.server.minutes.length;
      await minuteNow(context);
      const minute = await until('a minute', 25, () => (receiver.server.minutes.length > before ? receiver.server.minutes.at(-1) : null));
      const shot = minute.windows.find((w) => w.pictured);
      if (!shot?.pictured) throw new Error(site + ' was not pictured');
      const full = shot.picture.full;
      const size = await page.evaluate(async (data) => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + data; await i.decode(); return i.width + ' x ' + i.height; }, full);
      const wanted = await page.evaluate(() => innerWidth * devicePixelRatio);
      if (!size.startsWith(wanted + ' ')) throw new Error('Not full width: ' + size + ', wanted ' + wanted);
      const times = await (await worker(context)).evaluate(async () => {
        const all: number[] = [];
        for (let i = 0; i < 8; i += 1) {
          await new Promise((done) => { setTimeout(done, 700); });
          const began = performance.now();
          await chrome.tabs.captureVisibleTab({ format: 'jpeg', quality: 60 });
          all.push(performance.now() - began);
        }
        return all;
      });
      console.log(`${site}, ${size}: full ${kb(full)}, small ${kb(shot.picture.small)}, sent ${(receiver.sizes.at(-1)! / 1000).toFixed(0)} KB; one picture ${middle(times).toFixed(0)} ms (slowest ${Math.max(...times).toFixed(0)}); start of minute to picture taken ${Date.parse(shot.picture.takenAt) - Date.parse(minute.at)} ms, to received ${minute.arrived - Date.parse(minute.at)} ms`);
    }
  } finally { await context.close(); await receiver.stop(); }
}
rmSync(work, { recursive: true, force: true });
