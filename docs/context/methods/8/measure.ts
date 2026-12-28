// Scores method 8 against the invented answer sheets. Only for people checking the method: sort-week.ts never reads an answer.
//   node measure.ts <context folder> odd|even|1-19|21-39 [--misses]
// Use odd while building. Even is for the final test, by somebody else.
import { readFileSync } from 'node:fs';
import { liveCost, stretchesOf, weekOf, cardsOf, type Card, type Minute, type Session, type Live } from './sort-week.ts';

type Truth = { id: string; stretches: { from: string; to: string; label?: string; truth?: string; also_acceptable?: string[]; also_fair?: string[] }[] };
const [folder, which = 'odd'] = process.argv.slice(2);
const [lo, hi] = /^\d+-\d+$/.test(which) ? which.split('-').map(Number) as [number, number] : [1, 40];
const odd = which !== 'even';
const numbers = Array.from({ length: 40 }, (_, i) => i + 1).filter((n) => n >= lo && n <= hi && (n % 2 === 1) === odd);
const read = <T>(kind: string, n: number): T[] => { const x = JSON.parse(readFileSync(folder + '/' + kind + '/' + n + '.json', 'utf8')); return Array.isArray(x) ? x : x.sessions; };
const files = numbers.map((n) => read<Session>('sessions', n));
const truths = new Map(numbers.flatMap((n) => read<Truth>('truth', n)).map((t) => [t.id, t]));
const clock = (t: string): number => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

type Answer = { label: string; fair: string[]; stretch: number };
const answers = new Map<Minute, Answer>();
for (const s of files.flat()) for (const m of s.minutes) {
  const list = truths.get(s.id)!.stretches;
  const i = list.findIndex((q) => clock(q.from) <= clock(m.time) && clock(m.time) <= clock(q.to));
  if (i >= 0) answers.set(m, { label: (list[i]!.label ?? list[i]!.truth)!, fair: [...(list[i]!.also_acceptable ?? []), ...(list[i]!.also_fair ?? [])], stretch: i });
}
const isSchool = (m: Minute): boolean => answers.get(m)?.label === 'school';
const pct = (a: number, b: number): string => a + ' of ' + b + (b ? ' (' + Math.round(100 * a / b) + '%)' : '');

// 1. What the software says by itself.
let spoke = 0, right = 0, fair = 0, school = 0, all = 0; const wrong = new Map<string, number>(); let sayers = 0, clean = 0;
for (const s of files.flat()) {
  let bad = 0, here = 0;
  const says = stretchesOf(s);
  for (const m of s.minutes) {
    const a = answers.get(m); if (!a) continue;
    all++; if (a.label === 'school') school++;
    const j = says.find((q) => clock(q.from) <= clock(m.time) && clock(m.time) <= clock(q.to));
    if (j?.label !== 'school') continue;
    spoke++; here++;
    if (a.label === 'school') right++; else { wrong.set(a.label, (wrong.get(a.label) ?? 0) + 1); if (a.fair.includes('school')) fair++; else bad++; }
  }
  if (here) { sayers++; if (!bad) clean++; }
  if (process.argv.includes('--misses') && bad) console.log('WRONG', s.id, bad, JSON.stringify(says.filter((q) => q.label === 'school')), 'TRUTH', truths.get(s.id)!.stretches.map((q) => q.from + '-' + q.to + ' ' + (q.label ?? q.truth)).join('; '));
}
console.log('SESSIONS', files.flat().length, 'MINUTES', all);
console.log('Software said "school" for', pct(spoke, all), 'minutes. Right:', pct(right, spoke) + '. Also fair:', fair + '. Wrong:', JSON.stringify(Object.fromEntries(wrong)));
console.log('School minutes it found:', pct(right, school) + '. Sessions where it spoke:', sayers + ', with no wrong minute:', clean);

// 2. Do the cards keep different things apart?
const cards = files.flat().map((s) => cardsOf(s));
const mixed = cards.flat().filter((c) => { const m = c.bricks.flatMap((b) => b.mins).filter((x) => answers.has(x)); const n = m.filter(isSchool).length; return n > 0 && n < m.length; });
console.log('Cards for a sitting:', (cards.flat().length / cards.length).toFixed(1), 'on average. Mixing school with something else:', pct(mixed.length, cards.flat().length));

