// Marks the mix by the minute.  node score.ts odd | even | 1,3,5  [replies.json] [--why] [--miss]
// With no replies it uses pretend models (no real one has been run): off, yes to all, perfect, and ones that are right 60 to 95% of the time.
import { readFileSync } from 'node:fs'
import { asked, load, mins, read, requests, sort, judge } from './judge.ts'

const dir = new URL('../../', import.meta.url).pathname
const args = process.argv.slice(2), which = args[0] ?? 'odd', file = args.slice(1).find(a => !a.startsWith('--'))
const nums = which === 'odd' || which === 'even' ? Array.from({ length: 20 }, (_, i) => 2 * i + (which === 'odd' ? 1 : 2)) : which.split(',').map(Number)
type M = { id: string; label: string; ok: boolean; route: string; asked: boolean; code: string; block: string }
const all: M[] = [], sizes: number[] = [], counts: number[] = [], real: { by: string | null; label: string; ok: boolean; id: string }[] = []
const saved = file ? new Map<string, any>(JSON.parse(readFileSync(file, 'utf8')).map((r: any) => [r.id, r])) : null
let sittings = 0, took = 0
for (const f of nums) {
  const t = JSON.parse(readFileSync(dir + 'truth/' + f + '.json', 'utf8')), truth = new Map<string, any>((Array.isArray(t) ? t : t.sessions).map((x: any) => [x.id, x.stretches ?? x.truth]))
  for (const x of load(dir + 'sessions/' + f + '.json')) {
    const t0 = performance.now(), s = sort(read(x)); took += performance.now() - t0; const ask = asked(s), r = requests(s); sittings++; counts.push(ask.length); if (r) sizes.push(JSON.stringify((r.first as any).messages).length)
    const at = (time: string) => truth.get(s.id).find((q: any) => mins(q.from) <= mins(time) && mins(time) <= mins(q.to))
    const mark = (time: string) => { const q = at(time); return q && { label: (q.label ?? q.truth) as string, ok: (q.label ?? q.truth) === 'school' || (q.also_acceptable ?? q.also_fair ?? []).includes('school') } }
    for (const b of s.blocks) for (const time of b.times) { const q = mark(time); if (q) all.push({ id: s.id, ...q, route: b.route, asked: ask.includes(b), code: b.code, block: s.id + ' ' + b.from + ' ' + b.site + ' | ' + b.title }) }
    if (saved) for (const a of judge(x, saved.get(s.id))) for (const b of s.blocks) if (b.from === a.from) for (const time of b.times) { const q = mark(time); if (q) real.push({ id: s.id, by: a.by, ...q }) }
  }
}
const pc = (a: number, b: number) => b ? (100 * a / b).toFixed(0) + '%' : '-'
const school = all.filter(m => m.label === 'school').length
console.log({ sittings, minutes: all.length, schoolMinutes: school, rulesMsEach: +(took / sittings).toFixed(2) })
for (const r of ['school', 'ask', 'quiet']) { const x = all.filter(m => m.route === r); console.log(r.padEnd(7), 'minutes', x.length, pc(x.length, all.length), '| truly school or fair', pc(x.filter(m => m.ok).length, x.length), '| share of all school minutes', pc(x.filter(m => m.label === 'school').length, school)) }
const mid = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0
console.log({ sittingsAsked: counts.filter(Boolean).length, questionsMiddle: mid(counts.filter(Boolean)), questionsMost: Math.max(...counts), charactersMiddle: mid(sizes), charactersMost: Math.max(0, ...sizes) })
const line = (name: string, yes: (m: M) => number) => {
  let said = 0, right = 0, found = 0; const bad = new Map<string, number>()
  for (const m of all) { const p = m.route === 'school' ? 1 : m.asked ? yes(m) : 0; said += p; if (m.ok) right += p; else bad.set(m.id, (bad.get(m.id) ?? 0) + p); if (m.label === 'school') found += p }
  console.log(name.padEnd(30), 'says school', said.toFixed(0).padStart(5), '| right', pc(right, said), '| school minutes found', pc(found, school), '| sittings with 5+ wrong minutes', [...bad.values()].filter(n => n >= 5).length)
}
if (saved) {
  for (const by of ['rules', 'model']) { const x = real.filter(m => m.by === by); console.log(by, 'said school', x.length, '| right', pc(x.filter(m => m.ok).length, x.length)) }
  const x = real.filter(m => m.by); console.log('together: right', pc(x.filter(m => m.ok).length, x.length), '| school minutes found', pc(x.filter(m => m.label === 'school').length, school))
} else {
  line('model off: rules alone', () => 0); line('says yes to everything', () => 1); line('perfect (nobody has one)', m => m.ok ? 1 : 0)
  // Expected minutes. "Right 80%" means it says yes to 80% of true school minutes and to 20% of the rest.
  for (const p of [.6, .7, .8, .9, .95]) line('pretend model, right ' + p * 100 + '%', m => m.ok ? p : 1 - p)
}
if (args.includes('--why')) { const g = new Map<string, M[]>(); for (const m of all) g.set(m.route + ' ' + m.code, [...g.get(m.route + ' ' + m.code) ?? [], m]); for (const [k, x] of [...g].sort()) console.log(k.padEnd(32), String(x.length).padStart(4), pc(x.filter(m => m.ok).length, x.length), 'sittings', new Set(x.map(m => m.id)).size) }
if (args.includes('--miss')) { const g = new Map<string, number>(); for (const m of all) if (m.route === 'school' && !m.ok) { const k = m.block + ' [' + m.code + '] ' + m.label; g.set(k, (g.get(k) ?? 0) + 1) } for (const [k, n] of g) console.log(n, k) }
