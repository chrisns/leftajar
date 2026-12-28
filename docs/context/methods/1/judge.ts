// Judge school work with plain rules over the whole session. No packages, no network, no model.
//   node judge.ts <sessions.json> [--see all|titles|site] [--no-said]
// Prints {judge, set, answers:[{id, from, to, answer, reason}]}. Times include both ends.
// Answers: school | worthwhile other | own interest | play | cannot tell
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export type Answer = 'school' | 'worthwhile other' | 'own interest' | 'play' | 'cannot tell'
export type Stretch = { id: string; from: string; to: string; answer: Answer; reason: string }
export type Options = { see?: 'all' | 'titles' | 'site'; said?: boolean }
type Kind = 'gap' | 'empty' | 'class' | 'made' | 'exercise' | 'game' | 'video' | 'search' | 'talk' | 'page'
type Minute = { time: string; site: string; title: string; words: string; typing: boolean; query: string; kind: Kind; vocab: Set<string>; text: string; fun: boolean }
type Task = { text: string; vocab: Set<string>; until: number; from: 'list' | 'class page' }
type Made = { titles: string[]; at: number[]; vocab: Set<string>; titleVocab: Set<string>; text: string; answer: Answer; reason: string; done: number }
type Verdict = { answer: Answer; reason: string }

// ---------- reading a session: every odd shape becomes a plain one ----------

const str = (v: unknown): string => typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''
const list = (v: unknown): any[] => Array.isArray(v) ? v : v == null ? [] : [v]
const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return (h || 0) * 60 + (m || 0) }

