// Usage: node guard-app/check/whole.ts [--keep directory]     About three minutes. Build first: ./build.sh and check/target/build.sh.
// All of it together: the real guard app on a pretend Android device (ANDROID_SERIAL), the built extension in Playwright's Chromium, and the real
// family server. Only the guard's address is changed in the built extension, because here Android is not at the address it has on a Chromebook.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { exampleRules } from '@leftajar/contract/example';
import { createHttpServer } from '@leftajar/server';
import { chromium } from 'playwright';
import { buildExtension } from '../../extension/scripts/build.ts';
import { usualGuard } from '../../extension/src/enforce/guard.ts';
import { draftOf, noonZone, openHome } from '../../extension/test/enforce/home.ts';

const { keep } = parseArgs({ options: { keep: { type: 'string' } } }).values;
if (keep) mkdirSync(keep, { recursive: true });
if (!/^emulator-/.test(process.env['ANDROID_SERIAL'] ?? '')) throw new Error('ANDROID_SERIAL must name a pretend device: this installs and removes apps');
const apks = join(import.meta.dirname, '../out');
const adb = (...words: string[]): string => execFileSync('adb', words, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const sh = (words: string): string => adb('shell', words);
const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
async function until<T>(what: string, seconds: number, look: () => T | Promise<T>): Promise<NonNullable<T>> {
  for (const end = Date.now() + seconds * 1000; ;) {
    const found = await look();
    if (found) return found;
    if (Date.now() > end) throw new Error('Never happened: ' + what);
    await pause(250);
  }
}
let failed = 0;
async function check(what: string, job: () => unknown): Promise<void> {
  const from = Date.now();
  try { const found = await job(); console.log(`PASS  ${what}${typeof found === 'string' ? ': ' + found : ''} (${Math.round((Date.now() - from) / 1000)} s)`); }
  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
}
const [guard, chess, sums] = ['com.leftajar.guard', 'com.example.chess', 'com.example.sums'];
const covered = (): boolean => sh('dumpsys window windows').split(/Window #\d+ /).some((w) => w.includes('package=' + guard) && w.includes('ty=APPLICATION_OVERLAY') && w.includes('(0,0)(fillxfill)') && w.includes('isOnScreen=true'));
const screen = (): string => { sh('uiautomator dump /sdcard/w.xml'); return sh('cat /sdcard/w.xml'); };
const press = (label: string): void => {
  const at = new RegExp(`text="${label}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`).exec(screen());
  if (!at) throw new Error('No button ' + label);
  sh(`input tap ${(Number(at[1]) + Number(at[3])) / 2} ${(Number(at[2]) + Number(at[4])) / 2}`);
};
const shot = (name: string): void => { if (keep) writeFileSync(join(keep, name + '.png'), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 50e6 })); };
/** With a sound, because nobody may be at this computer, and then only what plays is counted. */
const start = (app: string): string => sh(`am force-stop ${app}; am start -n ${app}/com.example.target.Target --ez sound true`);

for (const app of [guard, chess, sums]) try { adb('uninstall', app); } catch { /* not there */ }
adb('install', join(apks, 'guard.apk'));
for (const app of ['chess', 'sums']) adb('install', join(apks, 'target', app + '.apk'));
for (const op of ['GET_USAGE_STATS', 'SYSTEM_ALERT_WINDOW']) sh(`appops set ${guard} ${op} allow`);
sh(`pm grant ${guard} android.permission.POST_NOTIFICATIONS`);
adb('forward', 'tcp:18767', 'tcp:8767');
sh(`am start -n ${guard}/.Main`);
const code = (await until('the code', 10, () => /(?:[A-Z2-9]{4}-){3}[A-Z2-9]{4}/.exec(screen())))[0];

