// Ask the child one good question at a natural break. Plain TypeScript for Node 22.18 or later, no packages.
//   node ask.ts [--believe] <session file...>    prints one JSON document of answers, in the same shape as docs/context/results/blind-*.json
// The three functions a real build would keep are whenToAsk, questionFor and whatTheParentReads.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export type Minute = { time: string; site: string; title: string; words: string; picture?: string; typing: boolean }
export type Session = {
  id: string; minutes: Minute[]; no_picture?: unknown[]; known_assignments?: unknown[]
  child_said_if_asked?: unknown; child_said?: unknown
}
export type Page = { key: string; title: string; site: string; times: string[] }
export type Tap = 'teacher' | 'someone else' | 'I picked it' | 'not sure'
export type Ask = { page: Page; at: string; how: 'at a break' | 'waiting on their page' }

// All five numbers are guesses to be changed after the paper test in README.md.
export const T = {
  longEnough: 8,     // minutes on one page before it is worth a question
  away: 3,           // minutes on something else before we call it a break. Even so, about 4 in 10 came back (README.md)
  stillFresh: 10,    // do not ask about a page left longer ago than this
  quietAfterGap: 5,  // minutes of silence after any minute with no picture, whatever the cause
  lastCall: '19:30', // late in the evening: nothing new appears after this; it waits until tomorrow, then is dropped
}

export const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))

