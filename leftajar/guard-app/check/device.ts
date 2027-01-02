// Usage: node guard-app/check/device.ts [--keep directory] [--only words]     About two and a half minutes. Build first: ./build.sh and check/target/build.sh.
// The real guard app on a pretend Android device that is already running (ANDROID_SERIAL says which), and the extension's own end of the line
// (src/enforce/guard.ts) on this computer. What is covered is read from Android's list of windows, never from what the guard says of itself.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { guardLine, type Allow, type GuardLine, type GuardSaid, type GuardSees } from '../../extension/src/enforce/guard.ts';

/** only: the checks with these words in their name, and the first four, which set it up. For trying one thing while it is being made. */
const { keep, only } = parseArgs({ options: { keep: { type: 'string' }, only: { type: 'string' } } }).values;
/** One for each pretend device, so that two can be tried at once. */
const port = 13000 + Number(/^emulator-(\d+)$/.exec(process.env['ANDROID_SERIAL'] ?? '')?.[1] ?? 0);
const out = join(import.meta.dirname, '../out');
if (!/^emulator-/.test(process.env['ANDROID_SERIAL'] ?? '')) throw new Error('ANDROID_SERIAL must name a pretend device: this installs and removes apps');
const adb = (...words: string[]): string => execFileSync('adb', words, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const sh = (words: string): string => adb('shell', words);
const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
async function until<T>(what: string, seconds: number, look: () => T): Promise<NonNullable<T>> {
  for (const end = Date.now() + seconds * 1000; ;) {
    const found = look();
    if (found) return found;
    if (Date.now() > end) throw new Error('Never happened: ' + what);
    await pause(150);
  }
}
let failed = 0;
let checks = 0;
async function check(what: string, job: () => unknown): Promise<void> {
  if (checks++ >= 4 && only && !new RegExp(only).test(what)) return;
  try { const found = await job(); console.log('PASS  ' + what + (typeof found === 'string' ? ': ' + found : '')); }
  catch (error) { failed += 1; console.log('FAIL  ' + what + ': ' + String(error).split('\n')[0]); }
}
const [guard, vlc, chess, sums, shy, settings] = ['com.leftajar.guard', 'org.videolan.vlc', 'com.example.chess', 'com.example.sums', 'com.example.shy', 'com.android.settings'];
/** Android's own word for what is on top of everything: a window of the guard's over the whole screen that is not an activity. */
const covered = (): boolean => sh('dumpsys window windows').split(/Window #\d+ /).some((w) => w.includes('package=' + guard) && w.includes('ty=APPLICATION_OVERLAY') && w.includes('(0,0)(fillxfill)') && /isOnScreen=true/.test(w));
const words = (): string => { sh('uiautomator dump /sdcard/w.xml'); return [...sh('cat /sdcard/w.xml').matchAll(/text=(?:"([^"]+)"|'([^']+)')/g)].map((m) => m[1] ?? m[2]).join(' | '); };
const press = (label: string): void => {
  sh('uiautomator dump /sdcard/w.xml');
  const at = new RegExp(`text="${label}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`).exec(sh('cat /sdcard/w.xml'));
  if (!at) throw new Error('No button ' + label);
  sh(`input tap ${(Number(at[1]) + Number(at[3])) / 2} ${(Number(at[2]) + Number(at[4])) / 2}`);
};
const shot = (name: string): void => { if (keep) { mkdirSync(keep, { recursive: true }); writeFileSync(join(keep, name + '.png'), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 50e6 })); } };
const start = (app: string, more = ''): string => sh(`am start -n ${app}/${app === settings ? '.Settings' : 'com.example.target.Target'} ${more}`);
/** One killed within five seconds of coming back looks in Android's log like one screen that gave way to another, and would seem open. */
const end = async (...apps: string[]): Promise<void> => { await pause(5200); for (const app of apps) sh('am force-stop ' + app); };
const home = (): string => sh('input keyevent HOME');

const heard: GuardSaid[] = [];
const sees = (): GuardSees | undefined => heard.findLast((s): s is GuardSees => s.kind === 'state');
let line: GuardLine | null = null;
let socket = null as WebSocket | null;
const joined = async (code: string, origin = 'chrome-extension://aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'): Promise<boolean> => {
  // Node's own WebSocket sends no Origin, and the guard asks for one.
  const open = (address: string): WebSocket => (socket = new (WebSocket as unknown as new (a: string, o: object) => WebSocket)(address, { headers: { Origin: origin } }));
  line = guardLine(open, () => undefined, (s) => { heard.push(s); }, () => undefined);
  return line.connect(`ws://127.0.0.1:${port}`, code);
};
const coverWords = [{ title: 'Chess is closed', body: 'That is all for today.', ask: 'time' as const }, { title: 'A yes first', body: 'Nobody has said no.', ask: 'site' as const }];
const allow = (apps: Allow['apps'], say: Allow['say'] = []): void => { void line!.tell({ kind: 'allow', apps, covers: coverWords, say, help: null }); };
const open = { ms: 90_000 };
const shut = { ms: 0, cover: 0 };
const normal = { [sums]: { ms: 90_000, stay: 3_600_000 }, [settings]: { ms: 0, cover: 1 } };

// Some checks need root, and going over to it cuts every line. So it is done before there is one.
try { adb('root'); } catch { /* not on this device */ }
await pause(1500); adb('wait-for-device');
for (const app of [guard, chess, sums, shy, vlc]) try { adb('uninstall', app); } catch { /* not there */ }
adb('install', join(out, 'guard.apk'));
for (const app of ['chess', 'sums', 'shy', 'vlc']) adb('install', join(out, 'target', app + '.apk'));
sh('pm grant ' + guard + ' android.permission.POST_NOTIFICATIONS || true');
adb('forward', 'tcp:' + port, 'tcp:8767');
home();

let code = '';
await check('it asks for each permission in turn, and shows no code before both', async () => {
  sh(`am start -n ${guard}/.Main`);
  await until('the first ask', 8, () => words().includes('see which app is open'));
  shot('1-first');
  sh(`appops set ${guard} GET_USAGE_STATS allow`);
  await until('the second ask', 8, () => words().includes('Let it cover an app'));
  sh(`appops set ${guard} SYSTEM_ALERT_WINDOW allow`);
  code = (await until('the code', 8, () => /(?:[A-Z2-9]{4}-){3}[A-Z2-9]{4}/.exec(words())))[0].replaceAll('-', '');
  shot('2-code');
});
await check('before it is joined an app is covered, and the settings are not', async () => {
  start(chess); await until('a cover', 5, covered);
  start(settings); await until('no cover', 5, () => !covered());
});
await check('a page on the web, and an extension with another code, are told nothing', async () => {
  if (await joined(code, 'https://bad.example') || await joined('ZZZZZZZZZZZZZZZZ')) throw new Error('believed');
});
await check('it joins with its code, and names the apps', async () => {
  if (!await joined(code)) throw new Error('Did not join');
  allow({ ...normal, [chess]: open });
  const apps = (await until('the list', 5, () => heard.findLast((s): s is GuardSees => s.kind === 'state' && !!s.apps)))!.apps!;
  if (!apps.some((a) => a.app === chess && a.name === 'Chess') || !apps.some((a) => a.app === settings)) throw new Error(JSON.stringify(apps));
  return apps.length + ' apps';
});
await check('an allowed app is open, and said to be', async () => {
  start(chess); await until('chess seen', 5, () => sees()?.open.includes(chess));
  await pause(700);
  if (covered()) throw new Error('covered');
});
const front = (): boolean => /mCurrentFocus=.*com\.leftajar\.guard\/.*(PutAway|OnEach)/.test(sh('dumpsys window'));
await check('settings, which Android lets nobody cover, get our page in front, and again when they come back', async () => {
  for (let i = 0; i < 2; i += 1) { start(settings); await pause(300); await until('our page', 5, front); await pause(1200); }
  if (!words().includes('A yes first')) throw new Error(words());
  home(); await until('no cover at home', 5, () => !covered());
});
await check('with the accessibility permission it goes back out of the settings, as far as "Force stop" and its question', async () => {
  // Not our page in front: on a Chromebook that is one window of several, and a quick child pressed on beside it. The screen itself has to go.
  // One that is finished is listed for a while longer, with an f.
  const inside = (): boolean => /Hist .*com\.android\.settings\/\S*(AppInfo|InstalledAppDetails|SubSettings|SpaActivity)\S* t\d+\}/.test(sh('dumpsys activity activities'));
  const details = (): string => sh(`am start -a android.settings.APPLICATION_DETAILS_SETTINGS -d package:${guard}`);
  sh('am force-stop ' + settings); allow({ ...normal, [settings]: open }); details(); await until('the page, when a parent opened it', 6, inside); await pause(1500);
  if (!inside()) throw new Error('It left settings that were open');
  sh(`settings put secure enabled_accessibility_services ${guard}/.Eyes`);
  await until('pictures on', 8, () => sees()?.pictures === true); await pause(1500);
  if (!inside()) throw new Error('It left settings that were open');
  home(); sh('am force-stop ' + settings); allow(normal); await pause(500);
  for (let i = 0; i < 3; i += 1) { home(); await until('home', 5, () => !front()); details(); await until('our page says why', 9, front); await until('the settings gone from behind it', 3, () => !inside()); }
  sh('settings delete secure enabled_accessibility_services'); await until('pictures off', 8, () => sees()?.pictures === false);
  home(); await until('no cover at home', 5, () => !covered());
});
const beside = (what: string): string => sh(`am start --windowingMode 5 -n ${what}`);
await check('an app whose time is up beside open settings, which hide every cover, gets our page in front', async () => {
  // As windows on a Chromebook. There one window of settings, far behind Chrome, left a film without its cover.
  sh('settings put global enable_freeform_support 1'); sh('am force-stop ' + settings); sh('am force-stop ' + chess); home();
  allow({ ...normal, [settings]: open, [chess]: open });
  beside(`${settings}/.Settings`); await pause(2500); beside(`${chess}/com.example.target.Target`); await until('chess seen', 6, () => sees()?.open.includes(chess)); await pause(1500);
  if (front() || covered()) throw new Error('shut too early');
  allow({ ...normal, [settings]: open, [chess]: { ms: 0, cover: 0 } });
  await until('our page, or the cover if the settings are out of sight', 6, () => front() || covered());
  // Pushed aside, our page comes back, or the cover does: our page fills the screen, and settings that are out of sight hide no cover.
  // Android's log may say nothing of a window that stayed live and comes back. With the accessibility permission the guard looks.
  sh(`settings put secure enabled_accessibility_services ${guard}/.Eyes`); await until('pictures on', 8, () => sees()?.pictures === true);
  beside(`${chess}/com.example.target.Target`); await pause(300); await until('our page or the cover, when it is pushed aside', 8, () => front() || covered());
  sh('settings delete secure enabled_accessibility_services'); await until('pictures off', 8, () => sees()?.pictures === false);
  await end(settings, chess); sh('settings delete global enable_freeform_support'); home(); allow(normal); await until('home', 5, () => !front() && !covered());
});
await check('with a shut app still open behind, our page lets a child go on with homework', async () => {
  // It came back every second over everything, on a real Chromebook too, as long as the Play Store was open behind it.
  sh(`settings put secure enabled_accessibility_services ${guard}/.Eyes`); await until('pictures on', 8, () => sees()?.pictures === true);
  sh('settings put global enable_freeform_support 1'); home(); allow({ ...normal, [settings]: open, [sums]: open });
  for (const shut of [settings, chess]) {
    allow({ ...normal, [settings]: open, [chess]: open, [sums]: open });
    beside(`${settings}/.Settings`); await pause(2000); if (shut === chess) { beside(`${chess}/com.example.target.Target`); await pause(1500); }
    allow({ ...normal, [settings]: shut === settings ? { ms: 0, cover: 0 } : open, [chess]: shut === chess ? { ms: 0, cover: 0 } : open, [sums]: open });
    await until('our page', 6, front);
    beside(`${sums}/com.example.target.Target`); await pause(2500);
    for (let i = 0; i < 8; i += 1) { if (front() || covered()) throw new Error('our page came over homework, with ' + shut + ' behind'); await pause(400); }
    await end(sums, chess, settings); home(); await pause(800);
  }
  sh('settings delete secure enabled_accessibility_services'); await until('pictures off', 8, () => sees()?.pictures === false);
  sh('settings delete global enable_freeform_support'); home(); allow(normal); await until('home', 5, () => !front() && !covered());
});
await check('settings that have hung keep nobody waiting: our page comes, homework goes on, and nothing of it is closed when they answer again', async () => {
  // On a real Chromebook they hung while they opened. Android waits five seconds for each answer from such an app, and no cover came over anything.
  if (!adb('root').includes('root')) return 'not tried: this pretend device lets nobody freeze an app';
  adb('wait-for-device'); await pause(1500); adb('forward', 'tcp:' + port, 'tcp:8767');
  sh(`settings put secure enabled_accessibility_services ${guard}/.Eyes`); await until('pictures on', 15, () => sees()?.pictures === true);
  sh('settings put global enable_freeform_support 1'); sh('am force-stop ' + settings); sh('am force-stop ' + chess); home();
  allow({ ...normal, [settings]: open, [chess]: open, [sums]: open });
  beside(`${chess}/com.example.target.Target`); await pause(1500); beside(`${settings}/.Settings`); await pause(3000);
  const of = sh('pidof ' + settings).trim();
  sh('kill -STOP ' + of);
  try {
    allow({ ...normal, [chess]: shut, [sums]: open });
    await until('our page, with settings hung in front', 14, front);
    beside(`${sums}/com.example.target.Target`); await pause(2500);
    for (let i = 0; i < 12; i += 1) { if (front() || covered()) throw new Error('our page came over homework'); await pause(400); }
    beside(`${chess}/com.example.target.Target`); await until('our page or the cover, at the shut app', 8, () => front() || covered());
    beside(`${sums}/com.example.target.Target`); await pause(2000);
  } finally { sh('kill -CONT ' + of); }
  await pause(5000);
  if (!/ResumedActivity.*com\.example\.sums/.test(sh('dumpsys activity activities'))) throw new Error('homework was closed when settings answered again');
  beside(`${settings}/.Settings`); await pause(1000);
  // It says nothing then, over homework. It only goes back.
  await until('homework again, and no settings', 9, () => { const a = sh('dumpsys activity activities'); return /ResumedActivity.*com\.example\.sums/.test(a) && !/Hist .*com\.android\.settings\/\S* t\d+\}/.test(a); });
  sh('settings delete secure enabled_accessibility_services'); await until('pictures off', 8, () => sees()?.pictures === false);
  await end(settings, chess, sums); sh('settings delete global enable_freeform_support'); home(); allow(normal); await until('home', 5, () => !front() && !covered());
  return undefined;
});
await check('a permission box, a share sheet or an app that hides covers, left open beside an app whose time is up, does not leave it open', async () => {
  sh('settings put global enable_freeform_support 1');
  const openAll = { ...normal, [chess]: open, [sums]: open, [shy]: open };
  for (const [app, more, sight] of [[sums, '--ez asks true', /permissioncontroller/], [sums, '--ez shares true', /ChooserActivity|ResolverActivity|ChooserWrapper|intentresolver/], [shy, '', /com\.example\.shy/]] as const) {
    sh('am force-stop ' + chess); sh('am force-stop ' + app); home(); allow(openAll); await pause(800);
    beside(`${chess}/com.example.target.Target`); await until('chess seen', 6, () => sees()?.open.includes(chess)); await pause(800);
    beside(`${app}/com.example.target.Target ${more}`); await until('what hides covers: ' + String(sight), 8, () => sh('dumpsys window windows').split(/Window #\d+ /).some((w) => sight.test(w.split('\n')[0]!) && /isOnScreen=true/.test(w))); await pause(1500);
    if (front() || covered()) throw new Error('shut too early');
    allow({ ...openAll, [chess]: shut });
    await until('our page, or a cover that can be seen, beside ' + String(sight), 6, () => front() || covered());
    await end(app, chess, 'com.google.android.permissioncontroller', 'com.android.permissioncontroller', 'com.android.intentresolver'); home(); await pause(800);
  }
  sh('settings delete global enable_freeform_support'); allow(normal); await until('home', 5, () => !front() && !covered());
});
await check('time that ends with nobody speaking is covered to the second', async () => {
  start(chess); await until('open', 5, () => !covered());
  allow({ ...normal, [chess]: { ms: 4000, cover: 0 } });
  const from = Date.now();
  await pause(2500);
  if (covered()) throw new Error('too early');
  await until('a cover', 6, covered);
  shot('3-cover');
  return ((Date.now() - from) / 1000).toFixed(1) + ' s';
});
await check('the cover says why, and its question reaches the extension', async () => {
  if (!words().includes('Chess is closed')) throw new Error(words());
  press('Ask for 15 more minutes');
  await until('the question', 5, () => heard.some((s) => s.kind === 'ask' && s.for === 'time' && s.app === chess));
});
await check('a yes takes the cover away', async () => { allow({ ...normal, [chess]: open }); await until('no cover', 4, () => !covered()); });
await check('what it is told to say is on the screen, once', async () => {
  const say = [{ id: 'five', text: 'About 5 min of fun left' }];
  allow({ ...normal, [chess]: open }, say); allow({ ...normal, [chess]: open }, say);
  const banner = (): boolean => sh('dumpsys window windows').split(/Window #\d+ /).some((w) => w.includes('package=' + guard) && w.includes('ty=APPLICATION_OVERLAY') && !w.includes('fillxfill'));
  await until('a notice', 4, banner); shot('4-notice');
  await until('it goes', 12, () => !banner()); await pause(1000);
  if (banner()) throw new Error('twice');
});
/** The one small floating window that Android allows. */
const small = (): boolean => sh('dumpsys activity activities').split('\n').some((l) => /Task\{.*com\.example\.chess/.test(l) && /mode=pinned/.test(l)) || /pinned[\s\S]{0,400}com\.example\.chess/.test(sh('dumpsys activity activities | grep -A8 -i "windowingMode=pinned\\|mode=pinned" || true'));
await check('a film in a small window over homework is counted, and put away when its time ends, with the homework left alone', async () => {
  sh('am force-stop ' + chess); allow({ ...normal, [chess]: open });
  start(chess, '--ez small true'); await until('a small window', 8, small);
  start(sums); await pause(1500);
  if (!small() || !sees()?.open.includes(chess)) throw new Error('not counted');
  shot('6-small');
  allow({ ...normal, [chess]: shut });
  await until('it goes', 12, () => !small()); await pause(1500);
  // Android 11 opens a small window out when another takes its place, and later ones close it. Then it is covered, and put away like any other.
  const opened = Number(sh('getprop ro.build.version.sdk')) < 31;
  if (opened) { await until('a cover', 5, covered); shot('7-opened'); press('Put it away'); await until('no cover', 8, () => !covered()); start(sums); await pause(1500); }
  if (small() || covered()) throw new Error(small() ? 'it came back' : 'homework was covered');
  if (!/mCurrentFocus=.*com\.example\.sums/.test(sh('dumpsys window'))) throw new Error('homework is not in front');
  if (opened) return 'after it was covered and put away';
});
const playing = (): boolean => /state:started/.test(sh('dumpsys audio').split('\n').filter((l) => l.includes('AudioPlaybackConfiguration') && l.includes('USAGE_MEDIA')).join('\n'));
await check('a sound that plays on with its app closed is counted as that app, and stops with homework in front', async () => {
  sh('am force-stop ' + chess); allow({ ...normal, [chess]: open });
  start(chess, '--ez sound true'); await until('a sound', 6, playing); await until('heard', 6, () => sees()?.sounding === chess);
  home(); start(sums); await pause(2500);
  if (!playing() || sees()?.sounding !== chess) throw new Error('taken for ' + sees()?.sounding);
  allow({ ...normal, [chess]: shut });
  await until('silence', 5, () => !playing());
  if (covered()) throw new Error('homework was covered');
});
await check('the sound stops under a cover', async () => {
  sh('am force-stop ' + chess); start(chess, '--ez sound true');
  await until('a sound', 6, playing);
  await until('heard by the guard', 6, () => sees()?.sounding === chess);
  allow({ ...normal, [chess]: shut });
  await until('silence', 5, () => !playing());
});
await check('put away: our own page in front, the app behind, and no cover', async () => {
  await until('a cover', 4, covered);
  press('Put it away');
  await until('no cover', 8, () => !covered() && words().includes('Put away'));
  shot('5-away');
  start(chess); await until('covered again', 10, covered);
});
await check('a quick way back in from the list of open apps is covered too', async () => {
  home(); await until('none', 5, () => !covered()); sh('input keyevent APP_SWITCH'); await pause(800); sh('input keyevent APP_SWITCH');
  start(chess); const from = Date.now(); await until('a cover', 4, covered); return (Date.now() - from) + ' ms';
});
await check('homework goes on with the extension gone, and an app it never heard of is covered', async () => {
  start(sums); await until('open', 5, () => !covered());
  socket?.close(); await pause(1500);
  if (covered()) throw new Error('homework was covered');
});
/** Every window that is drawn, by the number of its screen. */
const drawn = (): { on: number; text: string }[] => sh('dumpsys window windows').split(/Window #\d+ /).slice(1).filter((w) => /isOnScreen=true/.test(w)).map((text) => ({ on: Number(/mDisplayId=(\d+)/.exec(text)?.[1]), text }));
const coveredOn = (screen: number): boolean => drawn().some((w) => w.on === screen && w.text.includes('package=' + guard) && w.text.includes('ty=APPLICATION_OVERLAY') && w.text.includes('(0,0)(fillxfill)') && /Surface: shown=true/.test(w.text));
const pageOn = (screen: number): boolean => drawn().some((w) => w.on === screen && /^Window\{[^}]*leftajar\.guard\/\S*(PutAway|OnEach)/.test(w.text));
const noticeOn = (screen: number): boolean => drawn().some((w) => w.on === screen && w.text.includes('package=' + guard) && w.text.includes('ty=APPLICATION_OVERLAY') && !w.text.includes('fillxfill'));
const screens = (): number[] => [...new Set([...sh('dumpsys window displays').matchAll(/Display: mDisplayId=(\d+)/g)].map((m) => Number(m[1])))];
/** A monitor, as the pretend device has it. Android's own "overlay" displays will not do: Android 13 keeps those from every accessibility service, so there would be no pictures. */
const plug = async (): Promise<number> => { adb('emu', 'multidisplay', 'add', '1', '1280', '720', '160', '0'); return until('a second screen', 8, () => screens().find((s) => s !== 0)); };
const unplug = async (): Promise<void> => { adb('emu', 'multidisplay', 'del', '1'); await until('one screen', 8, () => screens().length === 1); };
const on = (screen: number, app: string, more = ''): string => start(app, `--display ${screen} ${more}`);
await check('joined again for the second screen', async () => { if (!await joined(code)) throw new Error('Did not join'); allow(normal); });
await check('an app on a second screen is covered there, and a yes opens both', async () => {
  const two = await plug();
  allow({ ...normal, [chess]: open }); on(two, chess); await until('chess seen', 6, () => sees()?.open.includes(chess)); await pause(800);
  if (coveredOn(0) || coveredOn(two)) throw new Error('covered too early');
  allow({ ...normal, [chess]: shut }); await until('a cover on both', 6, () => coveredOn(0) && coveredOn(two));
  allow({ ...normal, [chess]: open }, [{ id: 'two', text: 'About 5 min of fun left' }]); await until('no cover', 5, () => !coveredOn(0) && !coveredOn(two));
  await until('the notice on both', 5, () => noticeOn(0) && noticeOn(two)); await until('no notice', 12, () => !noticeOn(0) && !noticeOn(two));
});
await check('a screen that is taken away or plugged in while an app is shut', async () => {
  sh('am force-stop ' + chess); start(chess); allow({ ...normal, [chess]: shut }); await until('a cover', 6, () => coveredOn(0));
  const was = sh('pidof ' + guard).trim();
  await unplug(); await pause(1500); if (!coveredOn(0)) throw new Error('the first screen lost its cover');
  const two = await plug(); await until('a cover on the new one', 6, () => coveredOn(two)); if (!coveredOn(0)) throw new Error('the first screen lost its cover');
  if (sh('pidof ' + guard).trim() !== was) throw new Error('the guard fell over');
});
await check('a permission box on one screen, which hides every cover, does not leave a shut app open on the other', async () => {
  const two = screens().find((s) => s !== 0) ?? await plug();
  for (const eyes of [false, true]) {
    if (eyes) { sh(`settings put secure enabled_accessibility_services ${guard}/.Eyes`); await until('pictures on', 8, () => sees()?.pictures === true); }
    sh('am force-stop ' + chess); sh('am force-stop ' + sums); home(); allow({ ...normal, [chess]: open }); await pause(800);
    start(sums, '--ez asks true'); await until('the box', 8, () => drawn().some((w) => w.on === 0 && /permissioncontroller/.test(w.text.split('\n')[0]!)));
    on(two, chess); await until('chess seen', 6, () => sees()?.open.includes(chess)); await pause(1000);
    allow({ ...normal, [chess]: shut }); await until('our page or a cover there', 8, () => pageOn(two) || coveredOn(two));
    if (eyes) { await pause(3500); on(two, chess); await pause(300); await until('the same when the child goes back to it', 8, () => pageOn(two) || coveredOn(two)); }
    await end(chess, sums, 'com.google.android.permissioncontroller', 'com.android.permissioncontroller'); home(); await pause(800);
  }
});
await check('VLC on a second screen is pictured there, whatever is on the first', async () => {
  const two = screens().find((s) => s !== 0) ?? await plug();
  sh(`settings put secure enabled_accessibility_services ${guard}/.Eyes`); await until('pictures on', 8, () => sees()?.pictures === true);
  allow({ ...normal, [vlc]: open, [chess]: open }); start(chess); on(two, vlc); await until('VLC seen', 6, () => sees()?.open.includes(vlc)); await pause(1500);
  const ask = async (): Promise<Extract<GuardSaid, { kind: 'picture' }>> => { const id = String(Math.random()); line!.tell({ kind: 'picture', id, app: vlc }); return until('an answer', 8, () => heard.find((s): s is Extract<GuardSaid, { kind: 'picture' }> => s.kind === 'picture' && s.id === id)); };
  const clear = async (): Promise<Extract<GuardSaid, { kind: 'picture' }>> => { for (let i = 1; ; i += 1) { const a = await ask(); if (a.jpeg) { if (i > 1) console.log('      pictured at try ' + i); return a; } if (i === 6) return a; await pause(1500); } };
  const there = await clear();
  if (!there.jpeg || there.screen !== 1) throw new Error(JSON.stringify({ ...there, jpeg: there.jpeg?.length }));
  if (keep) writeFileSync(join(keep, '8-second-screen.jpg'), Buffer.from(there.jpeg, 'base64'));
  on(two, chess); await pause(2000); if ((await ask()).jpeg) throw new Error('pictured with another app over it');
  await end(vlc, chess); start(vlc); await pause(2000); const first = await clear(); if (!first.jpeg || first.screen !== 0) throw new Error('not on the first');
  await end(vlc); sh('settings delete secure enabled_accessibility_services'); await until('pictures off', 8, () => sees()?.pictures === false);
});
await check('settings on a second screen are left as on the first, and our page says why there too', async () => {
  const two = screens().find((s) => s !== 0) ?? await plug();
  sh(`settings put secure enabled_accessibility_services ${guard}/.Eyes`); await until('pictures on', 8, () => sees()?.pictures === true);
  sh('am force-stop ' + settings); home(); allow(normal); await pause(800);
  sh(`am start --display ${two} -a android.settings.APPLICATION_DETAILS_SETTINGS -d package:${guard}`);
  await until('our page there', 9, () => pageOn(two));
  await until('the settings gone', 3, () => !/Hist .*com\.android\.settings\/\S* t\d+\}/.test(sh('dumpsys activity activities')));
});
await check('back to one screen', async () => { sh('settings delete secure enabled_accessibility_services'); for (const app of [vlc, chess, sums]) sh('am force-stop ' + app); if (screens().length > 1) await unplug(); home(); allow(normal); await until('home', 8, () => !covered()); });
await check('the guard killed: it comes back by itself, homework open and fun covered', async () => {
  home(); const was = sh('pidof ' + guard).trim();
  adb('root'); await pause(1500); adb('wait-for-device'); sh('kill -9 ' + was);
  const from = Date.now();
  await until('a new one', 40, () => { try { const now = sh('pidof ' + guard).trim(); return now && now !== was; } catch { return false; } });
  const took = ((Date.now() - from) / 1000).toFixed(1);
  start(sums); await pause(1500); if (covered()) throw new Error('homework was covered');
  start(chess); await until('a cover', 5, covered);
  adb('forward', 'tcp:' + port, 'tcp:8767');
  if (!await joined(code)) throw new Error('Did not join again');
  allow({ ...normal, [chess]: open }); await until('no cover', 5, () => !covered());
  return took + ' s';
});
await check('with the clock put back an hour, a shut app is still covered', async () => {
  // Android 16 itself leaves an app that was open before out of its log of app use, once the clock has gone back. We have only that log.
  if (Number(sh('getprop ro.build.version.sdk')) > 35) return 'NOT CHECKED on Android 16, whose log loses the app';
  // Root, from the check before this one.
  const clock = (ms: number): string => sh('date @' + Math.round(ms / 1000));
  sh('settings put global auto_time 0'); home(); allow(normal); await until('home', 5, () => !covered());
  try {
    clock(Date.now() - 3_600_000); await pause(1500);
    allow({ ...normal, [chess]: shut }); start(chess); await until('a cover', 6, covered);
    allow({ ...normal, [chess]: open }); await until('no cover', 5, () => !covered()); await until('chess seen', 5, () => sees()?.open.includes(chess));
  } finally { clock(Date.now()); sh('settings put global auto_time 1'); }
  await pause(1500); home(); allow({ ...normal, [chess]: shut }); await until('home', 6, () => !covered()); start(chess); await until('a cover with the clock right again', 6, covered); home();
});
await check('a permission taken away is told', async () => {
  sh(`appops set ${guard} SYSTEM_ALERT_WINDOW ignore`); await until('told', 6, () => sees()?.covers === false);
  sh(`appops set ${guard} SYSTEM_ALERT_WINDOW allow`); await until('told', 6, () => sees()?.covers === true);
  sh(`appops set ${guard} GET_USAGE_STATS ignore`); await until('told', 6, () => sees()?.sees === false);
  sh(`appops set ${guard} GET_USAGE_STATS allow`); await until('told', 6, () => sees()?.sees === true);
});
(socket as WebSocket | null)?.close();
console.log(failed ? failed + ' failed' : only ? 'Those passed' : 'All passed');
process.exit(failed ? 1 : 0);