const work = mkdtempSync(join(tmpdir(), 'leftajar-guard-'));
const out = join(work, 'built');
await buildExtension({ out, updateUrl: null });
const worker = readFileSync(join(out, 'worker.js'), 'utf8');
if (worker.split(usualGuard).length !== 2) throw new Error('The address is not in the worker once');
writeFileSync(join(out, 'worker.js'), worker.replace(usualGuard, 'ws://127.0.0.1:18767'));
const timeZone = noonZone(Date.now());
const home = await openHome(Date.now, { timeZone });
const http = createHttpServer({ origin: 'http://server.test', onInternalError: (e) => { home.problems.push(e); }, fetch: home.family.fetch });
await new Promise<void>((done) => { http.listen(0, '127.0.0.1', done); });
const alex = await home.parent();
const child = async () => (await alex('control', {})).children[0]!;
const context = await chromium.launchPersistentContext(join(work, 'profile'), { channel: 'chromium', headless: true, args: ['--disable-extensions-except=' + out, '--load-extension=' + out] });
try {
  const base = new URL('.', (await until('the worker', 15, () => context.serviceWorkers()[0])).url()).href;
  const setup = await context.newPage();
  await setup.goto(base + 'setup.html');
  await setup.getByLabel('Server address').fill('http://127.0.0.1:' + (http.address() as AddressInfo).port);
  await setup.getByLabel('A name for this laptop').fill('Blue laptop');
  await setup.getByLabel('Code from the parent page').fill((await alex('makePairingCode', { childId: 'child-1' })).code);
  await setup.getByRole('button', { name: 'We have read this' }).click();
  await setup.getByText('This laptop has joined').waitFor();
  const day = { funMinutes: 120, funOpens: '04:00', laptopOpens: null };
  const night = { funCloses: '23:00', laptopCloses: null };
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...draftOf(exampleRules.juniper), timeZone, days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night },
    apps: [{ app: chess, name: 'Chess', kind: 'just-play', minutes: null }, { app: sums, name: 'Sums', kind: 'school', minutes: null }] } });

  await check('joined with the code, on the set-up page', async () => {
    await setup.getByText('Android apps', { exact: true }).click();
    await setup.getByLabel('Code from Leftajar Guard').fill(code.toLowerCase());
    await setup.getByRole('button', { name: 'Join the guard' }).click();
    await setup.getByText('Joined. Limits now hold').waitFor({ timeout: 15_000 });
    if (keep) await setup.screenshot({ path: join(keep, 'setup.png') });
  });
  await check('an app that is fun opens, and a parent sees the apps and that the guard is on', async () => {
    start(chess);
    const apps = await until('the apps at home', 90, async () => (await child()).laptops[0]!.apps);
    if (apps.guard !== 'on' || !apps.apps.some((a) => a.name === 'Chess')) throw new Error(JSON.stringify(apps).slice(0, 200));
    await until('no cover', 30, () => !covered());
  });
  await check('its time is taken from the one pot of fun', async () => (await until('fun counted at home', 130, async () => ((await child()).used?.funSeconds ?? 0) > 20 && String((await child()).used!.funSeconds))) + ' seconds');
  await check('Stop fun, pressed by a parent, covers the app and not the homework', async () => {
    const from = Date.now();
    await alex('press', { childId: 'child-1', id: 'stop-1', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 60 } });
    await until('a cover', 60, covered);
    const took = ((Date.now() - from) / 1000).toFixed(1) + ' s';
    if (!screen().includes('A grown-up has stopped fun for now')) throw new Error('Other words');
    shot('stopped');
    start(sums); await until('no cover over homework', 8, () => !covered());
    return took;
  });
  await check('taken back, it opens again', async () => { await alex('takeBack', { childId: 'child-1', orderId: 'stop-1' }); start(chess); await pause(500); await until('no cover', 60, () => !covered()); });
  await check('shut by the list, and asked for from the cover: the parent sees the name of the app', async () => {
    const { rules } = await child();
    const last = rules.at(-1)!;
    await alex('saveRules', { childId: 'child-1', basedOn: last.version, from: 'today', draft: { ...draftOf(last), apps: [{ app: chess, name: 'Chess', kind: 'ask', minutes: null }, last.apps![1]!] } });
    await until('a cover', 60, covered);
    press('Ask a grown-up to open it');
    const { ask } = await until('the ask at home', 30, async () => (await child()).asks[0]);
    if (ask.kind !== 'site' || ask.title !== 'Chess') throw new Error(JSON.stringify(ask));
    await alex('answerAsk', { askId: ask.id, says: 'yes', note: null, minutes: null, open: { site: { domain: new URL(ask.url).hostname, path: null }, as: 'just-play', until: new Date(Date.now() + 3_600_000).toISOString() } });
    await until('open after the yes', 60, () => !covered());
  });
  await check('with Chrome closed, fun is covered within a minute and a half and homework is not', async () => {
    await context.close();
    const from = Date.now();
    await until('a cover', 100, covered);
    const took = Math.round((Date.now() - from) / 1000) + ' s';
    shot('chrome-closed');
    start(sums); await until('no cover over homework', 8, () => !covered());
    return took;
  });
  if (home.problems.length > 0) throw new Error('The server had problems: ' + String(home.problems[0]));
} finally {
  await context.close().catch(() => undefined);
  http.closeAllConnections();
  http.close();
  await home.close();
  rmSync(work, { recursive: true, force: true });
}
console.log(failed ? failed + ' failed' : 'All passed');
process.exit(failed ? 1 : 0);