// Pages we never ask about, because the question itself would be prying or pointless. The result is silence, with no reason recorded.
const NEVER_SITE = /google\.[a-z.]+\/(search|images)|^(www\.)?google\.(com|co\.uk)$|\/results|classroom\.google|classpage|classnest|chat|mail|meet\.google|messages|^\(|^$|new ?tab|lock screen|^desktop$|keeping-safe/i
const DELICATE = /\b(died|dying|death of|funeral|divorc\w*|bull(y|ied|ying)|self.?harm|suicid\w*|depress\w*|anxi\w*|worr(y|ied|ies)|scared|lonely|sad|cry(ing)?|hurt(s|ing)?|abuse\w*|period|puberty|pregnan\w*|cancer|hospital|secret|surprise|run(ning)? away|help ?line|childline)\b/i

const plainSite = (s: string) => s.toLowerCase().replace(/^www\./, '').replace(/ \(.*\)$/, '').trim()
const plainTitle = (t: string) => t.toLowerCase().replace(/ [-|] (google (docs|slides|sheets|forms|drawings)|youtube|bbc iplayer)$/, '').trim()
export const pageKey = (m: Minute) => plainSite(m.site) + ' | ' + plainTitle(m.title)

/** Group a sitting by page. An answer about one page is never spread to another. */
export function pages(seen: Minute[]): Page[] {
  const all = new Map<string, Page>(), leaveAlone = new Set<string>()
  for (const m of seen) {
    const key = pageKey(m)
    if (NEVER_SITE.test(m.site) || DELICATE.test(m.title + ' ' + m.words)) leaveAlone.add(key)
    const p = all.get(key) ?? { key, title: m.title, site: m.site, times: [] }
    p.times.push(m.time); all.set(key, p)
  }
  return [...all.values()].filter(p => !leaveAlone.has(p.key))
}

/** Called once a minute with only what has been seen so far. Returns a page to ask about, or null.
 *  It is a strip along the edge of the page: no sound, covers nothing, takes no keys. */
export function whenToAsk(seen: Minute[], askedToday: boolean): Page | null {
  const now = seen.at(-1)
  if (askedToday || !now || now.typing || now.time > T.lastCall) return null
  const t = mins(now.time)
  // A help site, a crash and a shut lid all look the same here: a hole in the times. We go quiet after every one of them.
  for (let i = seen.length - 1; i > 0 && t - mins(seen[i]!.time) <= T.quietAfterGap; i--)
    if (mins(seen[i]!.time) - mins(seen[i - 1]!.time) > 1) return null
  const away = seen.slice(-T.away)
  if (away.length < T.away || away.some(m => m.typing)) return null
  return pages(seen)
    .filter(p => p.times.length >= T.longEnough && t - mins(p.times.at(-1)!) <= T.stillFresh && !away.some(m => pageKey(m) === p.key))
    .sort((a, b) => b.times.length - a.times.length)[0] ?? null
}

/** If no break came, one card waits on the child's own page for the next time they look. Nothing pops up. */
export function waiting(seen: Minute[], askedToday: boolean): Page | null {
  if (askedToday) return null
  return pages(seen).filter(p => p.times.length >= T.longEnough).sort((a, b) => b.times.length - a.times.length)[0] ?? null
}

/** The words. Who asked for it is a fact a child knows. "Was it homework?" is a verdict, and gives our guess away. */
export function questionFor(p: Page) {
  return {
    picture: p.times[Math.floor(p.times.length / 2)]!, // the small picture shown beside the words
    title: p.title,
    ask: 'Did someone ask for this, or did you pick it?',
    small: 'Any answer is fine. None of them takes time away.',
    buttons: ['A teacher asked', 'Someone else asked', 'I picked it', 'Not sure, or both'],
    then: 'Want to say what you were making or finding out? You can leave this blank.',
    reply: 'Thanks for telling us.',
    close: 'Not now',
  }
}

/** Nothing is added when they did not answer, so nobody can read silence as an answer. No clock, limit or lock is an input or an output. */
export function whatTheParentReads(p: Page, tap: Tap | null, words = ''): { line: string; taps: string[] } | null {
  if (!tap) return null
  const said = { teacher: 'a teacher asked for it', 'someone else': 'someone else asked for it', 'I picked it': 'they picked it', 'not sure': 'not sure, or both' }[tap]
  return {
    line: p.title + ', ' + p.times.length + ' minutes. They said: ' + said + (words ? ', "' + words + '"' : '') + '.',
    taps: tap === 'teacher' ? ['Yes, it was set', 'Leave it'] : [], // one tap adds it to the list of set work, so the same page is not asked about again
  }
}

// ---- Below here is only for trying it on the invented sessions. ----

/** The invented children answered in words, to a wider question. This sorts their words into the four buttons. A real child taps. */
export function tapFromWords(text: string): Tap | null {
  const t = text.toLowerCase()
  if (!t.trim()) return null
  if (/\b(sort of|might be|don't know|do not know|dunno|not sure|can't tell you)\b/.test(t)) return 'not sure'
  if (/not homework|just mine|my own|favourite|just for fun|i like|i liked|just (looking|watching|curious|a quiz|piano|hedgehogs|titanic)|^\W*nothing|because i want/.test(t)) return 'I picked it'
  if (/\b(club|nan|nana|gran|grandad|grandpa|grandma|mum|dad|party|cake sale|cousin|team|my exam)\b/.test(t)) return 'someone else'
  if (/homework|for school|for maths|for music|for topic|my (maths|poster|sheet|spellings|reading|report|sentences|times tables|romans)|spellings|science week|it's (maths|science)|\b(mr|mrs|miss|ms) [a-z]+|have to|had to|have got to|you've got to|for (monday|tuesday|wednesday|thursday|friday)|homework|shape sheet|in september/.test(t)) return 'teacher'
  if (/\b(play(ing|ed)?|watching|game|i'm making|i'm looking)\b/.test(t)) return 'I picked it'
  return null
}

/** Walk a sitting minute by minute, as the laptop would, and stop at the first question. */
export function run(s: Session): Ask | null {
  for (let i = 1; i <= s.minutes.length; i++) {
    const p = whenToAsk(s.minutes.slice(0, i), false)
    if (p) return { page: p, at: s.minutes[i - 1]!.time, how: 'at a break' }
  }
  const p = waiting(s.minutes, false)
  return p && { page: p, at: s.minutes.at(-1)!.time, how: 'waiting on their page' }
}

export function wordsAt(s: Session, at: string): string {
  const c = s.child_said_if_asked ?? s.child_said
  if (typeof c === 'string') return c
  if (!Array.isArray(c)) return ''
  const near = [...c].sort((a, b) => Math.abs(mins(a.when) - mins(at)) - Math.abs(mins(b.when) - mins(at)))[0]
  return near?.said ?? ''
}

/** Telling words shared by the page and one piece of set work the parents have noted. */
export function sharedWords(s: Session, p: Page): string[] {
  const dull = new Set('that this then from with have your what when five four three page class read write make finish week home school work homework paper about after before monday tuesday wednesday thursday friday saturday sunday title status marked done teacher'.split(' '))
  const telling = (x: string) => new Set((x.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter(w => !dull.has(w)).map(w => w.replace(/(ies|es|s)$/, '')))
  const onPage = telling(s.minutes.filter(m => p.times.includes(m.time)).map(m => m.title + ' ' + m.words).join(' '))
  const lists = (s.known_assignments ?? []).map(k => [...telling(typeof k === 'string' ? k : String((k as { title?: string }).title ?? ''))].filter(w => onPage.has(w)))
  return lists.sort((a, b) => b.length - a.length)[0] ?? []
}

/** What the software may say. Only "school", and only when the child AND a note of set work agree. Never "not school".
 *  believe = true repeats the child's answer as if it were the truth. It is here only to measure how unsafe that is. */
export function answers(s: Session, ask: Ask | null, tap: Tap | null, believe = false) {
  const out: { id: string; from: string; to: string; answer: 'school' | 'not school' | 'cannot tell'; reason: string }[] = []
  const about = new Set(tap && ask ? ask.page.times : [])
  const shared = tap && ask ? sharedWords(s, ask.page) : []
  const verdict = tap === 'teacher' && (believe || shared.length >= 2) ? 'school' : believe && (tap === 'I picked it' || tap === 'someone else') ? 'not school' : 'cannot tell'
  let last = -9
  for (const m of s.minutes) {
    const answer = about.has(m.time) ? verdict : 'cannot tell'
    const reason = !about.has(m.time) ? 'No answer about this page' : 'They said: ' + tap + (verdict === 'school' && !believe ? '. Set work noted, with the same words: ' + shared.join(', ') : '')
    const prev = out.at(-1)
    if (prev && prev.answer === answer && prev.reason === reason && mins(m.time) - last === 1) prev.to = m.time
    else out.push({ id: s.id, from: m.time, to: m.time, answer, reason })
    last = mins(m.time)
  }
  return out
}

export function load(file: string): Session[] {
  const d = JSON.parse(readFileSync(file, 'utf8'))
  return Array.isArray(d) ? d : d.sessions
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const believe = process.argv.includes('--believe'), files = process.argv.slice(2).filter(f => f !== '--believe')
  if (!files.length) { console.error('usage: node ask.ts [--believe] <session file...>'); process.exit(1) }
  const all = files.flatMap(load)
  const asked = all.map(s => { const a = run(s); return { s, a, tap: a && tapFromWords(wordsAt(s, a.at)) } })
  console.log(JSON.stringify({
    judge: 'ask the child one question at a natural break',
    mode: believe ? 'believes every answer (for measuring only)' : 'careful (the proposal)',
    questions: asked.filter(x => x.a).map(x => ({ id: x.s.id, at: x.a!.at, how: x.a!.how, about: x.a!.page.title, minutes: x.a!.page.times.length, tap: x.tap })),
    answers: asked.flatMap(x => answers(x.s, x.a, x.tap, believe)),
  }, null, 1))
}
