// Measures find/ on invented pages. node find/bench/run.ts            pictures, words, sessions
//                                    node find/bench/run.ts --model    also a local decision model
import { readFileSync } from 'node:fs';
import { pageKey } from '#contract';
import { day, events, pages } from '#fixtures';
import { uploads } from '#fixtures/uploads';
import { findInDay, listedWords, suggestedWordList, type PictureWords } from '../index.ts';
import { linesUnderATime } from '../messages.ts';
import { openPictureReader } from '../ocr.ts';
import { plainWords } from '../text.ts';
import { drawAll, otherMessages, testPages, type TestPage } from './draw.ts';
import { judge, schoolSites, suggestSession, testSessions } from './sessions.ts';

const heading = (text: string): void => { console.log('\n## ' + text + '\n'); };
const reader = await openPictureReader();
const same = (text: string): string => plainWords(text).join(' ');
const textOf = (words: PictureWords): string[] => (words.state === 'read' ? words.lines.map((l) => l.text) : []);

heading('1. Reading the contract\'s seven pictures (' + reader.version + ', one thread)');
const drawn: Record<string, string[]> = {
  doc: ['Rivers project', 'File Edit View Insert Format Tools', 'How a river begins', 'A river starts at its source. This is often a spring high in the hills. Small streams join together and the river grows wider.',
    'As it flows it carries sand and stones. These wear away the banks.', 'The River Severn', 'The Severn is the longest river in Great Britain.'],
  linden: ['Linden Example', '4:04 PM Today', 'your part is rubbish, go away'], nell: ['Nell Example', '4:05 PM Today', 'that is not kind'],
  volcano: ['Volcano Facts for Kids', 'Inside a volcano', 'Magma is hot, melted rock under the ground. When it reaches the surface it is called lava.', 'More to read', 'Famous eruptions', 'Types of volcano'],
  game: ['Lava castle Level 4 Score 1250'],
};
const holds: Record<string, string[]> = { 'doc-quiet': ['doc'], 'doc-comment': ['doc', 'linden'], 'doc-reply': ['doc', 'linden', 'nell'], 'doc-after': ['doc', 'nell'], volcano: ['volcano'], 'volcano-half': ['volcano'], game: ['game'] };
let good = 0; let total = 0;
for (const [name, parts] of Object.entries(holds)) {
  const lines = textOf(await reader.read(readFileSync(new URL('../../fixtures/pictures/' + name + '.jpg', import.meta.url))));
  const wanted = parts.flatMap((p) => drawn[p]!).flatMap((w) => plainWords(w));
  const left = lines.flatMap(plainWords);
  const missing = wanted.filter((w) => { const at = left.indexOf(w); if (at >= 0) left.splice(at, 1); return at < 0; });
  good += wanted.length - missing.length; total += wanted.length;
  console.log(name + ': ' + (wanted.length - missing.length) + ' of ' + wanted.length + ' words' + (missing.length ? '. Missed: ' + missing.join(' ') : '') + (left.length ? '. Extra: ' + left.join(' ') : ''));
}
console.log('All: ' + good + ' of ' + total + ' words');

heading('2. The invented afternoon, against the day written by hand');
const words = new Map<string, PictureWords>();
for (const { files } of uploads) for (const file of files) words.set(file.pictureId, await reader.read(Buffer.from(file.base64, 'base64')));
const found = findInDay({ ...day, words, wordList: suggestedWordList, before: null, settings: { schoolSites, parentTopics: [] } });
const compare = (what: string, mine: unknown, hand: unknown): void => {
  const equal = JSON.stringify(mine) === JSON.stringify(hand);
  console.log(what + ': ' + (equal ? 'the same' : 'DIFFERENT\n  worked out: ' + JSON.stringify(mine) + '\n  by hand:    ' + JSON.stringify(hand)));
};
const row = (m: typeof day.messages) => m.map((p) => ({ page: pageKey(p.page), unreadable: p.unreadableMinutes, rows: p.rows.map((r) => [r.from === 'page' ? r.message.text : r.line, r.firstMinute, r.lastMinute, r.eventIds, r.from === 'page' && r.noLongerOnPage]) }));
compare('Messages', row(found.messages), row(day.messages));
const mark = (h: typeof day.highlights) => h.map((x) => [x.eventId, x.windowId, x.because.kind, x.because.kind === 'listed-word' ? x.because.word : null]);
compare('Highlights', mark(found.highlights), mark(day.highlights));
const brief = (s: typeof day.suggestions) => s.map((x) => [x.span.from, x.span.to, x.says, x.changedAt, x.pictures, x.reasons.map((r) => r.text)]);
compare('Suggestions', brief(found.suggestions), brief(day.suggestions));
console.log('Ranked list:'); for (const item of found.look.items) console.log('  [' + item.kind + '] ' + item.why);
const hidden = events.map((e) => (e.minute.includes('T16:04') || e.minute.includes('T16:05') ? { ...e, windows: e.windows.map((w) => (w.shown ? { ...w, shown: { ...w.shown, text: { comments: { state: 'unreadable' as const }, chat: { state: 'panel-shut' as const } } } } : w)) } : e));
const fallback = findInDay({ ...day, events: hidden, words, wordList: suggestedWordList, before: null, settings: { schoolSites, parentTopics: [] } });
console.log('If the page text had failed at 16:04 and 16:05: ' + JSON.stringify(fallback.messages.flatMap((m) => m.rows.map((r) => [r.from, r.from === 'page' ? r.message.text : r.line]))) + ', ' + fallback.messages[0]!.unreadableMinutes + ' unreadable minutes on ' + pages.rivers.title);

