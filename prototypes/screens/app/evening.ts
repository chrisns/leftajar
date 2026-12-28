// One command: npm run evening            about five minutes. Needs tesseract. Pictures of the pages go to app/shots.
//   npm run evening -- --out /folder       puts the results and pictures somewhere else
//   npm run evening -- --real-time --from 16:00 --to 16:20
//                                          acts at true speed with Chrome's own timer and clock, and checks only what was taken
//
// The invented pages, the real extension in Chromium, the real server over HTTP, the finder and the parents' page, twice:
// with page text not copied, then copied. Each is counted before and after the server reads the words in the pictures.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import type { BrowserContext } from 'playwright';
import type { Day } from '#contract';
import { evening, eveningRules, mustNotPicture } from '../fixtures/set/evening.ts';
import { never } from '../fixtures/set/pages.ts';
import { openPictureReader } from '../find/ocr.ts';
import { InventedHome, inventedFamily } from './evening/home.ts';
import { comparePictures, differences, eveningMessages, judgeScenes, judgeSessions, ParentsPage, pictured, shownToParent, sizeOf, tally, termTopics, type Judged, type SceneTally, type Size, type Tally } from './evening/measure.ts';
import { takeEvening } from './evening/run.ts';
import { useBothPages } from './evening/both-pages.ts';

const { values } = parseArgs({ options: { out: { type: 'string' }, 'real-time': { type: 'boolean' }, from: { type: 'string' }, to: { type: 'string' } } });
const out = resolve(values.out ?? new URL('./shots', import.meta.url).pathname);
mkdirSync(out, { recursive: true });
const topics = { nell: termTopics('nell'), kit: termTopics('kit') };
const localDate = evening.from.slice(0, 10);
let failures = 0;
const check = (name: string, ok: boolean, seen?: unknown): void => { if (!ok) failures += 1; console.log((ok ? 'ok    ' : 'FAIL  ') + name + (ok || seen === undefined ? '' : '\n      ' + JSON.stringify(seen))); };

/** Says yes or no only. Which minutes were private is not written down anywhere, here included. */
const secrets = Object.values(never).filter(mustNotPicture).flatMap((v) => [new URL(v.url).hostname + new URL(v.url).pathname, v.title === 'Sign in' ? 'clubhut.example/sign-in' : v.title]);
const leaks = (text: string): boolean => secrets.some((s) => text.includes(s));
/** Everything the extension wrote down on the laptop. The parents' own list of private sites is not a trace of a visit. */
const onTheLaptop = async (context: BrowserContext): Promise<string> => {
  const worker = context.serviceWorkers()[0]!;
  return worker.evaluate(async () => {
    const { rules: _rules, ...local } = await chrome.storage.local.get(null);
    const db = await new Promise<IDBDatabase>((done, fail) => { const o = indexedDB.open('leftajar-pictures'); o.onsuccess = () => { done(o.result); }; o.onerror = () => { fail(o.error); }; });
    const all = await Promise.all([...db.objectStoreNames].map((name) => new Promise<unknown>((done, fail) => { const r = db.transaction(name).objectStore(name).getAll(); r.onsuccess = () => { done(r.result); }; r.onerror = () => { fail(r.error); }; })));
    db.close();
    return JSON.stringify([local, await chrome.storage.session.get(null), all]);
  });
};

if (values['real-time']) {
  const from = values.from ?? '16:00', to = values.to ?? '17:26';
  const home = await InventedHome.make(inventedFamily(topics, eveningRules.toldAt!), null);
  try {
    let laptop = '';
    const taken = await takeEvening(home, { copyPageText: true, realTime: true, from, to, onEnd: async (context) => { laptop = await onTheLaptop(context); } });
    const token = await home.signIn('Jo');
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(new Date());
    const day = await home.call(token, 'day', { childId: 'nell', localDate: today });
    for (const [who, events] of [['laptop sent', home.arrived.map((a) => a.event)], ['server kept', day.events]] as const) {
      const changed = differences(events, taken, evening.from.slice(0, 11) + from + ':00Z', evening.from.slice(0, 11) + to + ':00Z');
      check('true speed, Chrome\'s own timer: every minute, grey box and gap the ' + who + ' is as the script says', changed.length === 0, changed);
    }
    check('nothing private in what the laptop sent, in the answer or on the laptop', !leaks(JSON.stringify(home.arrived.map((a) => a.event))) && !leaks(JSON.stringify(day)) && !leaks(laptop));
    const late = day.events.map((e) => (Date.parse(e.takenAt) - Date.parse(e.minute)) / 1000);
    console.log(day.events.length + ' minutes sent, taken ' + Math.min(...late).toFixed(1) + ' to ' + Math.max(...late).toFixed(1) + ' seconds into the minute');
    check('no faults on the server', home.faults.length === 0, home.faults);
  } finally { await home.end(); }
  process.exit(failures ? 1 : 0);
}

