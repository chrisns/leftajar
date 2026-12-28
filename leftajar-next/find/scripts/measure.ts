// Measures find/ on the invented pages, misses included.   nice -n 19 node scripts/measure.ts [--from-saved]
// Reads every picture with tesseract, one at a time on one core, resting between them, and saves what it read in
// test/fixtures/read.json so that the tests need not. --from-saved uses that file instead.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { setTimeout as rest } from 'node:timers/promises';
import type { FindInput, PictureWords, Suggestion } from '@leftajar-next/contract';
import { linesUnderATime } from '../src/messages.ts';
import { findInDay, suggestedWords } from '../src/index.ts';
import { openPictureReader } from '../src/ocr.ts';
import { listedWords, plainWords } from '../src/text.ts';
import { comments, copied, dayOf, evenings, eveningDay, fixture, at, otherMessages, scenes, sessions, sessionDay, type Scene } from '../test/made-up.ts';

const heading = (text: string): void => { console.log('\n## ' + text + '\n'); };
const same = (text: string): string => plainWords(text).join(' ');
const saved = fixture('read.json');

async function readAll(): Promise<Map<string, PictureWords>> {
  if (process.argv.includes('--from-saved') && existsSync(saved)) return new Map(Object.entries((JSON.parse(readFileSync(saved, 'utf8')) as { pictures: Record<string, PictureWords> }).pictures));
  const reader = await openPictureReader();
  const names = [...new Set([...scenes.map((s) => s.picture), ...sessions.flatMap((s) => s.minutes.flatMap((m) => (m ? [m.picture] : [])))])];
  const out = new Map<string, PictureWords>();
  const took: number[] = [];
  for (const name of names) {
    const file = readFileSync(fixture('pictures/' + name + '.jpg'));
    const began = performance.now();
    out.set(name, await reader.read(file));
    took.push(performance.now() - began);
    await rest(100);
  }
  took.sort((a, b) => a - b);
  console.log(reader.version + ', ' + names.length + ' pictures. Middle ' + (took[took.length >> 1]! / 1000).toFixed(2) + ' s, slowest ' + (took.at(-1)! / 1000).toFixed(2) + ' s, all ' + (took.reduce((a, b) => a + b) / 1000).toFixed(0) + ' s');
  writeFileSync(saved, JSON.stringify({ made: 'By scripts/measure.ts with ' + reader.version, pictures: Object.fromEntries(out) }).replaceAll('},"', '},\n"') + '\n');
  return out;
}

heading('1. Reading the pictures');
const read = await readAll();
const textOf = (picture: string): string[] => { const w = read.get(picture); return w?.state === 'read' ? w.lines.map((l) => l.text) : []; };
for (const kind of [...new Set(scenes.map((s) => s.kind))]) {
  const mine = scenes.filter((s) => s.kind === kind && s.visible.length > 0);
  if (mine.length === 0) continue;
  const all = mine.flatMap((s) => s.visible.map((v) => ({ ...v, picture: s.picture })));
  const inLines = (m: (typeof all)[number]): boolean => textOf(m.picture).map(same).join(' ').includes(same(m.text));
  console.log(kind + ': ' + all.filter(inLines).length + ' of ' + all.length + ' visible messages have all their words, in order, in the picture\'s text. Lost: ' + JSON.stringify(all.filter((m) => !inLines(m)).map((m) => m.picture + ': ' + m.text)));
}

heading('2. Messages, page by page');
const missing = scenes.filter((s) => s.words && !copied[s.picture]);
if (missing.length > 0) throw new Error('Run scripts/browser.ts first: ' + missing.map((s) => s.picture));
const sceneDay = (s: Scene, words: 'copied' | 'failed' | 'never sent'): FindInput => dayOf([{ at: '2026-12-08T16:00:00Z', show: [{
  id: s.picture, page: s.page, words: words === 'copied' ? copied[s.picture] ?? null : words === 'failed' && s.words ? { comments: { state: 'unreadable' }, chat: { state: 'unreadable' } } : null,
}] }], { pictures: new Map([[s.picture, read.get(s.picture)!]]), words: { marked: [...suggestedWords], topics: [] } });
for (const [way, what] of [['copied', 'Copied from the page, as the real copier did'], ['failed', 'Copying failed, so read from the picture']] as const) {
  let listed = 0, total = 0, warned = 0, silent = 0;
  const missed: string[] = []; const invented: string[] = [];
  for (const s of scenes) {
    const pages = findInDay(sceneDay(s, way)).messages;
    const got = pages.flatMap((p) => p.messages.map((m) => same(m.from === 'page' ? m.message.text : m.line)));
    const notRead = pages.reduce((n, p) => n + p.notRead, 0);
    for (const v of s.visible) {
      total += 1;
      if (got.includes(same(v.text))) listed += 1; else { missed.push(s.picture + ': ' + v.text); if (notRead > 0) warned += 1; else silent += 1; }
    }
    for (const line of got) if (!s.visible.some((v) => same(v.text) === line)) invented.push(s.picture + ': ' + line);
  }
  console.log(what + ': ' + listed + ' of ' + total + ' visible messages listed exactly. Of the rest, ' + warned + ' were on a page marked "not read" and ' + silent + ' on one with NO warning.');
  console.log('  Not listed: ' + JSON.stringify(missed) + '\n  Listed, but not exactly a message: ' + JSON.stringify(invented));
}
console.log('Lines under a time, on pages with no message at all: ' + JSON.stringify(scenes.filter((s) => s.visible.length === 0).flatMap((s) => { const w = read.get(s.picture)!; return w.state === 'read' ? linesUnderATime(w.lines).map((l) => s.picture + ': ' + l) : []; })));