// 3. The weekly look, with a parent who always knows the answer. A week is ten sittings, one from each of ten files.
const weeks = [files.filter((_, i) => i % 2 === 0), files.filter((_, i) => i % 2 === 1)].flatMap((half) => Array.from({ length: 8 }, (_, k) => half.map((f) => f[k]!)));
/** Taps for "Some of it": the first tap, then one for each part that was school. */
function answer(card: Card, fun: Set<Minute>): { taps: number; back: number; extra: number } {
  const mins = card.bricks.flatMap((b) => b.mins);
  const charged = mins.filter((m) => fun.has(m));
  const yes = charged.filter(isSchool).length;
  if (yes === 0 || yes === charged.length) return { taps: 1, back: yes, extra: 0 };
  let taps = 1, back = 0, extra = 0;
  for (const b of card.bricks) { const c = b.mins.filter((m) => fun.has(m)); const y = c.filter(isSchool).length; if (y > 0 && y * 2 >= c.length) { taps++; back += y; extra += c.length - y; } }
  return { taps, back, extra };
}
for (const [perEvening, free, funMinutes] of [[1, 15, 60], [1, 30, 60], [2, 0, 60], [2, 15, 60], [2, 30, 60], [2, 45, 60], [2, 30, 15]] as const) {
  const start: Live = { free, fun: funMinutes };
  let charged = 0, back = 0, extra = 0, shut = 0, oneTap = 0, oneTapExtra = 0, play = 0, playFun = 0, most = 0; const taps: number[] = []; const asked: number[] = [];
  for (const week of weeks) {
    const evenings = Array.from({ length: Math.ceil(week.length / perEvening) }, (_, i) => week.slice(i * perEvening, (i + 1) * perEvening));
    const { rows, small, shut: s } = weekOf(evenings, start);
    const fun = new Set<Minute>();
    for (const e of evenings) { const left = { ...start }; for (const x of e) for (const m of x.minutes) if (liveCost(m, left) === 'fun') fun.add(m); }
    charged += [...fun].filter(isSchool).length; shut += s.filter(isSchool).length;
    const open = week.flatMap((x) => x.minutes).filter((m) => answers.get(m)?.label === 'play' && liveCost(m, { free: 1, fun: 0 }) !== 'listed');
    play += open.length; playFun += open.filter((m) => fun.has(m) || s.includes(m)).length;
    let t = 0; const before = back + extra;
    for (const r of rows) { const a = answer(r, fun); t += a.taps; back += a.back; extra += a.extra;
      // The same row answered with one tap only: School if half or more of it was.
      const c = r.bricks.flatMap((b) => b.mins).filter((m) => fun.has(m)); const y = c.filter(isSchool).length; if (y * 2 >= c.length) { oneTap += y; oneTapExtra += c.length - y; } }
    if (small.length) { t++; for (const r of small) for (const m of r.bricks.flatMap((b) => b.mins)) if (fun.has(m)) isSchool(m) ? back++ : extra++; }
    most = Math.max(most, back + extra - before); taps.push(t); asked.push(rows.length);
  }
  const mid = (x: number[]): number => x.toSorted((a, b) => a - b)[Math.floor(x.length / 2)]!;
  console.log(perEvening + ' sitting(s) an evening, ' + free + ' free, ' + funMinutes + ' fun: school charged ' + charged + ', given back ' + pct(back, charged) + ', other minutes given back ' + extra + ' (one tap a row, big rows only: ' + oneTap + ' and ' + oneTapExtra + '), most given back in a week ' + most + ', school shut out ' + shut + ', play let through free ' + pct(play - playFun, play)
    + '. A week: rows middle ' + mid(asked) + ' most ' + Math.max(...asked) + ', taps middle ' + mid(taps) + ' most ' + Math.max(...taps) + ', weeks with nothing to do ' + taps.filter((t) => t === 0).length + ' of ' + weeks.length);
}
