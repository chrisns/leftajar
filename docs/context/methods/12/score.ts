// Marks method 12, and "site alone", minute by minute.   node score.ts odd | even | 1,3,5  [--list]
import { readFileSync } from 'node:fs'
import { ALL, judge, load, mins, siteOf, type Rules, type Tap } from './judge.ts'

const root = new URL('../../', import.meta.url).pathname, args = process.argv.slice(2), which = args[0] ?? 'odd'
const files = which === 'odd' || which === 'even' ? Array.from({ length: 20 }, (_, i) => 2 * i + (which === 'odd' ? 1 : 2)) : which.split(',').map(Number)
type Row = { f: number; id: string; time: string; site: string; title: string; label: string; fair: boolean }
const rows: Row[] = [], sittings: { f: number; raw: any }[] = []
for (const f of files) {
  const truth = new Map(load(root + 'truth/' + f + '.json').map((t: any) => [t.id, t.stretches ?? t.truth ?? []]))
  for (const raw of load(root + 'sessions/' + f + '.json')) {
    sittings.push({ f, raw })
    for (const m of raw.minutes) {
      const q = truth.get(raw.id)?.find((q: any) => mins(q.from) <= mins(m.time) && mins(m.time) <= mins(q.to))
      if (q) { const label = q.label ?? q.truth; rows.push({ f, id: raw.id, time: m.time, site: siteOf(m.site), title: m.title, label, fair: label === 'school' || [q.also_acceptable ?? q.also_fair ?? []].flat().includes('school') }) }
    }
  }
}
const pc = (a: number, b: number) => b ? (100 * a / b).toFixed(0) + '%' : '-'
function show(name: string, yes: (r: Row) => boolean) {
  const said = rows.filter(yes), wrong = said.filter(r => !r.fair), school = rows.filter(r => r.label === 'school'), bad = new Map<string, number>()
  for (const r of wrong) bad.set(r.id, (bad.get(r.id) ?? 0) + 1)
  console.log(name.padEnd(34), 'said', String(said.length).padStart(4), '| right', pc(said.length - wrong.length, said.length).padStart(4), '| found', pc(said.filter(r => r.label === 'school').length, school.length).padStart(4), '| wrong minutes', String(wrong.length).padStart(3), '| sittings wrong', bad.size, '| by 5+ min', [...bad.values()].filter(n => n >= 5).length)
}
function run(on: Rules, taps?: Map<string, Tap[]>, strip?: (raw: any) => any) {
  const got = new Set<string>()
  for (const { raw } of sittings) for (const a of judge(strip ? strip(raw) : raw, taps?.get(raw.id), on)) if (a.answer === 'school') for (let t = mins(a.from); t <= mins(a.to); t++) got.add(raw.id + ' ' + t)
  return (r: Row) => got.has(r.id + ' ' + mins(r.time))
}

console.log({ files: which, sittings: sittings.length, minutes: rows.length, school: rows.filter(r => r.label === 'school').length })
// Site alone, three ways. The tables are learnt from the OTHER files, as a parent's list would be written before the evening it judges.
const host = (s: string) => s.split('/')[0]!
const table = (key: (r: Row) => string) => (r: Row) => { const x = rows.filter(q => q.f !== r.f && key(q) === key(r)); return x.filter(q => q.label === 'school').length * 2 > x.length }
const memo = (f: (r: Row) => boolean, key: (r: Row) => string) => { const m = new Map<string, boolean>(); return (r: Row) => { const k = r.f + ' ' + key(r); if (!m.has(k)) m.set(k, f(r)); return m.get(k)! } }
show('everything is school', () => true)
show('site alone: table of addresses', memo(table(r => r.site), r => r.site))
show('site alone: table of site names', memo(table(r => host(r.site)), r => host(r.site)))
show('site alone: plain school list', r => /docs\.google|classroom|classpage|bitesize|\.sch\.uk|canva|quizlet/.test(r.site))
const full = run(ALL)
show('METHOD 12', full)
for (const k of Object.keys(ALL) as (keyof Rules)[]) show('  without ' + k, run({ ...ALL, [k]: false }))
show('  titles only, no words', run(ALL, undefined, raw => ({ ...raw, minutes: raw.minutes.map((m: any) => ({ ...m, words: '' })) })))
// A pretend parent who always knows, and taps once a sitting on the longest page still marked "can't tell".
const taps = new Map<string, Tap[]>(); let yes = 0
for (const { raw } of sittings) {
  const g = new Map<string, Row[]>()
  for (const r of rows) if (r.id === raw.id && !full(r)) g.set(r.site + r.title, [...g.get(r.site + r.title) ?? [], r])
  const top = [...g.values()].sort((a, b) => b.length - a.length)[0]
  if (top && top.length >= 5) { const school = top.filter(r => r.label === 'school').length * 2 > top.length; if (school) yes++; taps.set(raw.id, [{ site: top[0]!.site, title: top[0]!.title, school }]) }
}
show('METHOD 12 and one tap a sitting', run(ALL, taps)); console.log('  taps', taps.size, 'of which "school"', yes)
if (args.includes('--list')) for (const [name, pick] of [['WRONG', (r: Row) => full(r) && !r.fair], ['MISSED', (r: Row) => !full(r) && r.label === 'school']] as const) {
  const g = new Map<string, number>(); for (const r of rows.filter(pick)) { const k = r.id + ' ' + r.site + ' | ' + r.title + ' [' + r.label + ']'; g.set(k, (g.get(k) ?? 0) + 1) }
  console.log('\n' + name); for (const [k, n] of g) console.log(String(n).padStart(3), k)
}
