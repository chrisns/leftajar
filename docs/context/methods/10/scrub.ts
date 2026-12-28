// Takes names out of a sitting before any of it could leave home. Node 24 or later, no packages.
// On pages the family writes (documents, class pages, mail, chat) it works backwards: any word that is not an ordinary
// English word is hidden, unless it is on the KEEP list, in the parent's note of set work, or on a public page in the same sitting.
// It lowers the risk. It does not make the text anonymous. See README.
import { readFileSync } from 'node:fs'

export type Kind = 'class page' | 'document' | 'messages' | 'page'

let words: { plain: Set<string>; proper: Set<string> } | null = null
/** A word list, one word on each line. No list means no scrubbing, and no scrubbing means nothing is sent. */
export function dictionary(path = process.env.WORD_LIST ?? '/usr/share/dict/words') {
  if (words) return words
  const plain = new Set<string>(), proper = new Set<string>()
  for (const w of readFileSync(path, 'utf8').split('\n')) if (w) (w === w.toLowerCase() ? plain : proper).add(w.toLowerCase())
  if (plain.size < 50_000) throw new Error('The word list is too small to tell a name from a word')
  return words = { plain, proper }
}

// Titles are not names: the word list lacks "Mrs", and hiding it made a teacher's comment look like a friend's.
const KEEP = new Set(('mr mrs ms mx dr monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december christmas easter halloween '
  + 'english maths math french spanish german latin welsh irish scottish british roman romans greek greeks egyptian egyptians viking vikings victorian victorians tudor tudors saxon saxons anglo celts aztec maya mayan stone iron bronze '
  + 'africa asia europe america antarctica australia england scotland wales ireland britain uk london france spain italy germany greece egypt china india japan brazil mexico norway iceland denmark pompeii vesuvius etna everest amazon nile thames atlantic pacific arctic antarctic '
  + 'mercury venus earth mars jupiter saturn uranus neptune pluto sun moon nasa google docs slides sheets forms classroom youtube scratch bitesize bbc wikipedia canva kahoot quizlet lego minecraft roblox cloudgame '
  + 'ks1 ks2 pe ict spag tv pc ok okay wifi pdf url html emoji website webpage online offline app apps blog vlog email video videos quiz quizzes untitled todo').split(' '))
/** Ordinary words that are also common first names. With a capital, inside a sentence, they are hidden. */
const BOTH = new Set('rose grace will mark bill lily daisy poppy ivy holly jack amber ruby jade max art frank olive robin summer autumn iris hazel violet pearl faith hope joy dawn heather rowan ash jasmine basil archer hunter mason carter tom ted bob sue pat rob nick josh harry beth penny ginger sage willow bay finch miles dale glen grant drew gene victor clay wren sky star river honey angel melody dean blue pip kit dot'.split(' '))
const TITLE = '(?:Mr|Mrs|Miss|Ms|Mx|Dr|Sir|Coach|Akela|Auntie|Aunty|Aunt|Uncle|Grandpa|Grandad|Granddad|Grandma|Granny|Nanny|Nana|Cousin)'
const NAME = "[A-Z][\\p{L}'’-]+(?: [A-Z](?:[\\p{L}'’-]+|\\b)\\.?)?"

const ordinary = (raw: string) => {
  const d = dictionary().plain, w = raw.toLowerCase().replace(/['’](s|re|ve|ll|d|m|t)?$/, '').replace(/['’]/g, '')
  if (w.length < 2 || KEEP.has(w) || d.has(w)) return true
  for (const [end, put] of [['s', ''], ['es', ''], ['ies', 'y'], ['ed', ''], ['ed', 'e'], ['d', ''], ['ing', ''], ['ing', 'e'], ['er', ''], ['est', ''], ['ly', ''], ['ves', 'f']] as const) if (w.endsWith(end) && w.length - end.length > 2 && d.has(w.slice(0, -end.length) + put)) return true
  const bare = w.replace(/(ed|ing)$/, '')
  return bare !== w && bare.length > 3 && bare.at(-1) === bare.at(-2) && d.has(bare.slice(0, -1)) // stopped, running
}

