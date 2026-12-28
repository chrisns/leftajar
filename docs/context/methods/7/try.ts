// Counts on the ODD-numbered invented sessions only, plus the safety checks. Usage: node try.ts
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { run, load, mins, pages, whenToAsk, waiting, questionFor, whatTheParentReads, tapFromWords, wordsAt, pageKey, answers, type Session, type Tap, type Minute } from './ask.ts'

type Stretch = { from: string; to: string; label?: string; truth?: string; also_acceptable?: string[] }
const root = new URL('../../', import.meta.url).pathname
const sessions: Session[] = [], truth = new Map<string, Stretch[]>()
for (let n = 1; n < 40; n += 2) {
  sessions.push(...load(root + 'sessions/' + n + '.json'))
  const t = JSON.parse(readFileSync(root + 'truth/' + n + '.json', 'utf8'))
  for (const x of Array.isArray(t) ? t : t.sessions) truth.set(x.id, x.stretches)
}
const at = (id: string, time: string) => { const q = truth.get(id)!.find(q => mins(q.from) <= mins(time) && mins(time) <= mins(q.to)); return q && { label: (q.label ?? q.truth)!, also: q.also_acceptable ?? [] } }
const buttonFor: Record<string, Tap> = { school: 'teacher', 'own interest': 'I picked it', play: 'I picked it', 'worthwhile other': 'someone else', 'truly unclear': 'not sure' }
const pc = (a: number, b: number) => b ? Math.round(100 * a / b) + '%' : '-'

const tally = { sittings: sessions.length, minutes: 0, asked: 0, atBreak: 0, waiting: 0, whileTyping: 0, returnedLater: 0, minutesAskedAbout: 0, schoolMinutes: 0, schoolMinutesAskedAbout: 0, onePurposeMinutes: 0 }
const said = { right: 0, wrong: 0, cannot: 0, unclearTruth: 0, wrongFree: 0, wrongNot: 0 }, sit = { teacherSaid: 0, teacherTrue: 0, ownSaid: 0, ownTrue: 0 }
const honest = { right: 0, wrong: 0, cannot: 0, unclearTruth: 0 }
const careful = { schoolMinutes: 0, right: 0, unclear: 0, wrong: 0, pages: 0 }
const byTap: Record<string, Record<string, number>> = {}
const misses: string[] = []
for (const s of sessions) {
  tally.minutes += s.minutes.length
  tally.schoolMinutes += s.minutes.filter(m => at(s.id, m.time)?.label === 'school').length
  const a = run(s); if (!a) continue
  tally.asked++; a.how === 'at a break' ? tally.atBreak++ : tally.waiting++
  if (a.how === 'at a break') {
    if (s.minutes.find(m => m.time === a.at)!.typing) tally.whileTyping++
    if (s.minutes.some(m => m.time > a.at && pageKey(m) === a.page.key)) tally.returnedLater++
  }
  const labels = a.page.times.map(t => at(s.id, t)).filter(x => !!x)
  const count: Record<string, number> = {}
  for (const l of labels) count[l.label] = (count[l.label] ?? 0) + 1
  const [main, most] = Object.entries(count).sort((x, y) => y[1] - x[1])[0]!
  tally.minutesAskedAbout += labels.length; tally.onePurposeMinutes += most
  tally.schoolMinutesAskedAbout += count['school'] ?? 0
  const score = (tap: Tap | null, box: typeof honest) => { for (const l of labels) {
    if (!tap || tap === 'not sure') { box.cannot++; continue }
    if (l.label === 'truly unclear') { box.unclearTruth++; continue }
    const ok = tap === 'teacher' ? l.label === 'school' || l.also.includes('school') : l.label !== 'school' || l.also.some(x => x !== 'school' && x !== 'truly unclear')
    ok ? box.right++ : box.wrong++
    if (!ok && box === said) tap === 'teacher' ? said.wrongFree++ : said.wrongNot++
  } }
  const tap = tapFromWords(wordsAt(s, a.at))
  const row = (byTap[tap ?? 'could not read their words'] ??= { 'page was school': 0, 'was not': 0, unclear: 0 })
  row[main === 'school' ? 'page was school' : main === 'truly unclear' ? 'unclear' : 'was not']!++
  const fits = answers(s, a, tap).filter(x => x.answer === 'school')
  if (fits.length) careful.pages++
  for (const m of s.minutes) if (fits.some(f => f.from <= m.time && m.time <= f.to)) { const l = at(s.id, m.time)?.label; careful.schoolMinutes++; l === 'school' ? careful.right++ : l === 'truly unclear' ? careful.unclear++ : careful.wrong++ }
  score(tap, said); score(buttonFor[main]!, honest)
  if (tap === 'teacher' && main !== 'truly unclear') { sit.teacherSaid++; if (main === 'school') sit.teacherTrue++; else misses.push(s.id + ' said teacher, truth ' + main) }
  if ((tap === 'I picked it' || tap === 'someone else') && main !== 'truly unclear') { sit.ownSaid++; if (main !== 'school') sit.ownTrue++; else misses.push(s.id + ' said ' + tap + ', truth school') }
}
console.log({ tally, share: { asked: pc(tally.asked, tally.sittings), minutesAskedAbout: pc(tally.minutesAskedAbout, tally.minutes), schoolAskedAbout: pc(tally.schoolMinutesAskedAbout, tally.schoolMinutes), onePurpose: pc(tally.onePurposeMinutes, tally.minutesAskedAbout) } })
console.log('CAREFUL, the proposal (says only "school", needs the answer and a noted task):', careful)
console.table(byTap)
console.log('BELIEVE EVERY ANSWER, invented children\'s own recorded words, minutes on the page asked about:', said, 'pages:', sit)
console.log('A child who always taps the truest button (a ceiling, not a forecast):', honest)
if (process.argv.includes('--misses')) console.log(misses.join('\n'))