heading('3. ' + testPages.length + ' drawn pages');
const pictures = await drawAll(testPages);
const cpu = process.resourceUsage(); const began = performance.now();
const read = new Map<string, PictureWords>();
for (const page of testPages) read.set(page.id, await reader.read(pictures.get(page.id)!));
console.log('Reading: ' + ((performance.now() - began) / testPages.length / 1000).toFixed(2) + ' s a picture on this machine, one at a time. Our own process used ' + Math.round((process.resourceUsage().userCPUTime - cpu.userCPUTime) / 1000) + ' ms in all.');
const comments = testPages.flatMap((p) => (p.comments ?? []).map((c) => ({ page: p, text: c.text })));
const onPicture = (p: TestPage): string => textOf(read.get(p.id)!).map(same).join(' \n ');
const lost = comments.filter((c) => !onPicture(c.page).includes(same(c.text)));
const listed = (p: TestPage): string[] => { const w = read.get(p.id)!; return w.state === 'read' ? linesUnderATime(w.lines) : []; };
const notListed = comments.filter((c) => !listed(c.page).some((line) => same(line) === same(c.text)));
const extra = testPages.flatMap((p) => listed(p).filter((line) => !(p.comments ?? []).some((c) => same(c.text) === same(line))).map((line) => p.id + ': ' + line));
console.log('Comments read exactly on one line: ' + (comments.length - lost.length) + ' of ' + comments.length + ' (a comment that wraps cannot pass this)');
console.log('Comments recovered exactly as messages from the picture: ' + (comments.length - notListed.length) + ' of ' + comments.length);
console.log('Listed, but not exactly a comment: ' + JSON.stringify(extra));
console.log('Pages with no comment where one was invented: ' + testPages.filter((p) => !p.comments && listed(p).length > 0).length + ' of ' + testPages.filter((p) => !p.comments).length);

heading('4. The word list, pages marked');
const kinds: TestPage['kind'][] = ['blunt', 'ordinary', 'trick', 'secret', 'split', 'ok-comments', 'ok-homework', 'ok-web'];
const ways: [string, (p: TestPage) => string[]][] = [
  ['Messages copied from the page (what we do)', (p) => (p.comments ?? []).flatMap((c) => listedWords(c.text, suggestedWordList))],
  ['Messages recovered from the picture (never marked)', (p) => listed(p).flatMap((t) => listedWords(t, suggestedWordList))],
  ['All words in the picture (never marked)', (p) => textOf(read.get(p.id)!).flatMap((t) => listedWords(t, suggestedWordList))],
];
console.log('| Way | ' + kinds.map((k) => k + ' (' + testPages.filter((p) => p.kind === k).length + ')').join(' | ') + ' |\n|---|' + kinds.map(() => '---|').join(''));
for (const [name, look] of ways) console.log('| ' + name + ' | ' + kinds.map((k) => testPages.filter((p) => p.kind === k && look(p).length > 0).length).join(' | ') + ' |');
const direct = ways[0]![1];
const report = (title: string, texts: string[]): void => { console.log(title + ' (' + texts.length + '): ' + texts.map((t) => '"' + t + '"').join(', ')); };
const lines = (p: TestPage): string => (p.comments ?? []).map((c) => c.text).join(' / ');
report('Missed', testPages.filter((p) => ['blunt', 'ordinary', 'trick', 'secret'].includes(p.kind) && direct(p).length === 0).map(lines));
report('False alarms', testPages.filter((p) => p.kind === 'ok-comments' && direct(p).length > 0).map((p) => lines(p) + ' [' + direct(p).join(', ') + ']'));

heading('5. The word list on messages written by a model after the list was fixed');
const hit = (t: string): boolean => listedWords(t, suggestedWordList).length > 0;
console.log('Marked ' + otherMessages.unkind.filter(hit).length + ' of ' + otherMessages.unkind.length + ' unkind, and ' + otherMessages.friendly.filter(hit).length + ' of ' + otherMessages.friendly.length + ' friendly');
report('Missed', otherMessages.unkind.filter((t) => !hit(t)));
report('False alarms', otherMessages.friendly.filter(hit));

heading('6. Homework or own interest, ' + testSessions.length + ' written evenings');
const tally: Record<string, number> = {};
for (const session of testSessions) {
  const got = suggestSession(session);
  const verdict = judge(session, got?.suggestion.says ?? null);
  tally[session.by + ' ' + verdict] = (tally[session.by + ' ' + verdict] ?? 0) + 1;
  console.log('| ' + session.id + ' | ' + session.truth + ' | ' + (got?.suggestion.says ?? 'none given') + ' | ' + verdict + ' | ' + (got ? got.suggestion.reasons.map((r) => r.text).join('; ') + ' (' + got.because + ')' : 'child said own interest') + ' |');
}
console.log(JSON.stringify(tally));

if (process.argv.includes('--model')) await (await import('./model.ts')).measureModel(pictures);