export type Scrubber = { clean: (text: string, kind: Kind) => string; hidden: () => number; site: (host: string) => string }

/** Reads the whole sitting first, so a name found once is hidden everywhere in it, public pages included.
 *  family: names the parents typed: children, brothers and sisters, friends, teachers, the school, the street. */
export function scrubber(texts: { text: string; kind: Kind }[], notes: string[], family: string[] = []): Scrubber {
  const tags = new Map<string, string>(), counts: Record<string, number> = {}
  let hits = 0
  const tag = (word: string, sort: string) => {
    const k = word.toLowerCase().replace(/['’]s$/, '')
    if (!tags.has(k)) { counts[sort] = (counts[sort] ?? 0) + 1; tags.set(k, '[' + sort + ' ' + counts[sort] + ']') }
  }
  const add = (phrase: string, sort: string) => { for (const w of phrase.split(/[^\p{L}'’-]+/u)) { const k = w.toLowerCase().replace(/['’]s$/, ''); if (k.length > 1 && !KEEP.has(k) && !/^(the|and|for|class|school|year|my|your|our|page|name)$/.test(k)) tag(w, sort) } }
  for (const f of family) add(f, 'NAME')

  const all = [...texts, ...notes.map(text => ({ text, kind: 'class page' as Kind }))]
  for (const { text, kind } of all) {
    for (const m of text.matchAll(new RegExp('\\b' + TITLE + '\\.? (' + NAME + ')', 'gu'))) add(m[1]!, 'NAME')
    // A school's name counts wherever it is seen. "Vale Academy" on its own website still says where a child goes, or will go.
    for (const m of text.matchAll(/\b((?:[A-Z][\p{L}'’]+ ){1,3})(?:Primary|Infants?|Juniors?|Academy|High|Grammar|School|C ?of ?E)\b/gu)) if (!/^(The|My|Our|Your|Old|New|High|Primary|Junior|Back|After|Khan|Sunday|Home|Big) /.test(m[1]!)) add(m[1]!, 'SCHOOL')
    if (kind === 'page') continue
    for (const m of text.matchAll(new RegExp('(?:\\b[Nn]ames?:|\\bBy|\\bby|\\b[Ff]rom|\\b[Dd]ear|\\bHi|\\bHello|\\b[Pp]artner:?|\\b[Ss]hared (?:with|by)|\\b[Ww]ith) (' + NAME + '(?:(?:, | and | & | \\+ )' + NAME + ')*)', 'gu'))) {
      // In a list, one certain name makes names of the rest: "by Ola and Teg", where "teg" is also a word for a sheep.
      const list = m[1]!.split(/[ ,&+]+/).filter(w => w !== 'and')
      if (/[Nn]ames?:/.test(m[0]) || list.some(w => !ordinary(w) || BOTH.has(w.toLowerCase()))) for (const w of list) add(w, 'NAME')
    }
    for (const m of text.matchAll(/(?:^|[.;|/] ?)([A-Z][\p{L}'’-]+)(?: [A-Z]\.?)?: /gu)) if (!ordinary(m[1]!)) add(m[1]!, 'NAME') // "Ella: are you on?"
    for (const m of text.matchAll(/\b[Cc]omments?(?: from|,|:|\.)? ([A-Z][\p{L}'’-]+)(?=:|,|\.)/gu)) add(m[1]!, 'NAME')
    for (const m of text.matchAll(/\b([A-Z]\p{L}+(?: [A-Z]\p{L}+)?) (?:Lane|Road|Street|Avenue|Close|Crescent|Terrace|Way|Gardens)\b/gu)) add(m[1]!, 'PLACE')
    for (const m of text.matchAll(/\bClass:? (?:\d+ )?([A-Z][\p{L}]+)/gu)) add(m[1]!, 'CLASS')
    for (const m of text.matchAll(/\b([A-Z][\p{L}]+) [Cc]lass\b/gu)) if (!/^(The|My|Our|Your|Each|Whole|This|Next|First|Google)$/.test(m[1]!)) add(m[1]!, 'CLASS')
  }
  // Words anyone could read on a public page, or that the parent wrote as set work, may stay: Thutmose, Fibonacci, Boudicca.
  const open = new Set<string>()
  for (const n of notes) for (const w of n.match(/(?<!\p{L})\p{Ll}[\p{L}'’-]+/gu) ?? []) if (!dictionary().proper.has(w)) open.add(w)
  for (const { text, kind } of texts) if (kind === 'page') for (const w of text.match(/\p{L}[\p{L}'’-]+/gu) ?? []) open.add(w.toLowerCase())

  const strange = (w: string, starts: boolean) => {
    const k = w.toLowerCase().replace(/['’]s$/, '')
    if (tags.has(k)) return true
    if (KEEP.has(k) || open.has(k)) return false
    if (/^\p{Lu}/u.test(w)) return BOTH.has(k) ? !starts || !/^(will|mark|art|may|hope|star|sky|river|sun|summer|autumn|blue|dot|kit|clay|bay|ash|max|sage|mason|pip|frank)$/.test(k) : !ordinary(w)
    return !ordinary(w) && dictionary().proper.has(k) // "ella" typed without its capital
  }

  const clean = (text: string, kind: Kind) => {
    let t = text.replace(/[\p{C}\s]+/gu, ' ')
      .replace(/\S+@\S+/g, '[EMAIL]').replace(/\b(?:https?:\/\/|www\.)\S+/gi, '[LINK]').replace(/(^|\s)@\w+/g, '$1[USER]')
      .replace(/\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b/g, '[POSTCODE]').replace(/(?:\+44|\b0)[\d ]{9,12}\d\b/g, '[PHONE]')
      .replace(/\b(?=[\w-]*\d)(?=[\w-]*[A-Za-z]{3})[A-Za-z][\w-]{4,}\b/g, w => /^(year|lesson|level|set|page|week|task|round|unit|part|step|stage|book|ks)\d+$/i.test(w) ? w : '[USER]') // ivo_2036, join codes
    let last = 0, out = ''
    for (const m of t.matchAll(/\p{L}[\p{L}'’]*/gu)) {
      const w = m[0], before = t.slice(0, m.index)
      if (/\[[A-Z ]*$/.test(before)) continue // inside a tag of ours
      const known = tags.has(w.toLowerCase().replace(/['’]s$/, ''))
      const hide = kind === 'page' ? known && /^\p{Lu}/u.test(w) : strange(w, /(^|[.!?:;"|/-] ?)$/.test(before))
      if (!hide) continue
      if (!known) tag(w, 'NAME')
      hits++
      out += t.slice(last, m.index) + tags.get(w.toLowerCase().replace(/['’]s$/, ''))! + (/['’]s$/.test(w) ? "'s" : '')
      last = m.index + w.length
    }
    t = out + t.slice(last)
    // What people say to each other in the margin of a document is a message. A teacher's comment ("Mrs [NAME 1]:") stays.
    if (kind === 'document') t = t.replace(new RegExp('\\b[Cc]omments?\\b(?! ' + TITLE + ')(?:,| from|:|\\.)? \\[NAME.*$', 'u'), '(a comment)').replace(new RegExp('(?<!\\b' + TITLE + '\\.? )(?<!:\\s)\\[NAME \\d+\\]: .*$', 'u'), '(a message)')
    // An initial left beside a name: "[NAME 1] P" is still half a surname.
    return t.replace(/(\[(?:NAME|CLASS) \d+\]) (?:[A-Z]\b\.?|\[NAME \d+\])/g, '$1').replace(/ +/g, ' ').trim()
  }
  // thornwickvale.sch.uk gives the school away as surely as its name does.
  const site = (host: string) => [...tags].some(([w, t]) => w.length > 4 && t.startsWith('[SCHOOL') && host.toLowerCase().includes(w)) ? 'a school site' : host
  return { clean, hidden: () => hits, site }
}
