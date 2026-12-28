// Score judge.ts against the truth files, minute by minute.  node check.ts 1,3,5 [--see titles] [--no-said] [--list]
import { readFileSync } from 'node:fs'
import { judge, type Options } from './judge.ts'
const base = new URL('../../', import.meta.url)
const load = (p: string) => JSON.parse(readFileSync(new URL(p, base), 'utf8'))
const files = process.argv[2].split(',')
const i = process.argv.indexOf('--see')
const options: Options = { see: (i < 0 ? 'all' : process.argv[i + 1]) as Options['see'], said: !process.argv.includes('--no-said') }
const norm = (l: string) => /unclear/.test(l) ? 'cannot tell' : l
const free = (l: string) => l === 'play' || l === 'own interest'
let total = 0, right = 0, exact = 0, silent = 0
const cost = { 'school minutes': 0, 'school called play or own interest': 0, 'school called cannot tell': 0, 'play minutes': 0, 'play or own interest called school': 0, 'free minutes': 0 }
const table: Record<string, Record<string, number>> = {}
for (const f of files) {
  const s = load('sessions/' + f + '.json'), t0 = load('truth/' + f + '.json')
  let t = t0.sessions ?? t0
  if (!Array.isArray(t)) t = Object.entries(t).map(([id, v]: any) => Array.isArray(v) ? { id, stretches: v } : { id, ...v })
  for (const session of Array.isArray(s) ? s : s.sessions) {
    const truth = t.find((x: any) => x.id === session.id)
    const mine = judge(session, options)
    for (const m of session.minutes) {
      const want = (truth.stretches ?? truth.truth).find((x: any) => m.time >= x.from && m.time <= x.to)
      if (!want) continue
      const label = norm(want.label ?? want.truth), ok = [label, ...(want.also_acceptable ?? []).map(norm)]
      const got = mine.find(x => m.time >= x.from && m.time <= x.to)!
      total++; if (got.answer === label) exact++
      if (ok.includes(got.answer)) right++
      else if (process.argv.includes('--list')) console.log(session.id, m.time, 'want', label, 'got', got.answer, '|', got.reason, '|', m.site, '|', m.title)
      if (got.answer === 'cannot tell') silent++
      if (label === 'school') { cost['school minutes']++; if (!ok.includes(got.answer)) { if (free(got.answer)) cost['school called play or own interest']++; if (got.answer === 'cannot tell') cost['school called cannot tell']++ } }
      if (label === 'play') cost['play minutes']++
      if (free(label)) { cost['free minutes']++; if (got.answer === 'school' && !ok.includes('school')) cost['play or own interest called school']++ }
      ;(table[label] ??= {})[got.answer] = (table[label][got.answer] ?? 0) + 1
    }
  }
}
const pc = (n: number) => (100 * n / total).toFixed(1) + '%'
console.log(JSON.stringify({ files: files.join(), ...options, minutes: total, 'right (fair answers count)': pc(right), 'exact': pc(exact), 'said cannot tell': pc(silent), ...cost }, null, 1))
console.table(table)