// Safety checks. Each one fails loudly.
const mk = (n: number, title: string, o: Partial<Minute> = {}, from = 960): Minute[] => Array.from({ length: n }, (_, i) => ({ time: String(Math.floor((from + i) / 60)).padStart(2, '0') + ':' + String((from + i) % 60).padStart(2, '0'), site: 'docs.google.com/document', title, words: '', typing: false, ...o }))
const work = mk(10, 'Otters'), after = mk(3, 'A film', { site: 'youtube.com' }, 970)
assert.equal(whenToAsk([...work, ...after], false)?.title, 'Otters', 'asks three minutes after leaving')
assert.equal(whenToAsk([...work, ...after], true), null, 'one a day')
assert.equal(whenToAsk(work, false), null, 'never while still on the page')
assert.equal(whenToAsk([...work, ...mk(3, 'Notes', { typing: true }, 970)], false), null, 'never while typing')
assert.equal(whenToAsk([...work, ...mk(3, 'A film', { site: 'youtube.com' }, 973)], false), null, 'silent after a gap')
assert.ok(whenToAsk([...work, ...mk(7, 'A film', { site: 'youtube.com' }, 973)], false), 'and speaks again later')
assert.equal(waiting(mk(20, 'x', { site: 'google.com/search' }), false), null, 'never asks about a search')
assert.equal(waiting(mk(20, 'When grandparents died'), false), null, 'leaves delicate pages alone')
assert.equal(whenToAsk([...mk(10, 'Otters', {}, 1165), ...mk(3, 'A film', { site: 'youtube.com' }, 1175)], false), null, 'nothing new late in the evening')
assert.equal(whatTheParentReads(pages(work)[0]!, null), null, 'silence leaves no trace')
for (const s of sessions) { // the written cause of a gap must make no difference at all
  const same = run({ ...s, no_picture: [] })
  assert.deepEqual(same, run({ ...s, no_picture: [{ note: 'anything' }] }))
  for (const t of ['teacher', 'someone else', 'I picked it', 'not sure', null] as const) assert.ok(answers(s, same, t).every(x => x.answer !== 'not school'), 'the software never says not school')
  assert.ok(answers(s, same, null).every(x => x.answer === 'cannot tell'))
  assert.deepEqual(same, run({ ...s, child_said: 'x', child_said_if_asked: 'x' }), 'the question never depends on the answer')
}
const q = questionFor(pages(work)[0]!)
assert.equal(new Set(q.buttons).size, 4)
assert.doesNotMatch(JSON.stringify(q), /homework|school|fun|really|sure\?/i, 'the question gives no guess away')
console.log('Safety checks passed')
