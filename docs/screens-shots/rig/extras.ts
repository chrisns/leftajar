import { spawn, execFileSync } from 'node:child_process';
import { openSync, readFileSync, writeFileSync } from 'node:fs';
import * as L from './lib.ts';
const F = 'run-extras.jsonl', log = (o: object): void => L.log(F, o);
const doc = 'https://docs.google.com/document/d/invented-rivers/edit?tab=t.0', notes = 'https://docs.google.com/document/d/invented-vikings/edit?tab=t.0', help = 'https://www.childline.org.uk/invented-page';
let M = Math.ceil((Date.now() + 3000) / 60_000) * 60_000;
const at = (s: number): Promise<void> => L.wait(M + s * 1000 - Date.now());
const clock = (): string => new Date(M).toISOString().slice(11, 16);
const shot = async (n: string): Promise<void> => { const b = await L.vssh('screenshot /usr/local/shots/t.png >/dev/null 2>&1; sleep 0.6; screenshot /usr/local/shots/t.png >/dev/null 2>&1; base64 -w0 /usr/local/shots/t.png'); writeFileSync(L.W + '/shots/x-' + n + '.png', Buffer.from(b.trim(), 'base64')); };
const closeAll = async (): Promise<void> => { for (const t of await L.list()) if (t.type === 'page' && !t.url.startsWith('chrome://newtab')) await L.close(t.id); await L.wait(400); };
const viaPage = async (js: string): Promise<any> => { const t = await L.openTab('chrome-extension://' + L.EXT + '/waiting.html'); await L.wait(1500); const r = await L.ev(t, js); await L.close(t); return r; };
const split = (a: string, b: string): Promise<any> => viaPage('(async()=>{const t=await chrome.tabs.query({});const f=(u)=>t.find(x=>x.url===u).id;await chrome.tabs.createSplit([f(' + JSON.stringify(a) + '),f(' + JSON.stringify(b) + ')]);await chrome.tabs.update(f(' + JSON.stringify(b) + '),{active:true});return "split"})()');
const worker = async (): Promise<string> => (await L.list()).find((t) => t.type === 'service_worker' && t.url.includes(L.EXT))?.id.slice(0, 6) ?? 'asleep';
const minute = async (name: string, before: () => Promise<unknown>, atHalf?: () => Promise<unknown>): Promise<void> => {
  await at(3); try { log({ minute: clock(), name, did: await before() }); } catch (e) { log({ minute: clock(), name, FAILED: String(e).slice(0, 300) }); }
  await at(24); await L.q('key', 'shift');
  if (atHalf) { await at(30.2); log({ minute: clock(), half: await atHalf() }); }
  await at(34); await shot(name); log({ minute: clock(), worker: await worker() });
  await at(46); M += 60_000;
};
let home: number | null = null;
const homePid = (): number => home ?? Number(readFileSync(L.W + '/home.pid', 'utf8'));
const startHome = (): void => { const o = openSync(L.W + '/home.log', 'a'); const p = spawn('node', ['/earlier-project/prototypes/screens/app/main.ts', L.W + '/data', L.W + '/family.json'], { env: { ...process.env, PORT: '28787' }, detached: true, stdio: ['ignore', o, o] }); p.unref(); home = p.pid!; writeFileSync(L.W + '/home.pid', String(home)); };
const kill = (): Promise<string> => L.vssh("date -u +%T.%N; P=$(pgrep -f -- '--extension-process'); echo pids $P; kill -9 $P; sleep 0.3; date -u +%T.%N; pgrep -f -- '--extension-process' | tr '\\n' ' '");

await minute('split-doc-active-help-beside', async () => { await closeAll(); await L.openTab(help); await L.openTab(doc); await L.wait(1500); return split(help, doc); });
await minute('split-help-active', async () => { await closeAll(); await L.openTab(help); await L.openTab(doc); await L.wait(1500); return split(doc, help); });
await minute('full-screen', async () => { await closeAll(); const t = await L.openTab('https://cloudgame.example/play/invented-racer'); await L.wait(2000); return L.ev(t, 'document.documentElement.requestFullscreen().then(()=>innerWidth+"x"+innerHeight+" "+!!document.fullscreenElement)', true); });
await minute('launcher-open', async () => { await closeAll(); await L.openTab(doc); await L.wait(1500); return L.q('key', 'meta_l'); });
await minute('snapped-side-by-side', async () => { await L.q('key', 'esc'); await closeAll(); await L.openTab(doc); await L.wait(1500); await L.q('key', 'alt-bracket_left', '--', 'sleep', '1', '--', 'key', 'esc'); await L.openWindow(notes, { left: 640, top: 0, width: 640, height: 752 }); await L.wait(500); return L.q('key', 'alt-bracket_right', '--', 'sleep', '1.5'); });
await minute('home-stopped', async () => { await closeAll(); await L.openTab(doc); process.kill(homePid(), 'SIGTERM'); await L.wait(2500); return 'answers: ' + await fetch(L.HOME + '/').then((r) => r.status, () => 'nobody'); });
await minute('away-and-killed-while-taking', async () => 'plain', kill);
await minute('away-plain', async () => 'plain');
await minute('away-toolbar-page', async () => { const t = await L.openTab('chrome-extension://' + L.EXT + '/waiting.html'); await L.wait(2500); const words = await L.ev(t, 'document.body.innerText'); await shot('waiting-page'); await L.close(t); return words; });
await minute('home-back', async () => { startHome(); await L.wait(3000); return 'answers: ' + await fetch(L.HOME + '/').then((r) => r.status, () => 'nobody'); });
await minute('home-back-2', async () => { return 'plain'; }, async () => 'then kill at 45');
log({ killedBetween: await kill() });
await minute('after-kill-between', async () => 'plain');
// The sign after Settings is closed: looked at every few seconds until the next picture.
await minute('sign-after-settings', async () => { await L.q('key', 'meta_l', '--', 'sleep', '1.5', '--', 'type', 'settings', '--', 'sleep', '2.5', '--', 'key', 'ret', '--', 'sleep', '3'); await L.q('key', 'ctrl-w'); await L.wait(1500); await shot('sign-1'); await L.wait(4000); await shot('sign-2'); return 'looked'; });
log({ done: true });
