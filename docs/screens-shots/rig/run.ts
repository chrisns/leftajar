// run.ts evening | homework : acts a script out at true speed, by the clock, on the second VM.
import { writeFileSync } from 'node:fs';
import { carryOut, emptyDesk, evening, type Act } from '/earlier-project/prototypes/screens/fixtures/set/evening.ts';
import { doc, find, later, read, say, work } from '/earlier-project/prototypes/screens/fixtures/set/pages.ts';
import * as L from './lib.ts';
const name = process.argv[2]!;
const homework: Act[] = [
  { at: '16:00:05', do: 'open', tab: 'class', view: work.classroom },
  { at: '16:01:40', do: 'open', tab: 'rivers', view: doc.rivers, from: 'class' },
  { at: '16:03:20', do: 'change', tab: 'rivers', step: { do: 'write', line: '# The middle part, by Nell' } },
  { at: '16:04:28', do: 'change', tab: 'rivers', step: { do: 'write', line: 'The river bends from side to side.' } },
  { at: '16:06:12', do: 'open', tab: 'page', view: read.rivers, from: 'rivers' },
  { at: '16:07:45', do: 'change', tab: 'page', step: { do: 'move', scroll: 200 } },
  // Loads one second before a picture is due.
  { at: '16:08:29', do: 'open', tab: 'pyr', view: read.pyramids },
  { at: '16:10:05', do: 'front', tab: 'rivers' },
  { at: '16:11:10', do: 'change', tab: 'rivers', step: { do: 'write', line: 'These bends are called meanders.' } },
  { at: '16:12:50', do: 'open', tab: 'search', view: find.vikings },
  { at: '16:14:02', do: 'open', tab: 'vik', view: doc.vikings },
  { at: '16:14:40', do: 'change', tab: 'vik', step: { do: 'say', where: 'comments', said: say('h1', 'Wren Example', 'shall I draw the ship?') } },
  { at: '16:17:31', do: 'open', tab: 'sums', view: work.sums },
  { at: '16:20:05', do: 'open', tab: 'ships', view: read.longships, from: 'vik' },
  // Changes tab at the very second a picture is due.
  { at: '16:21:30', do: 'front', tab: 'vik' },
  { at: '16:22:40', do: 'open', tab: 'circ', view: doc.circuits },
];
const acts = name === 'evening' ? evening.acts : homework, minutes = name === 'evening' ? 86 : 25;
const sec = (t: string): number => { const [h = 0, m = 0, s = 0] = t.split(':').map(Number); return h * 3600 + m * 60 + s; };
const tabs = new Map<string, string>(), desk = emptyDesk(), log = (o: object): void => { L.log('run-' + name + '.jsonl', o); };
const js = (v: object): string => JSON.stringify(v);
const settle = async (id: string): Promise<void> => { for (let i = 0; i < 40; i++) { if (await L.ev(id, '!!window.fixture && document.readyState==="complete"').catch(() => false)) return; await L.wait(150); } throw new Error('page never ready'); };
const inFront = async (): Promise<void> => { for (const n of [desk.main[0], desk.beside]) if (n) await L.front(tabs.get(n)!); };
async function perform(act: Act): Promise<void> {
  carryOut(desk, act);
  switch (act.do) {
    case 'open': {
      let id: string;
      if (act.beside) id = await L.openWindow(act.view.url, { left: 640, top: 0, width: 640, height: 752 });
      else if (act.from) {
        const before = new Set((await L.list()).map((t) => t.id));
        await L.ev(tabs.get(act.from)!, 'void window.open(' + js(act.view.url as unknown as object) + ')', true);
        for (;;) { const t = (await L.list()).find((x) => x.type === 'page' && !before.has(x.id)); if (t) { id = t.id; break; } await L.wait(100); }
      } else id = await L.openTab(act.view.url);
      tabs.set(act.tab, id); await settle(id);
      // The page server knows each address's first look. Anything else is put right here.
      await L.ev(id, 'fixture.show(' + js(act.view) + '),fixture.ready()');
      break;
    }
    case 'close': await L.close(tabs.get(act.tab)!); tabs.delete(act.tab); await inFront(); break;
    case 'front': await L.front(tabs.get(act.tab)!); break;
    case 'change': case 'slide': {
      const v = desk.tabs.get(act.tab)!.view, id = tabs.get(act.tab)!;
      await L.ev(id, '(async()=>{const v=' + js(v) + ';if(location.href!==v.url)history.pushState(null,"",v.url);fixture.show(v);await fixture.ready()})()');
      break;
    }
    // Stands in for the lid: Search+L and typing the password. The screen really locks.
    case 'lid': if (act.is === 'shut') await L.q('key', 'meta_l-l'); else { await L.q('key', 'shift', '--', 'sleep', '1.5', '--', 'type', 'test0000', '--', 'sleep', '0.4', '--', 'key', 'ret'); await L.wait(1500); } break;
    // Stands in for an Android app: the Settings app, filling the screen. This machine has no Android.
    case 'outside-chrome': if (act.is === 'on') await L.q('key', 'meta_l', '--', 'sleep', '1.5', '--', 'type', 'settings', '--', 'sleep', '2.5', '--', 'key', 'ret', '--', 'sleep', '3', '--', 'click', '1128', '36'); else await L.q('key', 'ctrl-w'); break;
    case 'hands': break;
  }
}
const start = Math.ceil((Date.now() + 8_000) / 60_000) * 60_000, base = sec('16:00:00');
log({ start: new Date(start).toISOString(), name });
const at = (second: number): number => start + (second - base) * 1000;
const timed = async (second: number, what: () => Promise<void>, label: string): Promise<void> => {
  await L.wait(at(second) - Date.now());
  const began = Date.now();
  try { await what(); log({ did: label, script: second - base, late: began - at(second), took: Date.now() - began }); } catch (e) { log({ FAILED: label, script: second - base, why: String(e).slice(0, 300) }); }
};
const jobs: Promise<void>[] = [];
// Acts run one after another, so a slow one cannot tangle with the next.
jobs.push((async () => { for (const a of acts) await timed(sec(a.at), () => perform(a), a.at + ' ' + a.do + ' ' + ('tab' in a ? a.tab : a.is)); })());
for (let m = 0; m < minutes; m++) {
  const s = base + m * 60, clock = (): string => new Date(at(s)).toISOString().slice(11, 16);
  for (const k of [3, 21, 41]) jobs.push((async () => { await L.wait(at(s + k) - Date.now()); if (desk.handsOffSince === null && desk.lidOpen) await L.q('key', 'shift'); })());
  // Is the extension's worker running? Read from the list only: nothing attaches to it.
  for (const k of [15, 28, 33, 55]) jobs.push((async () => { await L.wait(at(s + k) - Date.now()); const w = (await L.list().catch(() => [])).find((t) => t.type === 'service_worker' && t.url.includes(L.EXT)); log({ minute: clock(), second: k, worker: w ? w.id.slice(0, 6) : 'asleep' }); })());
  jobs.push((async () => {
    await L.wait(at(s + 28) + 700 - Date.now());
    const seen = [];
    for (const n of [desk.beside, desk.main[0]]) if (n && tabs.has(n)) try { seen.push(JSON.parse(await L.ev(tabs.get(n)!, 'JSON.stringify({url:location.href,title:document.title,vis:document.visibilityState,ids:fixture.where().filter(x=>x.onScreen).map(x=>x.id)})'))); } catch (e) { seen.push({ tab: n, why: String(e).slice(0, 80) }); }
    log({ minute: clock(), script: '16:' + String(m).padStart(2, '0'), locked: !desk.lidOpen, outside: desk.outsideChrome, hands: desk.handsOffSince === null, seen });
    await L.wait(at(s + 31) - Date.now());
    const png = await L.vssh('screenshot /usr/local/shots/t.png >/dev/null 2>&1; sleep 0.4; screenshot /usr/local/shots/t.png >/dev/null 2>&1; base64 -w0 /usr/local/shots/t.png');
    writeFileSync(L.W + '/shots/t-' + name + '-' + clock().replace(':', '') + '.png', Buffer.from(png.trim(), 'base64'));
  })());
}
await Promise.all(jobs);
log({ done: true });
