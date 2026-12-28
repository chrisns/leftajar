// Method 12: one mark and one round trip. The simplest judge that looks past the site. Node 24 or later, no packages, no network.
//   node judge.ts <sessions.json>
// Prints { judge, answers: [{ id, from, to, answer, reason }] }. "answer" is only ever "school" or "cannot tell". It never says "not school".
//
// 1. MARK.  A page counts if the page itself shows that school asked for it, or it shares two telling words with a parent's note.
// 2. NEXT.  The page opened straight from a marked page counts too (not from a document: anything can follow a document).
// 3. TRIP.  A short look elsewhere counts if the child leaves a marked page and comes back to the same one.
// A parent's tap on a page beats all three, and spreads by 2 and 3 like any mark.
// Nothing follows on from the last handed-in page (rule 2). The marked pages themselves stay marked.
import { readFileSync, realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export type Answer = { id: string; from: string; to: string; answer: 'school' | 'cannot tell'; reason: string }
export type Tap = { site: string; title: string; school: boolean }
export type Rules = { mark: boolean; notes: boolean; next: boolean; trip: boolean; veto: boolean }
export const ALL: Rules = { mark: true, notes: true, next: true, trip: true, veto: true }
export const CANNOT = "The computer can't tell."
const LONGEST_TRIP = 5 // minutes. A guess, not tuned

type Page = { from: string; to: string; end: number; times: string[]; site: string; title: string; text: string; key: string }

const str = (v: unknown): string => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''
const list = (v: unknown): any[] => Array.isArray(v) ? v : v == null ? [] : [v]
export const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
export const siteOf = (s: string) => s.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').trim()

// The laptop must already have left help sites out. This is a second lock, not the first.
const HELP = /childline|child line|samaritans|nspcc|kooth|papyrus|the ?mix\b|\bshout\b.*(text|crisis)|85258|0800 ?1111|116 ?123|ceop|help ?line|young ?minds/i
const NOBODY = /^\W*(no picture|not recorded|screen (locked|off)|lock screen|new tab|chrome:\/\/newtab|picture missing)?\W*$/i

// What a page says when school asked for it.
const MARK = /\b(set by|from your teacher|class code|home ?learning|homework|hand(ed)? in|turn(ed)? in|due (on |by )?(mon|tues|wednes|thurs|fri)day|due tomorrow|in your own words|success criteria|learning objective|worksheet)\b/i
const NAMED = /\b([A-Z][a-z]+ [Cc]lass|Class \d|Year [1-6]|Y[1-6]|(Mr|Mrs|Miss|Ms)\.? [A-Z][a-z]+)\b/ // a class or a teacher
const VIDEO = /youtube|youtu\.be|vimeo|vidnook/ // a video cannot vouch for itself
const CLASS_PAGE = /classroom\.google|classpage|home-?learning|classdojo|seesaw|showbie|satchel|\.sch\.uk/
const DOCUMENT = /docs\.google|canva\.com|office\.com/
const DONE = /\b(handed in|turned in|marked as done|returned)\b/i
const FUN = /\b(lives|coins|shop|arcade|high score|level \d+|subscribe|funny|fails?)\b/i

const DULL = new Set('about after answer answers before check class day days document each every facts finish five four friday from hand have home homework into learn list make minutes monday next night note page pages project questions read school science sheet show sign slides some task tell test that them then this three thursday times today topic tuesday watch wednesday week what when with words work write year your youtube google docs search'.split(' '))
const telling = (t: string) => new Set((t.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter(w => !DULL.has(w)).map(w => w.replace(/(ies|ing|es|s)$/, '')))

function pagesOf(raw: any): Page[] {
  const out: Page[] = []
  for (const m of list(raw?.minutes)) {
    const time = str(m?.time), site = siteOf(str(m?.site)), title = str(m?.title), words = list(m?.words).map(str).join(' ')
    if (!/^\d\d:\d\d$/.test(time) || NOBODY.test(site) || HELP.test(site + ' ' + title + ' ' + words)) continue
    let p = out.at(-1)
    const key = site + ' | ' + title
    if (!p || p.key !== key || mins(time) - p.end !== 1) out.push(p = { from: time, to: time, end: 0, times: [], site, title, text: title, key })
    p.to = time; p.end = mins(time); p.times.push(time); p.text += ' ' + words
  }
  return out
}

/** The one place that decides. Give it a sitting, get stretches back. Bad input gives nothing, never an error. */
export function judge(raw: any, taps: Tap[] = [], on: Rules = ALL): Answer[] {
  const pages = pagesOf(raw), why = new Array<string>(pages.length).fill('')
  const notes = list(raw?.known_assignments).map(a => str(typeof a === 'object' ? a?.title ?? a?.text : a)).filter(Boolean)
  const tapped = new Map(taps.map(t => [siteOf(t.site) + ' | ' + t.title, t.school]))

  // 1. Marks. What a page says at any point in the sitting counts for every visit to it.
  const whole = new Map<string, string>()
  for (const p of pages) whole.set(p.key, (whole.get(p.key) ?? '') + ' ' + p.text)
  const markOf = (p: Page): string => {
    const text = whole.get(p.key)!, tap = tapped.get(p.key)
    if (tap !== undefined) return tap ? 'A parent said this was set.' : ''
    if (on.veto && FUN.test(p.text)) return ''
    if (on.mark && CLASS_PAGE.test(p.site)) return 'The class page.'
    const hit = on.mark && !VIDEO.test(p.site) && (text.match(MARK) ?? text.match(NAMED))
    if (hit) return 'The page says "' + hit[0] + '".'
    const seen = telling(text)
    for (const n of on.notes ? notes : []) { const both = [...telling(n)].filter(w => seen.has(w)); if (both.length >= 2) return 'Shares "' + both.slice(0, 2).join('" and "') + '" with the note "' + n + '".' }
    return ''
  }
  let spent = -1 // the last page showing work handed in. Rule 2 does not start from it
  pages.forEach((p, i) => { why[i] = markOf(p); if (DONE.test(p.text)) spent = i })
  const marked = why.map(Boolean)

  // 2. Opened straight from a marked page.
  if (on.next) pages.forEach((p, i) => {
    const q = pages[i - 1]
    if (!why[i] && q && marked[i - 1] && i - 1 !== spent && !DOCUMENT.test(q.site) && p.end - p.times.length === q.end && !(on.veto && FUN.test(p.text)) && tapped.get(p.key) !== false) why[i] = 'Opened straight from "' + q.title + '".'
  })

  // 3. Left a marked page and came back to the same one soon after.
  if (on.trip) pages.forEach((p, i) => {
    if (!marked[i]) return
    const j = pages.findIndex((q, k) => k > i && q.key === p.key)
    if (j < 0 || mins(pages[j]!.from) - p.end - 1 > LONGEST_TRIP) return
    for (let k = i + 1; k < j; k++) if (!why[k] && !(on.veto && FUN.test(pages[k]!.text)) && tapped.get(pages[k]!.key) !== false) why[k] = 'Between two visits to "' + p.title + '".'
  })

  const out: Answer[] = []
  pages.forEach((p, i) => {
    const a: Answer = { id: str(raw?.id), from: p.from, to: p.to, answer: why[i] ? 'school' : 'cannot tell', reason: why[i] || CANNOT }, b = out.at(-1)
    if (b && b.reason === a.reason && mins(a.from) - mins(b.to) === 1) b.to = a.to; else out.push(a)
  })
  return out
}

export const load = (path: string): any[] => { const x = JSON.parse(readFileSync(path, 'utf8')); return Array.isArray(x) ? x : list(x?.sessions) }

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const file = process.argv[2]
  if (!file) { console.error('usage: node judge.ts <sessions.json>'); process.exit(2) }
  console.log(JSON.stringify({ judge: 'method 12, a mark and a round trip', answers: load(file).flatMap(s => judge(s)) }, null, 1))
}
