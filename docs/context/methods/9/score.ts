// Mark answers, minute by minute, against the truth files.
//   node score.ts <docs/context> odd --stand-in never|always|words|perfect    no model: shows the bar, the brakes and the ceiling
//   node score.ts <docs/context> odd <replies.json>                           marks real replies: [{ id, first, second }]
//   add --model to mark the model's own words before the code has its say.   "odd", "even" or a list such as 1,3,5
import { readFileSync } from 'node:fs'
import { blocksOf, judge, load, mayCite, mins, read, requests, settings } from './judge.ts'

const [root, which = 'odd', from, name] = process.argv.slice(2).filter(a => a !== '--model')
const ownWords = process.argv.includes('--model')
if (!root || !from) { console.error('usage: node score.ts <docs/context> odd --stand-in never|always|words|perfect'); process.exit(1) }
const files = which === 'odd' || which === 'even' ? Array.from({ length: 20 }, (_, i) => 2 * i + (which === 'odd' ? 1 : 2)) : which.split(',').map(Number)
const saved = from === '--stand-in' ? null : new Map<string, any>(JSON.parse(readFileSync(from, 'utf8')).map((r: any) => [r.id, r]))

const DULL = new Set('about after all and are before class day days due each every find finish for friday from google have homework into like make minutes monday must not one page read saturday school sheet some sunday ten test that the then there this thursday three times tuesday two was watch wednesday week what when with work write year your'.split(' '))
const vocab = (t: string) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter(w => !DULL.has(w)).map(w => w.replace(/(ies|ing|es|s)$/, '').slice(0, 8)))

let minutes = 0, school = 0, found = 0, said = 0, right = 0, unclear = 0, wrong = 0, sittings = 0, wrongSittings = 0, notAsked = 0, notAskedSchool = 0, ceiling = 0, counted = 0
const sizes: number[] = [], blockCounts: number[] = []
for (const f of files) {
  const truths = JSON.parse(readFileSync(root + '/truth/' + f + '.json', 'utf8'))
  const truth = new Map<string, any>((Array.isArray(truths) ? truths : truths.sessions).map((t: any) => [t.id, t.stretches ?? t.truth]))
  for (const x of load(root + '/sessions/' + f + '.json')) {
    const s = read(x), blocks = blocksOf(s), cites = mayCite(s, blocks), r = requests(s, blocks)
    const at = (time: string) => { const q = truth.get(s.id).find((q: any) => mins(q.from) <= mins(time) && mins(time) <= mins(q.to)); return q && { label: (q.label ?? q.truth) as string, fair: [...(q.also_acceptable ?? q.also_fair ?? [])] as string[] } }
    sittings++; blockCounts.push(blocks.length)
    if (r) sizes.push(JSON.stringify(settings(r.first).messages).length); else notAsked++
    const texts = new Map(cites.map(c => { const b = blocks[Number(c.slice(1)) - 1]; return [c, vocab(c[0] === 'N' ? s.notes[Number(c.slice(1)) - 1]! : b!.kind === 'class page' ? b!.words.join(' ') : '')] as const }))
    const nearest = (i: number) => { const v = vocab(blocks[i]!.title + ' ' + blocks[i]!.words.join(' ')); return cites.map(c => [c, [...texts.get(c)!].filter(w => v.has(w)).length] as const).sort((a, b) => b[1] - a[1])[0] }
    let replies = saved?.get(s.id)
    if (!saved && r) {
      const line = blocks.map((b, i) => {
        const near = nearest(i)!, labels = b.times.map(t => at(t)?.label)
        const yes = name === 'always' || name === 'words' && near[1] > 0 || name === 'perfect' && labels.filter(l => l === 'school').length * 2 > labels.length
        return 'B' + b.n + (yes ? ' school ' + near[0] : ' unsure')
      }).join('\n')
      replies = { first: line, second: line }
    }
    const got = judge(x, replies)
    let bad = false
    blocks.forEach((b, i) => {
      const says = ownWords ? got.raw[i]!.first?.word === 'school' : got.answers[i]!.answer === 'school'
      const labels = b.times.map(at).filter(q => !!q)
      counted += labels.length
      ceiling += Math.max(0, ...[...new Set(labels.map(l => l.label))].map(l => labels.filter(q => q.label === l).length))
      for (const q of labels) {
        minutes++
        if (q.label === 'school') { school++; if (says) found++; if (!r) notAskedSchool++ }
        if (!says) continue
        said++
        if (q.label === 'school' || q.fair.includes('school')) right++; else { q.label === 'truly unclear' ? unclear++ : wrong++; bad = true }
      }
    })
    if (bad) wrongSittings++
  }
}
const pc = (a: number, b: number) => b ? (100 * a / b).toFixed(0) + '%' : 'none'
const mid = (a: number[]) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)]
console.log(JSON.stringify({
  who: saved ? 'saved replies' : 'stand-in: ' + name, marking: ownWords ? "the model's own words" : 'what the code lets out', files: which, sittings, minutes,
  'said school, minutes': said, 'of those right': pc(right, said), 'really unclear': unclear, 'really play or other': wrong,
  'school minutes found': found + ' of ' + school + ' (' + pc(found, school) + ')', 'sittings with a wrong "school"': wrongSittings,
  'sittings not asked about': notAsked, 'school minutes in those': notAskedSchool,
  'best possible with one answer a block': pc(ceiling, counted), 'blocks, middle and most': [mid(blockCounts), blockCounts.at(-1)],
  'prompt letters, middle and most': [mid(sizes), sizes.at(-1)],
}, null, 1))
