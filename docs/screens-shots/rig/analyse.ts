// analyse.ts : compares what the server holds with the script, using the evening test's own counting.
import { readFileSync, writeFileSync } from 'node:fs';
import * as L from './lib.ts';
import { chromium } from '/earlier-project/prototypes/screens/node_modules/playwright/index.mjs';
import { differences, eveningMessages, pictured, shownToParent, tally } from '/earlier-project/prototypes/screens/app/evening/measure.ts';
const lines = readFileSync(L.W + '/run-evening.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const start = Date.parse(lines[0].start), SCRIPT = Date.parse('2026-12-17T16:00:00Z');
const iso = (ms: number): string => new Date(ms).toISOString().replace('.000Z', ':00Z').replace(/:00:00Z$/, ':00Z');
const minute = (ms: number): string => new Date(ms).toISOString().slice(0, 16) + ':00Z';
const scriptMinute = new Map<string, string>(), onScreen = new Map<string, { url: string; ids: string[] }[]>();
for (let m = 0; m < 86; m++) scriptMinute.set(minute(start + m * 60_000), minute(SCRIPT + m * 60_000));
for (const l of lines) if (l.seen) { const real = minute(start + Math.round((Date.parse(l.t) - start - 28_700) / 60_000) * 60_000); onScreen.set(scriptMinute.get(real)!, l.seen.filter((s: any) => s.ids)); }
const token = await L.parent(), all = await L.call(token, 'day', { childId: 'nell', localDate: '2026-12-22' });
const day = { ...all, events: all.events.filter((e: any) => scriptMinute.has(e.minute)) };
const taken = { onScreen, scriptMinute };
const last = process.argv[2] ?? '2026-12-17T17:26:00Z';
const diff = differences(day, taken, '2026-12-17T16:00:00Z', last);
const late = day.events.map((e: any) => (Date.parse(e.takenAt) - Date.parse(e.minute)) / 1000);
console.log('events', day.events.length, 'taken', Math.min(...late), 'to', Math.max(...late), 'seconds into the minute; start', lines[0].start);
console.log('DIFFERENT FROM THE SCRIPT', diff.length); for (const d of diff) console.log('  ' + d);
const browser = await chromium.launch(), tab = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'light' })).newPage();
await tab.goto(L.HOME); await tab.locator('input[name=secret]').fill(L.secrets.sam); await tab.getByRole('button', { name: 'Go on' }).click();
await tab.locator('.top').waitFor();
const shown = await shownToParent(tab), t = tally(shown, pictured(day, taken), eveningMessages());
console.log(JSON.stringify(t, null, 1));
const h = await tab.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < h; y += 600) { await tab.evaluate((to) => { scrollTo(0, to); }, y); await tab.waitForTimeout(80); }
await tab.evaluate(() => { scrollTo(0, 0); }); await tab.waitForTimeout(500);
await tab.screenshot({ path: L.W + '/shots/parent-page.png', fullPage: true });
await browser.close();
writeFileSync(L.W + '/result.json', JSON.stringify({ diff, t, late: [Math.min(...late), Math.max(...late)], events: day.events.length }, null, 1));
