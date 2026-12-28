// node check.ts   A few promises that must always hold. Prints OK or throws.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { judge, type Minute, type Session } from './match.ts';

const m = (time: string, site: string, title: string, words = '', typing = false): Minute => ({ time, site, title, words, typing, picture: '' });
const run = (tasks: Session['known_assignments'], minutes: Minute[], day = 'Tuesday') => judge({ id: 'x', day, start: minutes[0].time, known_assignments: tasks, minutes });
const says = (a: ReturnType<typeof judge>) => a.map((x) => x.from + ' ' + x.answer).join(', ');
const DOC = 'docs.google.com/document';
const rivers = [m('16:00', DOC, 'Rivers poster', 'The source', true), m('16:01', 'google.com/search', 'longest river - Google Search'), m('16:02', DOC, 'Rivers poster', 'The Nile', true)];

assert.equal(says(run(['Rivers poster, due Friday'], rivers)), '16:00 school');
assert.equal(says(run([], rivers)), '16:00 cannot tell', 'no task written down is not an accusation');
assert.equal(says(run([{ title: 'Rivers poster', status: 'handed in' }], rivers)), '16:00 cannot tell', 'finished work gives nothing afterwards');
assert.equal(says(run(['Rivers poster, due Friday'], [...rivers, m('16:03', 'game.example', 'River Raft Game')])), '16:00 school, 16:03 cannot tell');
assert.equal(says(run(['Spelling list 12'], [m('16:00', 'spell.example', 'List 12', 'Word 1'), m('16:01', 'spell.example', 'Apple Shop'), m('16:02', 'spell.example', 'Dash')])), '16:00 school, 16:01 cannot tell');
assert.equal(says(run(['Spelling list 1'], [m('16:00', 'spell.example', 'List 12')])), '16:00 cannot tell', 'list 1 is not list 12');
assert.equal(says(run(['Rivers poster'], [m('16:00', DOC + ' + game.example', 'Rivers poster | Kart Dash')])), '16:00 cannot tell', 'two windows: nobody can say');

// Missing fields give "cannot tell", never a crash.
assert.equal(says(run(['Rivers poster'], [{ time: '16:00' } as Minute])), '16:00 cannot tell');
// Two tasks in a row are two rows, each with its own reason.
assert.equal(says(run(['Rivers poster', 'Castles leaflet'], [m('16:00', DOC, 'Rivers poster'), m('16:01', DOC, 'Castles leaflet')])), '16:00 school, 16:01 school');

// Whatever goes in, every minute gets one answer, and never "not school".
for (let f = 1; f < 40; f += 2) for (const s of JSON.parse(readFileSync(new URL('../../sessions/' + f + '.json', import.meta.url), 'utf8')) as Session[]) {
  const a = judge(s);
  for (const x of a) assert.ok(x.answer === 'school' || x.answer === 'cannot tell');
  for (const x of s.minutes) assert.equal(a.filter((y) => x.time >= y.from && x.time <= y.to).length, 1, s.id + ' ' + x.time);
  // Losing the note may only make it quieter.
  const yes = (list: typeof a) => s.minutes.filter((x) => list.some((y) => y.answer === 'school' && x.time >= y.from && x.time <= y.to)).length;
  if (!s.minutes.some((x) => /class|seesaw/i.test(x.site))) assert.equal(yes(judge({ ...s, known_assignments: [] })), 0, s.id);
}
const all = JSON.parse(readFileSync(new URL('../../sessions/1.json', import.meta.url), 'utf8')) as Session[];
const t0 = performance.now(); for (let i = 0; i < 100; i++) for (const s of all) judge(s);
console.log('OK', ((performance.now() - t0) / 100 / all.length).toFixed(2), 'ms a session');