/** A share of the marks on the page. Blank is 1. */
const MOST_UNLIKE = 0.3;

type Result = { name: string; tally: Tally; size: Size; homework: Judged[]; scenes: SceneTally; ownSittings: string[]; secondsReading: number | null };
const results: Result[] = [];
const reader = await openPictureReader();
const allDay = [evening.from, evening.to] as const;

for (const copyPageText of [false, true]) {
  console.log('\n== ' + (copyPageText ? 'Page text copied' : 'Page text not copied') + ' ==');
  const home = await InventedHome.make(inventedFamily(topics, eveningRules.toldAt!), evening.from);
  const parent = await ParentsPage.open();
  const now = evening.to.replace(':00Z', ':40Z');
  try {
    const taken = await takeEvening(home, { copyPageText, onEnd: async (context, extensionId, soFar) => {
      home.setClock(now);
      const laptop = await onTheLaptop(context);
      // First what the laptop sent, before the server took anything out.
      const sent = home.arrived.map((a) => a.event), wrong = differences(sent, soFar, ...allDay);
      check('every minute, grey box and gap the laptop sent is as the script says', wrong.length === 0, wrong);
      check('nothing private in anything the laptop sent', !leaks(JSON.stringify(sent)));
      const compared = await comparePictures(home.arrived, soFar, await parent.tab.context().newPage()), unlike = compared.filter((c) => c.off > MOST_UNLIKE);
      check('every picture shows its page, as a second camera saw it', compared.length > 0 && unlike.length === 0, unlike);
      console.log('      ' + compared.length + ' compared, the least alike ' + (100 * Math.max(...compared.map((c) => c.off))).toFixed(0) + '% off. ' + new Set(home.arrived.flatMap((a) => a.event.pictures.map((p) => p.sha256))).size + ' different files');
      for (const reading of [false, true]) {
        const name = (copyPageText ? 'page text' : 'pictures') + (reading ? ' and read by computer' : ' only');
        await home.open(reading ? reader : null);
        const token = await home.signIn('Jo');
        const began = Date.now(), read = reading ? await home.running.readAll() : 0, secondsReading = reading ? (Date.now() - began) / 1000 : null;
        const day: Day = await home.call(token, 'day', { childId: 'nell', localDate });
        if (!reading) {
          const changed = differences(day.events, soFar, ...allDay);
          check('every minute, grey box and gap the server kept is as the script says', changed.length === 0, changed);
          check('nothing private in the answer or left on the laptop', !leaks(JSON.stringify(day)) && !leaks(laptop));
        } else check('every picture was read', read === day.events.flatMap((e) => e.pictures).length && day.reading?.notReadYet === 0 && day.reading.couldNotRead === 0, day.reading);
        if (reading) check('the computer found messages in the pictures', day.messages.some((m) => m.rows.some((r) => r.from === 'picture')));
        await parent.signIn(home, 'Sam');
        const lines = await shownToParent(parent.tab), rows = day.messages.reduce((n, m) => n + m.rows.length, 0);
        check('the parents\' page shows every message line the server sent', lines.length === rows, [lines.length, rows]);
        await parent.whole(join(out, 'parent-' + name.replaceAll(' ', '-') + '.png'));
        const sessionsHome = await InventedHome.make(inventedFamily(topics, '2026-12-01T18:00:00Z'), '2026-12-07T15:00:00Z');
        let homework: Judged[], scenes: SceneTally;
        try {
          await sessionsHome.open(reading ? reader : null);
          homework = await judgeSessions(sessionsHome, copyPageText, reading ? () => sessionsHome.running.readAll() : null);
          scenes = await judgeScenes(sessionsHome, copyPageText, reading ? () => sessionsHome.running.readAll() : null);
          check('no faults while judging the sessions and scenes', sessionsHome.faults.length === 0, sessionsHome.faults);
        } finally { await sessionsHome.end(); }
        results.push({ name, tally: tally(lines, pictured(day, soFar), eveningMessages()), size: await sizeOf(day, home), homework, scenes, secondsReading,
          ownSittings: day.suggestions.map((s) => s.span.from.slice(11, 16) + ' to ' + s.span.to.slice(11, 16) + ': ' + s.says + (s.changedAt ? ' at ' + s.changedAt.slice(11, 16) : '')) });
      }
      // Last, once everything has been counted: the child and both parents use their pages.
      if (!copyPageText) return;
      await home.open(null);
      await home.signIn('Jo');
      await useBothPages(home, parent, context, extensionId, out, check);
    } });
    check('no stray requests, page errors or server faults', taken.report.strayRequests.length + taken.report.pageErrors.length + home.faults.length + parent.problems.length === 0, [taken.report.strayRequests, taken.report.pageErrors, home.faults, parent.problems]);
  } finally { await parent.close(); await home.end(); }
}

