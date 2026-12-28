// Promises that must hold whatever the score.   node check.ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { judge, load } from './judge.ts'

const at = (i: number) => '16:' + String(i).padStart(2, '0')
const sit = (rows: [string, string, string][], more = {}) => ({ id: 'x', minutes: rows.map(([site, title, words], i) => ({ time: at(i), site, title, words })), ...more })
const said = (raw: any, taps: any[] = []) => judge(raw, taps).flatMap(a => { const n: string[] = []; for (let i = Number(a.from.slice(3)); i <= Number(a.to.slice(3)); i++) n.push(a.answer === 'school' ? 's' : '-'); return n }).join('')
const DOC = 'docs.google.com/document', TUBE = 'youtube.com'

// Broken input never throws and never says school.
for (const bad of [null, undefined, 3, 'x', [], {}, { minutes: null }, { minutes: 'x' }, { minutes: [null, 4, {}, { time: '9am' }] }, { id: 1, known_assignments: [null, 7, {}], minutes: [{ time: '16:00' }] }]) assert.ok(judge(bad).every(a => a.answer === 'cannot tell'))
// The same page, two evenings. The site cannot tell these apart and this can.
assert.equal(said(sit([[DOC, 'Volcanoes', 'Name. Class 4. 1 What is a volcano?'], [TUBE, 'How volcanoes work', '0:10'], [DOC, 'Volcanoes', 'magma']])), 'sss')
assert.equal(said(sit([[DOC, 'Volcanoes', 'my top five, for my cousin'], [TUBE, 'How volcanoes work', '0:10'], [DOC, 'Volcanoes', 'magma']])), '---')
// A parent's note does it, and one shared word is not enough.
assert.equal(said(sit([[DOC, 'Volcano report', 'Lava']], { known_assignments: ['Volcano report, due Friday'] })), 's')
assert.equal(said(sit([[TUBE, 'Volcano fails', 'Lava']], { known_assignments: ['Volcano report, due Friday'] })), '-')
// A trip must come back, and soon. A game on the way is not swept in.
assert.equal(said(sit([[DOC, 'Plan', 'Hand in Friday'], [TUBE, 'Lava', '0:10']])), 's-')
assert.equal(said(sit([[DOC, 'Plan', 'Hand in Friday'], ...Array.from({ length: 6 }, (_, i) => [TUBE, 'Lava ' + i, ''] as [string, string, string]), [DOC, 'Plan', '']])), 's------s')
assert.equal(said(sit([[DOC, 'Plan', 'Hand in Friday'], ['game.example', 'Lava Leap', 'Lives 3'], [DOC, 'Plan', '']])), 's-s')
// A teacher's name needs its space, so a video star is not one.
assert.equal(said(sit([['findit.example', 'MrBeast', 'MrBeast']])), '-')
assert.equal(said(sit([['findit.example', 'Sheet', 'from Mrs Okafor']])), 's')
// A parent's tap wins, both ways.
assert.equal(said(sit([[DOC, 'Fox story', 'once']]), [{ site: DOC, title: 'Fox story', school: true }]), 's')
assert.equal(said(sit([[DOC, 'Plan', 'Hand in Friday']]), [{ site: DOC, title: 'Plan', school: false }]), '-')
// Help pages leave no trace: no answer, no reason, and the same result as a missing picture.
const help = [[DOC, 'Plan', 'Class 4'], ['childline.org.uk', 'Childline', ''], [DOC, 'Plan', 'more']] as [string, string, string][], gone = sit(help); gone.minutes.splice(1, 1)
assert.deepEqual(judge(sit(help)), judge(gone)); assert.ok(!/childline/i.test(JSON.stringify(judge(sit(help)))))
// It ignores the made-up picture text, age, day, typing and what the child said. It has no way to say "not school".
const root = new URL('../../sessions/', import.meta.url).pathname
let n = 0
for (let f = 1; f < 40; f += 2) for (const raw of load(root + f + '.json')) {
  const a = judge(raw), bare = { id: raw.id, known_assignments: raw.known_assignments, minutes: raw.minutes.map((m: any) => ({ time: m.time, site: m.site, title: m.title, words: m.words })) }
  assert.deepEqual(judge(bare), a); assert.ok(a.length && a.every(x => x.reason && (x.answer === 'school' || x.answer === 'cannot tell'))); n++
}
assert.ok(!/\b(fetch|node:https?|node:net|XMLHttpRequest|WebSocket)\b/.test(readFileSync(new URL('./judge.ts', import.meta.url), 'utf8')))
const t0 = performance.now(); for (let f = 1; f < 40; f += 2) load(root + f + '.json').forEach(raw => judge(raw))
console.log('all promises hold,', n, 'sittings,', (performance.now() - t0).toFixed(0), 'ms to read and judge them all')