const DULL = new Set(('the and for you your with that this was were are but not have has had how what why who when where which does did can could would will its his her she him they them their there then than from into out about all any get got one two three our off too just like more most some very been being make made making new tab page pages untitled document documents google docs doc slides slide sheets sheet search home youtube www com http https org example results result images image video videos watch click add title next menu save saved print share shared copy file view visit edit open close first last back here now day today week kids facts fact things thing time times minute minutes year class classwork stream part name names question questions answer answers write writing work set also only over after before because presentation forms form bbc bitesize wikipedia hello help free play easy best put did didnt dont doing done really much many tell say said see look use used using going goes want need know well again start started think would because very good big little old thing something them these those his her she him has had yes not always never still while').split(' '))
const stem = (w: string) => w.replace(/(ies)$/, 'y').replace(/(ings?|ed|es|s)$/, '').slice(0, 9)
export function vocabOf(text: string): Set<string> {
  const out = new Set<string>()
  for (const w of text.toLowerCase().replace(/['’]/g, '').match(/[a-zà-ÿ]{3,}|\d{2,}/g) ?? [])
    if (!DULL.has(w)) { const s = stem(w); if (s.length > 2 || /\d/.test(s)) out.add(s) }
  return out
}
const shared = (a: Set<string>, b: Set<string>) => [...a].filter(w => b.has(w))
const letters = (words: string[]) => words.filter(w => !/^\d+$/.test(w))

const CLASS = /classroom\.google|classpage|classnest|classdojo|seesaw|firefly|showbie|satchel|teams\.microsoft|\.sch\.uk/
const MADE_SITE = /docs\.google|canva\.|office\.com|cardmaker|book ?creator|sheets\.|slides\.|jamboard|padlet|scratch\.mit|makecode|studio\.code/
const MADE_WORDS = /\b(when flag clicked|forever|new variable|costumes|see inside|untitled (document|presentation|spreadsheet)|build mode|picture saved|level maker|test level|reading record)\b/i
const EXERCISE = /\b(questions? \d+ (of|out)|accuracy \d|\d+ (x|\+|-|÷|×) \d+ ?=|correct\b|not quite|the answer is|type the word|words? to (try|practise)|puzzle \d|lesson \d+|name the note|\d+ words a minute|\d+ out of \d+|hide the word|you got \d+ of \d+|my lists|new list|splash!)/i
const SHOPPY = /\b(shop|garage|arcade|town square|race again|quick play|endless|skins?|hats?|spin|popular|free play|easy (words|animals)|coin tricks?)\b/i
const GAME = /\b(score:? ?[\d,]+|new best|best:? [\d,]+|high score|lives? \d|level:? \d+|lap \d|game over|play again|try again\?|you (win|won|fell|died|were hit|came \d)|coins?|gems?|flies \d+|skins?|garage|hat shop|frog shop|item shop|mystery crate|daily spin|spin again|choose your (car|kart|fighter|player|ship|cat|robot|team)|wave \d|k\.?o\.?|knockout|crash!|goals \d|race again|arcade|free games|play free|play now|lava run|leaderboard|power.?up|battle|stars? \d|\d stars|height \d+|orders \d|stage \d|again\?|position \d|sunk|pick a (hat|coat)|choose a (hat|bow|rocket)|attempt \d+)(?!\w)/i
const FUN = /\b(funn(y|iest)|fails?|pranks?|silly|lol|challenge|craziest|world'?s worst|top \d+|scariest|deadliest|vs\.?|v lion|who wins|goals this week|top 20 goals|try not to laugh|went too far|insane|100 days|minecraft|roblox|fortnite|skins?|cheats?|coins|simulator|how to get|official (video|trailer)|music video|karaoke|cats? |kittens?|reacts?|unboxing|gone wrong|giant|biggest|cute|games?|tiktok|shorts|mistakes|regrets|best goals|episode \d+)\b/i
const LEARN = /\b(ks[12]|year [1-6]\b|explain(s|ed)|for kids|lesson \d|tutorial|step by step|how (do|does|did|to)|what (is|was|are)|why (do|does|did|is|are))\b/i
const EMPTY = /^(new tab|chrome:\/\/newtab|\(?new tab\)?|about:blank)/i
const GAP = /no picture|picture missing|not recorded|screen (locked|off)|locked?.screen|lock screen|lid closed|no window open|^idle$|^\(none\)$/i

function readMinutes(s: any, see: string): Minute[] {
  const queries = new Map<string, string>()
  for (const q of list(s.searches)) {
    if (typeof q === 'string') { const m = q.match(/^(\d\d?:\d\d)\W+(.*)$/); if (m) queries.set(m[1], m[2]) }
    else if (q) queries.set(str(q.time), str(q.words ?? q.text ?? q.query))
  }
  const rows = list(s.minutes).filter(m => m && str(m.time)).map((m: any): Minute => {
    const site = str(m.site).toLowerCase()
    const title = see === 'site' ? '' : str(m.title).replace(/ - (google (docs|slides|sheets|forms|search)|youtube|search|findit|vidnook)$/i, '')
    const words = see === 'all' ? list(m.words).map(str).join('; ') : ''
    const query = see === 'site' ? '' : queries.get(str(m.time)) ?? ''
    const text = title + ' | ' + words + ' | ' + query
    const both = title + ' ' + words
    let kind: Kind = 'page'
    const loud = (title.match(/\b[A-Z]{4,}\b/g) ?? []).length >= 2 || /!!/.test(title)
    if (!site && !title && !words || GAP.test(site) || GAP.test(title)) kind = 'gap'
    else if (EMPTY.test(site) || EMPTY.test(title)) kind = 'empty'
    else if (/ and | \+ /.test(site) && GAME.test(both)) kind = 'game'
    else if (CLASS.test(site)) kind = 'class'
    else if (/youtu|vidnook|iplayer|vimeo/.test(site) && !/results/.test(site) && !/^results/i.test(words)) kind = 'video'
    else if (/google\.[a-z.]+(\/search)?$|findit|bing\.|duckduckgo|\/results|youtu/.test(site) && !/docs\.|mail\.|meet\./.test(site)) kind = 'search'
    else if (/mail\.|\/chat|meet\.|bramble|gemini|chatgpt|copilot|messages/.test(site)) kind = 'talk'
    else if (MADE_SITE.test(site)) kind = 'made'
    else if (MADE_WORDS.test(both)) kind = 'made'
    else if (EXERCISE.test(both) && !SHOPPY.test(title) && !/\b(position|lap) \d/i.test(words.replace(/\d+ x \d+ ?=.*/, ''))) kind = 'exercise'
    else if (GAME.test(both)) kind = 'game'
    return { time: str(m.time), site, title, words, typing: !!m.typing, query, kind, text, fun: kind === 'game' || FUN.test(title + ' ' + query) || kind === 'video' && loud, vocab: vocabOf(text) }
  })
  // One game screen on a site makes its quiet screens game screens too, if nothing on the site is an exercise.
  for (const m of rows) if (m.kind === 'page') {
    const same = rows.filter(x => x.site === m.site)
    const games = same.filter(x => x.kind === 'game').length
    if (SHOPPY.test(m.title)) { m.kind = 'game'; m.fun = true }
    else if (games && games >= same.length / 3) { m.kind = 'game'; m.fun = true }
    else if (same.some(x => x.kind === 'exercise' && (x.title === m.title || Math.abs(rows.indexOf(x) - rows.indexOf(m)) <= 2))) m.kind = 'exercise'
  } else if (m.kind === 'game' && !SHOPPY.test(m.title) && rows.some(x => x.kind === 'exercise' && x.site === m.site && x.title === m.title)) { m.kind = 'exercise'; m.fun = false }
  // A video found by asking for help is help, however loud its title.
  rows.forEach((m, i) => { if (m.kind === 'video' && rows.slice(Math.max(0, i - 4), i).some(x => x.kind === 'search' && /\bhelp\b|how do (you|i) do\b/i.test(x.query + x.title)) && !/funny|fails/i.test(m.title)) m.fun = false })
  return rows
}

// ---------- clues about who asked for a piece of work ----------

type Clue = [RegExp, number, string]
const ALWAYS = 9
// 2 = strong, 1 = weak. School needs 3 in all, so never one weak clue alone.
const SCHOOL: Clue[] = [
  [/\b([Mm]r|[Mm]rs|[Mm]iss|[Mm]s)\.? [A-Z][a-z]+/, 2, 'a teacher is named'],
  [/\b(miss|sir|mrs?|teacher)( \w+)? (said|says|told|wants)|\b(from )?your teacher\b|\bset by\b/i, 2, 'a teacher asked'],
  [/\bhand(ed)? (it )?in\b|\bturn(ed)? in\b|\bdue (mon|tue|wed|thu|fri|sat|sun|tom|date)|\bits due\b/i, 2, 'it has a hand-in'],
  [/\b(year|y) ?[1-6]\b|\b[1-6][A-Z]\b(?! )|\b[A-Z][a-z]+ class\b|\bclass:? [A-Z1-6]/, 2, 'a class is named'],
  [/in your own words|full sentences?|show your working|at least \d+ (true )?facts|underline|success criteria|learning objective|word bank|challenge:/i, 2, 'it has set instructions'],
  [/have i got|tick when done|remember to|ok facts|checklist|feelings \/ senses|past tense/i, 2, 'it has a tick list'],
  [/planner|planning sheet/i, 2, 'it is a printed planning sheet'],
  [/where (we|i) found it|must (have|include)|one from each/i, 2, 'it has rules for the task'],
  [/i predict|fair test|what i changed|kept the same|my results|conclusion|go 1, go 2|how (did|will) (you|i) test/i, 3, 'it is a science write-up'],
  [/reading (questions|record)|comprehension|pages read|spelling (sentences|revision|list|test)|persuasive|fact ?file|book review|write instructions|evaluation|interview|talk planner|problem page|diary|recount/i, 1, 'it is a kind of work schools set'],
  [/\b(fractions|angles|subtraction|times tables|column|spellings?|homework|homwork|worksheet|sheet \d+)\b/i, 1, 'it names a school subject'],
  [/\b(wk|week|list|sheet) \d+\b/i, 2, 'it is one of a numbered series'],
  [/(^|[ .:|])[1-6][.)]? ?(what|why|how|when|where|who|which|find|name|draw|explain|if you)\b[^|]*\?/i, 1, 'it has numbered questions'],
  [/\bmy partner\b|\bgroup \d|\bjobs\b[.:]|\bby [A-Z]\w+(, [A-Z]\w+)* and [A-Z]\w+/, 1, 'the work is shared out'],
  [/\bname: |my (model|topic|person) (will|is)\b/i, 1, 'it has gaps to fill'],
]
const OTHER: Clue[] = [
  [/\b(cubs?|brownies|beavers|scouts?|guides|akela|scout hut|code club|coding club|club|sunday school|church|mosque|choir)\b/i, 3, 'it is for a club or group'],
  [/\b(quiz night|cake sale|bake sale|raffle|party plan|party|fundrais|charity|rescue)\b/i, 3, 'it is for an event or a cause'],
  [/\b(happy (birthday|\d+(th|st|nd|rd)))|\b\d0 balloons|love from\b/i, 3, 'it is a present or a card'],
  [/\b(nan|nana|nanna|gran|granny|grandma|grandad|grandpa|uncle|aunt|auntie|mum|dad|cousin|picnic|pocket money)\b/i, 2, 'it is for family'],
  [/\bdear (?!diary|sir|councillor|worried|editor|head)[A-Z][a-z]+\b/, 2, 'it is a letter to someone they know'],
  [/\b(piano|violin|guitar|ballet|swimming) (lesson|notes|exam)|grade \d\b|my exam/i, 3, 'it is for a private lesson'],
]
const OWN: Clue[] = [
  [/\b(members only|members:|rule \d|by me and|your go|no \w+ allowed|keep out|my bedroom|gift shop|tickets? \d+p|top (5|five|10|ten)|part 2|the return of|bonus)\b/i, 3, 'the child made the task up'],
  [/\b(boss|epic|cool|winning|ultimate|lol|wallpaper|edit|sledge|versus| v )\b|!!!|password/i, 1, 'the tone is their own'],
]
const SAID_SCHOOL = /\b(home ?work|for school|at school|for (maths|english|science|music|topic|computing|geography|history)|my (spellings?|maths|reading|fractions|times tables|questions|sheet|romans)|(miss|sir|mr|mrs) |teacher|(you|we|i)('ve| have)? (got|have) to|had to|we're doing|when we go back|test|quiz tomorrow)\b/i
const SAID_OWN = /\b(favou?rite|i like|i liked|for fun|just (looking|watching|playing)|i want to|not homework|my own|playing|show me and|nothing)\b/i

const score = (text: string, clues: Clue[]) => {
  let n = 0; const why: string[] = []
  for (const [re, weight, words] of clues) if (re.test(text)) { n += weight; why.push(words) }
  return { n, why }
}

// ---------- the judge ----------

const HANDED = /\bhanded in\b|unsubmit|response (has been )?recorded|work has been added|turn in\?|private comment sent|\bsent\b!?$|attached\b|link added|upload|add a photo|hand in\b/i
// Words that show a class page is asking for something.
const SET = /\b(due|please|homework|home learning|assigned|to do|task|your work|instructions|tonight|(mon|tues|wednes|thurs|fri)day|sheet|add work|bring|watch|practi[sc]e|complete|finish|choose|make|write|read|learn|find|hand in|turn in)\b/i
const OVER = /thank you|lovely|\bmarked\b|all books are in|returned|well done|super facts/i
const FINISHED = /\b(complete|you finished|finished!|response has been recorded|races today: \d|well done$|(\d+) of \2)(?!\w)/i

export function judge(raw: any, options: Options = {}): Stretch[] {
  const id = str(raw?.id)
  const rows = readMinutes(raw ?? {}, options.see ?? 'all')
  if (!rows.length) return []
  const answered = raw.child_said_if_asked ?? raw.child_said
  const said = options.said === false ? '' : list(answered).map(x => typeof x === 'string' ? x : str(x?.said ?? x?.answer)).join(' ')
  const saidOther = score(said, OTHER), saidSchool = SAID_SCHOOL.test(said) && !/not homework/i.test(said), saidOwn = SAID_OWN.test(said)
  const gapFrom = (i: number, j: number) => clock(rows[j].time) - clock(rows[i].time)

  // 1. What has been asked for? The parents' list, and posts seen on a class page.
  const tasks: Task[] = []
  for (const a of list(raw.known_assignments)) {
    const text = typeof a === 'string' ? a : [a?.title, a?.words, a?.text].map(str).join(' ')
    const status = str(a?.status)
    const over = /returned|marked|handed in|done/i.test(status) && !/\bnot\b/i.test(status)
    // A test set for today is over once school has finished.
    const today = str(raw.day).split(/[ ,]/)[0]
    const sat = !!today && /\b(test|check|quiz)\b/i.test(text) && new RegExp('\\b' + today, 'i').test(text) && clock(rows[0].time) >= 15 * 60
    if (text.trim()) tasks.push({ text, vocab: vocabOf(text), until: over || sat ? -1 : Infinity, from: 'list' })
  }
  const closes: number[] = []
  rows.forEach((m, i) => {
    if (m.kind !== 'class') return
    const over = OVER.test(m.words) || HANDED.test(m.words)
    if (over) closes.push(i)
    if (!OVER.test(m.words)) tasks.push({ text: m.title + ' ' + m.words, vocab: m.vocab, until: HANDED.test(m.words) && i > 2 ? i : HANDED.test(m.words) ? -1 : Infinity, from: 'class page' })
  })
  for (const t of tasks) for (const c of closes) if (letters(shared(t.vocab, rows[c].vocab)).length) t.until = Math.min(t.until, c)
  const taskFor = (v: Set<string>, i: number, need = 1) => tasks.find(t => i <= t.until && letters(shared(t.vocab, v)).length >= Math.min(need, Math.max(1, letters([...t.vocab]).length)))
  const overFor = (v: Set<string>, i: number) => tasks.find(t => i > t.until && letters(shared(t.vocab, v)).length > 0)

  // 2. Gather each made thing (a document, slides, a model, a program) and ask who it was for.
  const made: Made[] = []
  const madeAt = new Map<number, Made>()
  rows.forEach((m, i) => {
    if (m.kind !== 'made') return
    const key = m.site.split('/')[0] + '/' + m.title.toLowerCase()
    let thing = made.find(x => x.titles.includes(key))
    if (!thing) { thing = { titles: [key], at: [], vocab: new Set(), titleVocab: vocabOf(m.title), text: '', answer: 'cannot tell', reason: '', done: Infinity }; made.push(thing) }
    thing.at.push(i); m.vocab.forEach(w => thing!.vocab.add(w)); thing.text += ' | ' + m.title + ' | ' + m.words
    madeAt.set(i, thing)
  })
  const merge = (a: Made, b: Made) => {
    a.titles.push(...b.titles); a.at.push(...b.at); a.at.sort((x, y) => x - y); a.text += b.text
    b.vocab.forEach(w => a.vocab.add(w)); b.titleVocab.forEach(w => a.titleVocab.add(w))
    b.at.forEach(i => madeAt.set(i, a)); made.splice(made.indexOf(b), 1)
  }
  for (let again = true; again;) {
    again = false
    for (const a of made) for (const b of made) if (a !== b && !again) {
      const unnamed = /untitled|\/$/.test(a.titles[a.titles.length - 1]) && b.at[0] > a.at[a.at.length - 1] && b.at[0] - a.at[a.at.length - 1] <= 3
      if (unnamed || letters(shared(a.titleVocab, b.titleVocab)).length || letters(shared(a.vocab, b.vocab)).length >= 3) { merge(a, b); again = true }
    }
  }
  const handIn = closes.filter(i => HANDED.test(rows[i].words) && !OVER.test(rows[i].words))
  for (const d of made) {
    const start = d.at[0]
    const school = score(d.text, SCHOOL), other = score(d.text, OTHER), own = score(d.text, OWN)
    const task = tasks.find(t => t.until >= start && letters(shared(t.vocab, d.vocab)).length >= (t.from === 'list' ? 1 : 2))
      ?? tasks.find(t => t.until >= start && letters(shared(t.vocab, d.titleVocab)).length >= 1)
    const near = handIn.find(i => i > start && (shared(rows[i].vocab, d.vocab).length > 0 || d.at.some(k => k < i && i - k <= 2)))
    if (task) { school.n += 3; school.why.unshift(task.from === 'list' ? 'it matches homework on the list' : 'it matches a post on the class page') }
    const sent = d.at.find(k => /response (has been )?recorded|turn in\?/i.test(rows[k].words))
    if (near === undefined && sent !== undefined) { school.n += 3; school.why.unshift('it was sent in'); d.done = sent }
    // Opened straight from, or straight before, a class page that still has something open.
    if (!task && rows.some((m, i) => m.kind === 'class' && !closes.includes(i) && d.at.some(k => Math.abs(k - i) === 1))) { school.n += 1; school.why.push('it was opened beside the class page') }
    if (near !== undefined) { school.n += ALWAYS; school.why.unshift('it was handed in'); d.done = near }
    if (saidSchool) { school.n += 1; school.why.push('the child says it is for school') }
    if (saidOther.n) { other.n += 2; other.why.push('the child says so') }
    if (saidOwn) own.n += 1
    const closed = !task && near === undefined && overFor(d.vocab, start)
    const pick = (answer: Answer, why: string[]) => { d.answer = answer; d.reason = why.slice(0, 2).join(', and ') }
    if (closed && school.n < 5) pick('own interest', ['the set work on this was already finished'])
    else if (school.n >= 3 && (near !== undefined || school.n >= Math.max(other.n, own.n))) pick('school', school.why)
    else if (other.n >= 2 && other.n >= own.n) pick('worthwhile other', other.why)
    else if (own.n >= 2) pick('own interest', own.why.length ? own.why : ['the child says it is their own idea'])
    else pick('cannot tell', [school.n ? 'it looks a little like school work, but nothing shows who asked for it' : 'nothing shows who asked for it'])
  }

  // 3. Judge each minute by what it fed.
  const known = (m: Minute) => tasks.some(t => t.from === 'list' && letters(shared(t.vocab, m.vocab)).length > 0)
  const verdicts: Verdict[] = rows.map((m, i): Verdict => {
    if (m.kind === 'gap') return { answer: 'cannot tell', reason: 'there was no picture' }
    if (m.kind === 'empty') return { answer: 'cannot tell', reason: 'an empty tab' }
    if (m.kind === 'class' && OVER.test(m.words) && i < 2) return { answer: 'cannot tell', reason: 'a look at the class page, with nothing left to do' }
    if (m.kind === 'class') {
      const beside = [i - 1, i + 1].some(k => madeAt.get(k)?.answer === 'school')
      return SET.test(m.title + ' ' + m.words) || HANDED.test(m.words) || known(m) || beside
        ? { answer: 'school', reason: 'a class page, with set work on it' }
        : { answer: 'cannot tell', reason: 'a class page, but no set work was seen on it' }
    }
    const own = madeAt.get(i)
    if (own) return i > own.done && own.answer === 'school' && i - own.done > 1 ? { answer: 'own interest', reason: 'more work on something already handed in' } : { answer: own.answer, reason: own.reason }

    // The run of the same page this minute belongs to.
    let a = i, b = i
    const same = (x: Minute) => x.site === m.site && (x.title === m.title || m.kind === 'game' && x.kind === 'game')
    while (a > 0 && same(rows[a - 1])) a--
    while (b < rows.length - 1 && same(rows[b + 1])) b++
    const v = new Set<string>(); let text = ''
    for (let k = a; k <= b; k++) { rows[k].vocab.forEach(w => v.add(w)); text += ' ' + rows[k].text }
    const fun = m.fun
    // Nothing on the screen has changed for a long time: nobody can say if anyone is there.
    let from = i, to = i
    const still = (x: Minute) => x.title === m.title && x.words === m.words && !x.typing
    if (m.words && m.kind !== 'video' && still(m)) {
      while (from > 0 && still(rows[from - 1])) from--
      while (to < rows.length - 1 && still(rows[to + 1])) to++
      if (to - from >= (/paused/i.test(m.words) ? 2 : 7)) return { answer: 'cannot tell', reason: 'the screen did not change for ' + (to - from + 1) + ' minutes' }
    }

    // Did something from it go into a made thing soon after, or was it opened from one?
    for (const d of made) {
      const next = d.at.find(k => k > b && rows[k].typing && gapFrom(b, k) <= 6)
      if (next === undefined || next > d.done) continue
      // Something light must leave a mark: words in the next few typed lines that were not in the work before.
      const before = new Set([...d.titleVocab, ...d.at.filter(k => k < a).flatMap(k => [...rows[k].vocab])])
      const fresh = new Set(d.at.filter(k => k >= next && gapFrom(next, k) <= 4 && rows[k].typing).flatMap(k => [...rows[k].vocab]).filter(w => !before.has(w)))
      if (fun ? shared(v, fresh).length >= 2 : shared(v, d.vocab).length >= 1) return { answer: d.answer, reason: 'it fed the work around it: ' + d.reason }
    }
    // Opened straight from an open post on a class page.
    let door = a
    // The next video plays by itself, so only the first one counts as opened from the class page.
    while (door > 0 && rows[door - 1].site === m.site && (m.kind !== 'video' || rows[door - 1].title === m.title)) door--
    const opener = rows[door - 1]
    if (!fun && opener?.kind === 'class' && !closes.includes(door - 1) && m.kind !== 'exercise') return { answer: 'school', reason: 'opened straight from the class page' }
    // It ended in a hand-in that no document explains: work on paper, or watching something.
    const paper = made.some(d => d.done < Infinity) ? undefined : handIn.find(k => k > i)
    if (!fun && paper !== undefined && m.kind !== 'talk' && m.kind !== 'exercise') return { answer: 'school', reason: 'it led to something handed in' }
    const task = taskFor(v, i, 2) ?? (m.kind !== 'game' ? taskFor(vocabOf(m.title), i) : undefined)

    if (m.kind === 'exercise' || m.kind === 'game') {
      const site = rows.filter(x => x.site === m.site).map(x => x.text).join(' ')
      const appTask = task ?? tasks.find(t => i <= t.until && [...vocabOf(m.site.replace(/\..*/, '') + ' ' + m.title.split(/[-:]/)[0])].some(w => t.vocab.has(w)))
      const clues = score(site, SCHOOL)
      const finished = rows.findIndex(x => x.site === m.site && FINISHED.test(x.title + ' ' + x.words))
      const after = finished >= 0 && i > finished
      const soon = rows.slice(Math.max(0, i - 1), i + 4).some(x => x.site === m.site && x.kind === 'exercise')
      if (appTask && !after && (m.kind === 'exercise' || soon && !SHOPPY.test(m.title))) return { answer: 'school', reason: 'it is the practice that was set' }
      if (appTask && after) {
        const tables = new Set((appTask.text.match(/\b\d{1,2}(?=s\b)/g) ?? []))
        const sums = [...text.matchAll(/\b(\d+) x (\d+)/g)]
        if (tables.size && sums.filter(s => tables.has(s[1])).length * 2 > sums.length) return { answer: 'school', reason: 'still practising what will be tested' }
        if (!/\d/.test(appTask.text.replace(/year \d/i, ''))) return { answer: 'cannot tell', reason: 'the post names the site but not how much to do' }
        if (m.kind === 'exercise' && rows.slice(0, finished).some(x => x.kind === 'exercise' && x.site === m.site && x.title === m.title)) return { answer: 'school', reason: 'back to the practice that was set' }
        if (m.kind === 'game' || /shop|race|arcade/i.test(m.title)) return { answer: 'play', reason: 'the set part was finished, and this is the game around it' }
        return { answer: 'cannot tell', reason: 'the set part was finished, and nothing says if more was wanted' }
      }
      if (m.kind === 'exercise') {
        if (clues.n >= 2) return { answer: 'school', reason: clues.why[0] }
        if (saidSchool && !saidOwn && clues.n >= 1) return { answer: 'school', reason: clues.why[0] + ', and the child says it is for school' }
        if (score(site, OWN).n >= 2 || /\bi want to\b/i.test(said)) return { answer: 'own interest', reason: 'practice the child chose' }
        if (saidOther.n) return { answer: 'worthwhile other', reason: saidOther.why[0] }
        return { answer: 'cannot tell', reason: 'real practice, but nothing shows who asked for it' }
      }
      return { answer: 'play', reason: 'a game, and nothing from it was used' }
    }
    if (task && !fun) return { answer: 'school', reason: task.from === 'list' ? 'it matches homework on the list' : 'it matches a post on the class page' }
    if (fun) return { answer: 'play', reason: 'chosen for fun, and nothing from it was used' }
    // Beside a made thing with nothing going in.
    const beside = made.find(d => letters(shared(v, d.vocab)).length > 0)
    if (beside && m.kind !== 'talk' && i < beside.at[beside.at.length - 1] && i < beside.done) return { answer: beside.answer, reason: 'on the same subject as the work beside it' }
    if (beside && beside.answer !== 'school') return { answer: beside.answer, reason: 'on the same subject as the work beside it' }
    if (beside && m.kind === 'talk' && rows.slice(a, b + 1).filter(x => x.typing).length >= 4) return { answer: 'own interest', reason: 'a long chat, and nothing from it went into the work' }
    if (overFor(v, i)) return { answer: 'own interest', reason: 'on the same subject after the set work was finished' }
    if (beside) return { answer: 'cannot tell', reason: 'on the same subject, but nothing from it was used' }
    if (saidOther.n) return { answer: 'worthwhile other', reason: saidOther.why[0] }
    if (saidSchool) return { answer: 'cannot tell', reason: 'the child says it is for school, and nothing else shows it' }
    if (saidOwn) return { answer: 'own interest', reason: 'the child says they like it' }
    if (tasks.some(t => i <= t.until && !made.some(d => d.answer === 'school'))) return { answer: 'cannot tell', reason: 'there is school work to do, and nothing shows whether this is part of it' }
    if (made.some(d => d.answer !== 'cannot tell') || tasks.length) return { answer: 'cannot tell', reason: 'nothing ties it to the work in this session' }
    return { answer: 'cannot tell', reason: 'nothing shows why this was opened' }
  })

  // A quiet minute or two in the middle of something belongs to it. Games and missing pictures stay as they are.
  for (let i = 1; i < rows.length - 1; i++) {
    let e = i
    while (e < rows.length - 1 && verdicts[e].answer === verdicts[i].answer) e++
    const before = verdicts[i - 1], after = verdicts[e]
    if (e - i <= 2 && before.answer === after.answer && before.answer !== verdicts[i].answer && before.answer !== 'cannot tell' && before.answer !== 'play' && gapFrom(i - 1, e) <= 3
      && rows.slice(i, e).every(m => ['search', 'page', 'video', 'talk'].includes(m.kind) && !(m.fun && m.kind !== 'search'))) for (let k = i; k < e; k++) verdicts[k] = { answer: before.answer, reason: before.reason }
  }

  // 4. Join up.
  // The reason shown is the one behind most of its minutes, not just the first.
  const joined: Stretch[] = []
  let reasons: string[] = []
  rows.forEach((m, i) => {
    const last = joined[joined.length - 1]
    if (last && last.answer === verdicts[i].answer && gapFrom(i - 1, i) <= 1) last.to = m.time
    else { joined.push({ id, from: m.time, to: m.time, ...verdicts[i] }); reasons = [] }
    reasons.push(verdicts[i].reason)
    const count = (r: string) => reasons.filter(x => x === r).length
    joined[joined.length - 1].reason = reasons.reduce((best, r) => count(r) > count(best) ? r : best)
  })
  return joined
}

const input = process.argv[2]
if (input && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = (n: string) => { const i = process.argv.indexOf(n); return i < 0 ? undefined : process.argv[i + 1] }
  const see = (flag('--see') ?? 'all') as Options['see']
  const file = JSON.parse(readFileSync(input, 'utf8'))
  const sessions: any[] = Array.isArray(file) ? file : file.sessions ?? []
  const answers = sessions.flatMap(s => {
    try { return judge(s, { see, said: !process.argv.includes('--no-said') }) }
    catch (e) { console.error('could not read ' + s?.id + ': ' + e); const m = list(s?.minutes); return m.length ? [{ id: str(s.id), from: str(m[0].time), to: str(m[m.length - 1].time), answer: 'cannot tell', reason: 'the record could not be read' }] : [] }
  })
  console.log(JSON.stringify({ judge: 'rules-1-' + see, set: input.replace(/^.*\//, '').replace('.json', ''), answers }, null, 1))
}