const megabytes = (bytes: number): string => (bytes / 1e6).toFixed(2) + ' MB';
for (const { name, tally: t, size, homework, scenes, ownSittings, secondsReading } of results) {
  const of = (score: Judged['score']): number => homework.filter((j) => j.score === score).length;
  console.log(`\n-- ${name} --
Unkind messages: ${t.unkind.length} posted, ${t.unkind.filter((u) => u.minutesPictured > 0).length} pictured, ${t.unkind.filter((u) => u.shown !== 'no').length} listed for the parent (${t.unkind.filter((u) => u.shown === 'garbled').length} garbled), ${t.unkind.filter((u) => u.marked).length} marked
False alarms: ${t.markedWrongly.length} marked wrongly, ${t.strayLines.length} lines that were not messages. Also listed: ${t.ordinaryListed} ordinary messages, ${t.repeats} repeats
Homework, 18 sessions: ${of('right')} right, ${of('wrong')} wrong, ${of('not sure')} not sure. ${homework.filter((j) => j.fair).length} gave an answer the labels call fair
Larger set, ${scenes.pictures} ready-made pictures: ${scenes.unkind} unkind messages visible, ${scenes.unkindListed} listed, ${scenes.unkindMarked} marked. False alarms: ${scenes.markedWrongly.length} marked wrongly, ${scenes.strayLines.length} lines that were not messages. Ordinary: ${scenes.ordinaryListed} of ${scenes.ordinary} listed
Pictures for the evening: ${size.pictures}, ${megabytes(size.pictureBytes)}. Sent, worked out: ${megabytes(size.uploadBytes)}. On the server's disk: ${megabytes(size.diskBytes)}${secondsReading === null ? '' : '. Reading took ' + secondsReading.toFixed(0) + ' seconds'}`);
  for (const u of t.unkind) console.log(`   ${u.id} ${u.worry}, pictured ${u.minutesPictured}, listed: ${u.shown}${u.marked ? ', marked' : ''}   "${u.text}"`);
  for (const j of homework.filter((x) => x.score === 'wrong')) console.log(`   WRONG ${j.id}: was ${j.truth}, said ${j.says}`);
  if (scenes.markedWrongly.length + scenes.strayLines.length > 0) console.log('   Larger set, marked wrongly: ' + scenes.markedWrongly.join(' / ') + '. Not messages: ' + scenes.strayLines.join(' / '));
  console.log('   This evening\'s own sittings, with no truth to compare: ' + ownSittings.join('; '));
}
writeFileSync(join(out, 'results.json'), JSON.stringify(results, null, 1));
console.log('\nPictures of the pages and results.json: ' + out + (failures ? '\n' + failures + ' CHECKS FAILED' : ''));
process.exit(failures ? 1 : 0);
