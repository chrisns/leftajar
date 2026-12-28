// Method 3: the child says what it is for, then light checks.
// Plain TypeScript for Node 23.6 or later. No packages, no network, no model.
// Input: one session, as in docs/context/sessions. Output: stretches with a verdict, a fact and the minute that shows it.

import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export type Verdict = 'school' | 'worthwhile other' | 'own interest' | 'play' | 'cannot tell'
export interface Minute { time: string; site: string; title: string; words?: string; picture?: string; typing?: boolean }
export interface Session {
  id: string; minutes: Minute[]; known_assignments?: (string | { title: string; status?: string })[]
  child_said_if_asked?: unknown; child_said?: unknown
}
export interface Said { kind: 'school' | 'someone else' | 'mine' | 'game' | 'not clear' | 'nothing'; words: string; topics: Set<string>; from?: string }
export interface Stretch { session: string; from: string; to: string; verdict: Verdict; reason: string; look: string }

// ---- small word helpers -------------------------------------------------------------------------
const DULL = new Set(('the a an and or of to in on at is it its was were be are for with from by as that this these those they them there then than you your my me we our us he she his her not no do did done doing does have has had got get can could would will just some all any one two three four five six what when where who why how which up out into about after before now new page more most open tab google docs slides sheets search youtube results video watch untitled document chrome window next back home menu click type year class school homework work set day days week monday tuesday wednesday thursday friday saturday sunday due bring make find show use read look looking looked like want need think going still really only also first last each every made making write put been because were thing things stuff something nothing much many good well it\'s i\'m don\'t dunno know say said says tell told see let kids easy best facts fact game games play playing played practice practise finish try time ask list sheet answer answers question questions minutes learn test').split(' '))
const stem = (w: string) => w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '')
export const topics = (text: string) => new Set((text.toLowerCase().match(/[a-z']{3,}/g) ?? []).filter(w => !DULL.has(w)).map(stem).filter(w => w.length > 2 && !DULL.has(w)))
const shared = (a: Set<string>, b: Set<string>) => [...a].filter(w => b.has(w))
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h! * 60 + m! }

// ---- 1. what the child said ---------------------------------------------------------------------
const NOT_SCHOOL = /\b(not|isn't|no)\b[^.]{0,12}\b(home ?work|school)\b/i
const FOR_SCHOOL = /\b(home ?work|school|teacher|class\b|(mr|mrs|miss|ms) [A-Z]|spellings?|times tables|my (maths|reading|sheet|words|project|poster|questions|fractions|recorder|report|sentences)|revis\w+|(have|had|got|supposed) to|hand(ed)? (it )?in|(it'?s|is) (maths|science|english|computing)|for (monday|tuesday|wednesday|thursday|friday|music|maths|science|topic)|quiz tomorrow)/i
const FOR_OTHERS = /\b(cubs|brownies|beavers|scouts|rainbows|guides|club|party|birthday|sale|fair|fete|church|choir|exam|grade|match|team|for (my |our )?(nan|gran|grandad|grandma|grandpa|mum|dad|brother|sister|cousin|uncle|aunt\w*|friend)|grandad's|surprise)\b/i
const MINE = /\b(just mine|my favourite|i (just )?(like|liked|love|wanted)|for fun)\b/i
const GAME = /\b(play(ing|ed)?|a game|game)\b/i
const VAGUE = /\b(dunno|don'?t know|might be|sort of|not sure)\b/i

export function listen(session: Session): Said {
  const raw = session.child_said_if_asked ?? session.child_said
  const words = (Array.isArray(raw) ? raw.map(r => String((r as { said?: string }).said ?? '')).join(' ') : String(raw ?? '')).replace(/^"|"$/g, '').trim()
  const kind: Said['kind'] = !words ? 'nothing' : VAGUE.test(words) ? 'not clear' : NOT_SCHOOL.test(words) ? 'mine'
    : FOR_OTHERS.test(words) ? 'someone else' : FOR_SCHOOL.test(words) ? 'school' : MINE.test(words) ? 'mine' : GAME.test(words) ? 'game' : 'not clear'
  return { kind, words, topics: topics(words) }
}

// ---- 2. light checks on what was on screen ------------------------------------------------------
// Signs that somebody set it. Wording a school or a sheet uses, never a site name.
const SET = /\bdue (mon|tue|wed|thu|fri|sat|sun|today|tomorrow|first|\d)|\bhand(ed)? (it |your work )?in\b|\badd your work\b|\bin your own words\b|\bshow your working\b|\bfull sentences?\b|\bfair test\b|\bhave i got\b|\bsuccess criteria\b|\bkey words?\b|\bbring (it|this|in|your)\b|\bmy topic is\b|\blearning objective\b|\bWALT\b|\bname:|\bclass:|\bhome ?work\b|\bhome learning\b|\b(spelling|list|week|wk) ?\d+\b|\bassignment\b|\bturn(ed)? in\b/i
const TEACHER = /\b(Mr|Mrs|Miss|Ms) [A-Z][a-z]+/
const setSign = (text: string) => text.match(SET)?.[0] ?? text.match(TEACHER)?.[0]
// Practice for school often comes dressed as a game, so these stop "Level 2" from meaning play.
const PRACTICE = /\b\d+ (out )?of \d+\b|\bcorrect\b|\baccuracy\b|\bwords to try\b|\bmy lists?\b|\bnew list\b|\d ?[x×+÷] ?\d|\blesson \d+|\btype the word\b|\bspell(ing)?s?\b|\btimes tables?\b|\bquiz\b/i
const CLASS_PAGE = /classroom|class ?page|classwork|home-learning|\bclass\b.*\b(stream|topic|page)\b/i
const FUNNY = /\b(funn(y|iest)|fails?|compilation|insane|who wins|\bvs\b|giant|prank|try not to laugh|top \d+|100 days|epic|challenge|party mix|1 hour|skins?|satisfying|world'?s biggest)\b/i
const GAMEY = /\b(lives|coins?|game over|play (now|free|again)|try again|high score|best score|score:? \d|lap \d|k\.o|respawn|choose (your|a) (cat|fighter|rocket|car|character|kart|hat)|shop|garage|level \d+|streak|boss|power.?up|rematch|endless|smash|coins)\b/i
const OUTSIDE = /\b(akela|cubs|brownies|club|members only|dear (mum|dad|nan|gran)|grandad|nan'?s?|grandma|birthday|party|cousin|pocket money|raffle|cake sale|rescue|quiz night|my own)\b/i
const MAKER = /docs\.google|canva|scratch|makecode|slides|drawings|forms|studio\.code|notebook|jamboard/i

interface Visit { from: number; to: number; site: string; title: string; ms: Minute[]; text: string; topics: Set<string>; maker: boolean; typed: boolean; blank: boolean
  set: Minute | null; practice: boolean; task: string[]; fun: Minute | null; funny: boolean; outside: Minute | null; verdict?: Verdict; reason?: string; look?: string }

const textOf = (m: Minute) => m.title + ' . ' + (m.words ?? '')
const isBlank = (m: Minute) => !m.site || /^\(|^(new tab|desktop|chrome:)|lock/i.test(m.site) || /new tab|picture missing|screen locked/i.test(m.title)

function visits(s: Session, tasks: Set<string>): Visit[] {
  const out: Visit[] = []
  for (const m of s.minutes) {
    const last = out.at(-1), t = mins(m.time)
    if (last && last.site === m.site && last.title === m.title && t - last.to <= 1) { last.ms.push(m); last.to = t; continue }
    out.push({ from: t, to: t, site: m.site, title: m.title, ms: [m] } as Visit)
  }
  for (const v of out) {
    v.text = v.ms.map(textOf).join(' . ')
    v.topics = topics(v.text)
    v.maker = MAKER.test(v.site)
    v.typed = v.ms.some(m => m.typing)
    v.blank = v.ms.every(isBlank)
    v.set = v.ms.find(m => setSign(textOf(m))) ?? null
    v.practice = PRACTICE.test(v.text)
    v.task = shared(tasks, v.topics)
    v.funny = FUNNY.test(v.text)
    v.fun = v.ms.find(m => GAMEY.test(textOf(m))) ?? (v.funny ? v.ms[0]! : null)
    v.outside = v.ms.find(m => OUTSIDE.test(textOf(m))) ?? null
  }
  return out
}

// ---- 3. put the two together --------------------------------------------------------------------
export function judge(s: Session, said: Said = listen(s)): Stretch[] {
  const open = (s.known_assignments ?? []).filter(a => typeof a === 'string' || !/returned|marked done$/.test(a.status ?? '') || /not marked/.test(a.status ?? ''))
  const tasks = topics(open.map(a => typeof a === 'string' ? a : a.title).join(' . '))
  const vs = visits(s, tasks)
  const give = (v: Visit, verdict: Verdict, reason: string, look = v.ms[0]!.time) => { if (!v.verdict) Object.assign(v, { verdict, reason, look }) }

  for (const v of vs) if (v.blank) give(v, 'cannot tell', 'Nothing to see in these minutes.')

  // Words that belong to the set work. They start with the task and class page, and grow with the work itself.
  const work = new Set(tasks)
  const classPage = vs.filter(v => CLASS_PAGE.test(v.site))
  for (const v of classPage) for (const w of v.topics) work.add(w)
  const claimed = said.kind === 'school'
  const outsideSaid = said.kind === 'someone else'
  const key = (v: Visit) => v.site + '|' + v.title

  // The pieces of work: something being made or done that carries a sign of being set.
  const pieces = new Set<string>()
  for (const v of vs) {
    if (v.blank || CLASS_PAGE.test(v.site)) continue
    const playful = v.funny || (v.fun !== null && !v.practice && !v.maker)
    const why = v.set && !v.outside && !outsideSaid && !playful ? 'set'
      : !playful && v.task.length >= (v.fun ? 2 : 1) ? 'task'
      : !playful && !v.fun && classPage.length && shared(work, v.topics).length >= 2 ? 'class' : ''
    if (!why) continue
    pieces.add(key(v))
    give(v, 'school', why === 'set' ? 'The page reads like set work: "' + setSign(textOf(v.set!)) + '".'
      : why === 'task' ? 'Matches the task on the list: ' + v.task.slice(0, 3).join(', ') + '.'
      : 'Matches the class page they opened.', (why === 'set' ? v.set! : v.ms[0]!).time)
    for (const w of v.topics) work.add(w)
  }
  for (const v of classPage) give(v, 'school', 'The class page was open.')
  for (const v of vs) if (!v.verdict && pieces.has(key(v))) give(v, 'school', 'Same piece of work as before.')

  // Looking things up: it must sit next to the work, share its words and not look like fun.
  vs.forEach((v, i) => {
    if (v.verdict) return
    const near = (w: Visit) => w.verdict === 'school' && Math.min(Math.abs(w.from - v.to), Math.abs(v.from - w.to)) <= 12
    const before = vs.slice(0, i).some(near), after = vs.slice(i + 1).some(near)
    const words = shared(work, v.topics)
    const leadsIn = vs.slice(i + 1).some(w => w.verdict === 'school' && w.maker && w.from - v.to <= 5) && words.length >= 2
    if (((before && after && words.length) || leadsIn) && !v.fun) give(v, 'school', 'Looked up for the work: ' + words.slice(0, 3).join(', ') + '.')
  })

  // Something made for somebody else, or for themselves, carries the pages looked up for it.
  const elsewhere = new Set(vs.filter(v => v.outside && v.maker).flatMap(v => [...v.topics]))
  const foundWork = pieces.size > 0
  for (const v of vs) {
    if (v.verdict) continue
    const fits = shared(said.topics, v.topics)
    if (v.fun && v.practice) give(v, 'cannot tell', 'It looks like practice and like a game.', v.fun.time)
    else if (v.fun && !v.maker) give(v, 'play', 'On screen: "' + (textOf(v.fun).match(GAMEY) ?? textOf(v.fun).match(FUNNY))?.[0] + '".', v.fun.time)
    else if (outsideSaid && v.set && !v.outside) give(v, 'cannot tell', 'They said "' + said.words + '". The page also shows "' + setSign(textOf(v.set)) + '".', v.set.time)
    else if (outsideSaid) give(v, 'worthwhile other', 'They said "' + said.words + '".')
    else if (v.outside) give(v, 'worthwhile other', 'On screen: "' + textOf(v.outside).match(OUTSIDE)![0] + '".', v.outside.time)
    else if (shared(elsewhere, v.topics).length >= 2) give(v, 'worthwhile other', 'Goes with something they were making for somebody else.')
    // Children often undersell set work, so "just" and "nothing" settle nothing, and nor does any answer when set work was found too.
    else if (said.kind === 'mine' && !foundWork) give(v, 'own interest', 'They said "' + said.words + '".')
    else if (fits.length) give(v, 'cannot tell', 'They said "' + said.words + '". It is about that, but nothing shows who set it.')
    else give(v, 'cannot tell', claimed ? 'They said "' + said.words + '". The screen alone cannot settle it.' : foundWork ? 'Set work was found, but nothing ties these minutes to it.' : 'Nothing set that we know of.')
  }

  const out: Stretch[] = []
  let longest = 0
  for (const v of vs) {
    const last = out.at(-1), a = v.ms[0]!.time, b = v.ms.at(-1)!.time
    if (last && last.verdict === v.verdict && v.from - mins(last.to) <= 1) {
      last.to = b
      if (v.ms.length > longest) { longest = v.ms.length; last.reason = v.reason!; last.look = v.look! } // the fact that covers most of it
      continue
    }
    longest = v.ms.length
    out.push({ session: s.id, from: a, to: b, verdict: v.verdict!, reason: v.reason!, look: v.look! })
  }
  return out
}

// ---- 4. whether to ask at all -------------------------------------------------------------------
// Judge first with no words. Ask once, afterwards, only if enough minutes are still open.
export const SILENT: Said = { kind: 'nothing', words: '', topics: new Set() }
export function worthAsking(s: Session, atLeast = 5): boolean {
  return judge(s, SILENT).filter(x => x.verdict === 'cannot tell' && !/^Nothing to see/.test(x.reason))
    .reduce((n, x) => n + s.minutes.filter(m => m.time >= x.from && m.time <= x.to).length, 0) >= atLeast
}

// ---- 5. on its own: node judge.ts ../../sessions/1.json [--not-asked] -----------------------------
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = JSON.parse(readFileSync(process.argv[2] ?? '', 'utf8'))
  const list: Session[] = Array.isArray(read) ? read : read.sessions ?? [read]
  const silent = process.argv.includes('--not-asked')
  console.log(JSON.stringify(list.flatMap(s => silent ? judge(s, SILENT) : judge(s)), null, 1))
}