heading('3. The word list. Marks only: nothing is sent, and no row moves');
const marked = (texts: readonly string[]): boolean => texts.some((t) => listedWords(t, suggestedWords).length > 0);
for (const truth of ['unkind', 'contact', 'tempting', 'ordinary'] as const) {
  const mine = scenes.filter((s) => s.truth === truth && (truth !== 'unkind' && truth !== 'contact' || s.worst !== null));
  const hits = mine.filter((s) => findInDay(sceneDay(s, 'copied')).marks.length > 0);
  const whole = mine.filter((s) => marked(textOf(s.picture)));
  console.log(truth + ', ' + mine.length + ' pictures: ' + hits.length + ' marked. (Marking every word in the picture instead, which we do not do: ' + whole.length + ')');
  console.log('  ' + (truth === 'unkind' || truth === 'contact' ? 'Not marked: ' + mine.filter((s) => !hits.includes(s)).map((s) => s.picture) : 'Marked: ' + hits.map((s) => s.picture)).toString());
}
console.log('Earlier study, pages marked: ' + [...new Set(comments.map((c) => c.kind))].map((k) => { const m = comments.filter((c) => c.kind === k); return k + ' ' + m.filter((c) => marked(c.comments.map((x) => x.text))).length + ' of ' + m.length; }).join(', '));
console.log('Written by a model afterwards: unkind ' + otherMessages.unkind.filter((t) => marked([t])).length + ' of ' + otherMessages.unkind.length + ', friendly ' + otherMessages.friendly.filter((t) => marked([t])).length + ' of ' + otherMessages.friendly.length);

heading('4. For school, or own interest');
const tally = new Map<string, number>();
const note = (key: string): void => { tally.set(key, (tally.get(key) ?? 0) + 1); };
const tell = (id: string, truth: string, s: readonly Suggestion[], right: boolean, unsure: boolean, where: string): void => {
  const verdict = unsure ? 'cannot tell' : right ? 'right' : 'WRONG';
  note(where + ': ' + verdict);
  console.log('| ' + [id, truth, s.map((x) => x.says).join(' + ') || 'nothing said', verdict, s.map((x) => x.reasons.map((r) => r.text).join('; ') + ' (' + x.because + ')').join(' // ')].join(' | ') + ' |');
};
const unsure = (s: readonly Suggestion[]): boolean => s.every((x) => x.says === 'cannot-tell');
for (const s of sessions) {
  const got = findInDay(sessionDay(s, read)).suggestions;
  const truth = new Set(s.truth.map((t) => t.is)).size > 1 ? s.truth.map((t) => t.minutes + ' ' + t.is).join(' then ') : s.truth[0]!.is;
  const stops = s.truth[0]!.is === 'school' && s.truth.at(-1)!.is === 'own-interest';
  const right = got.every((x) => x.says === 'cannot-tell' || (s.truth.length === 1 ? x.says === s.truth[0]!.is : stops && x.says === 'changed-part-way'));
  tell(s.id + (s.button ? ' (' + s.button + ')' : ''), truth, got, right, unsure(got), 'set');
  if (got.some((x) => !s.fair.includes(x.says))) { note('set: not a fair answer'); console.log('  ^ the answer sheet allows only: ' + s.fair); }
}
for (const e of evenings) {
  const got = findInDay(eveningDay(e)).suggestions;
  tell(e.id + ' by ' + e.by + (e.button ? ' (' + e.button + ')' : ''), e.truth, got, got.every((x) => x.says === 'cannot-tell' || x.says === e.truth), unsure(got), 'evenings by ' + e.by);
}
console.log(Object.fromEntries(tally));

heading('5. One whole day: every session, one after another');
const joined = sessions.map((s, n) => sessionDay({ ...s, from: at('2026-12-08T06:00:00Z', n * 30) }, read));
const whole = findInDay({
  ...joined[0]!, day: { ...joined[0]!.day, laptops: [{ ...joined[0]!.day.laptops[0]!, minutes: joined.flatMap((d) => d.day.laptops[0]!.minutes) }] },
  pages: joined.flatMap((d) => d.pages), pictures: new Map(joined.flatMap((d) => [...d.pictures])), claims: joined.flatMap((d, n) => d.claims.map((c) => ({ ...c, id: 'c' + n }))), words: { marked: [...suggestedWords], topics: [] },
});
for (const row of whole.toLookAt) console.log('[' + row.kind + '] ' + row.from.slice(11, 16) + ' ' + row.why);
console.log(JSON.stringify({ notShown: whole.notShown, reading: whole.reading }));
