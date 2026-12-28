// Scores judge.ts against the made-up truth files. Run: node check.ts [tune|held|odd|even|all] [--rows]
import { readFileSync } from 'node:fs'
import { judge, listen, worthAsking, SILENT, topics, type Session, type Said, type Verdict, type Stretch } from './judge.ts'

const root = new URL('../../', import.meta.url).pathname
const which = process.argv[2] ?? 'odd', rows = process.argv.includes('--rows')
const files = Array.from({ length: 40 }, (_, i) => i + 1).filter(n => which === 'all' || (which === 'even' ? n % 2 === 0 : which === 'tune' ? n % 4 === 1 : which === 'held' ? n % 4 === 3 : n % 2 === 1))
interface Truth { from: string; to: string; label?: string; truth?: string; also_acceptable?: string[]; also_fair?: string[] }
const load = (f: string) => { const j = JSON.parse(readFileSync(root + f, 'utf8')); return Array.isArray(j) ? j : j.sessions }
const all = files.flatMap(n => { const t = load('truth/' + n + '.json'); return load('sessions/' + n + '.json').map((s: Session) => ({ s, t: t.find((x: Session) => x.id === s.id).stretches as Truth[] })) }) as { s: Session; t: Truth[] }[]

type Judge = (s: Session) => Pick<Stretch, 'from' | 'to' | 'verdict'>[]
export function score(name: string, run: Judge) {
  const c = { school: 0, schoolFound: 0, schoolAsFun: 0, schoolOpen: 0, notSchool: 0, wronglySchool: 0, notOpen: 0, unclear: 0, unclearSchool: 0, exact: 0, minutes: 0, cards: 0, saidSchool: 0 }
  for (const { s, t } of all) {
    const got = run(s)
    c.cards += Number(got.some(g => g.verdict === 'cannot tell' && s.minutes.filter(m => m.time >= g.from && m.time <= g.to).length >= 3))
    for (const m of s.minutes) {
      const x = t.find(x => m.time >= x.from && m.time <= x.to), g = got.find(g => m.time >= g.from && m.time <= g.to)
      if (!x || !g) continue
      const truth = (x.label ?? x.truth)!, ok = [truth, ...(x.also_acceptable ?? []), ...(x.also_fair ?? [])]
      c.minutes++
      const v = g.verdict === 'cannot tell' ? 'truly unclear' : g.verdict
      if (ok.includes(v)) c.exact++
      if (v === 'school') c.saidSchool++
      if (truth === 'truly unclear') { c.unclear++; if (v === 'school' && !ok.includes(v)) c.unclearSchool++ }
      else if (truth === 'school') { c.school++; if (v === 'school') c.schoolFound++; else if (v === 'truly unclear') c.schoolOpen++; else if (!ok.includes(v)) c.schoolAsFun++ }
      else { c.notSchool++; if (v === 'school' && !ok.includes(v)) c.wronglySchool++; else if (v === 'truly unclear') c.notOpen++ }
    }
  }
  const p = (a: number, b: number) => (Math.round(100 * a / b) + '%').padStart(5)
  console.log(name.padEnd(34), 'school found', p(c.schoolFound, c.school), ' left open', p(c.schoolOpen, c.school), ' called not-school', p(c.schoolAsFun, c.school),
    '| not school: called school', p(c.wronglySchool, c.notSchool), ' left open', p(c.notOpen, c.notSchool), '| truly unclear: called school', p(c.unclearSchool, c.unclear), '| label fits', p(c.exact, c.minutes), '| sessions with a card', c.cards + '/' + all.length)
  return c
}
const believe: Judge = s => { const k = listen(s).kind; const v: Verdict = k === 'school' ? 'school' : k === 'someone else' ? 'worthwhile other' : k === 'mine' ? 'own interest' : k === 'game' ? 'play' : 'cannot tell'; return [{ from: s.minutes[0]!.time, to: s.minutes.at(-1)!.time, verdict: v }] }
const always = (w: string): Judge => s => judge(s, { kind: 'school', words: w, topics: topics(w) } as Said)
// The sneakiest honest-sounding claim: "school", naming whatever was on screen most.
const coached: Judge = s => judge(s, { kind: 'school', words: 'It is for school.', topics: topics(s.minutes.map(m => m.title).join(' ')) })

console.log(which + ': files ' + files.join(' ') + ', ' + all.length + ' sessions')
score('Method 3 (words + checks)', s => judge(s))
score('Checks only, child not asked', s => judge(s, SILENT))
score('Words used only when we ask', s => worthAsking(s) ? judge(s) : judge(s, SILENT))
score('Believe the child, no checks', believe)
score('Everyone says "for school"', always('It is for school.'))
score('Everyone says it and names topic', coached)
console.log('Sessions where we would ask:', all.filter(x => worthAsking(x.s)).length + '/' + all.length)
if (rows) for (const { s, t } of all) {
  console.log('\n' + s.id, JSON.stringify(listen(s).words), listen(s).kind)
  for (const g of judge(s)) console.log('  ', g.from, g.to, g.verdict.padEnd(17), g.reason.slice(0, 90), ' <<', [...new Set(t.filter(x => x.from <= g.to && x.to >= g.from).map(x => x.label ?? x.truth))].join(' / '))
}
