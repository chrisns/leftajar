// Matching to known assignments. Plain TypeScript for Node 24+, no packages.
// node match.ts sessions.json [--live]   prints one JSON list of answers.
// It can say "school" or "cannot tell". It has no way to say "not school":
// homework nobody wrote down looks exactly like this.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export type Minute = { time: string; site: string; title: string; words: string; picture: string; typing: boolean };
export type Assignment = string | { title: string; due?: string; status?: string };
export type Session = { id: string; day: string; start?: string; known_assignments?: Assignment[]; minutes: Minute[] };
export type Answer = { id: string; from: string; to: string; answer: 'school' | 'cannot tell'; reason: string };

type Card = { name: string; topic: Set<string>; weak: Set<string>; spelt: Map<string, string>; items: string[]; tables: number[]; finished: boolean };

// ---------- words ----------
const set = (s: string) => new Set(s.split(/\s+/).filter(Boolean).map(stem));
const COMMON = set('a an and are as at be but by can do for from go get had has have he her his how i if in is it its just like made make me more my no not of off on one or our out own so some than that the their them then there these they this to too two up us use was we what when which who why will with you your all any about after ago also am been before did does each every else into let lot much must new now old only other over please put see she show size still tell thing things those three through until very want week were while would yes minutes minute night times time today tomorrow tonight first last best good same choose watch write read learn find finish answer bring start stop play look add click press');
const ADMIN = set('due monday tuesday wednesday thursday friday saturday sunday january february march april june july august september october november december homework home learning class classwork classroom page year term school teacher miss mr mrs mister work hand handed turned assigned attach attached upload file set task test check quiz question sheet book link partner holiday project stream topic google docs doc slide document drive youtube search bbc bitesize www com co uk example edit view help list practice practise word sentence number fact picture ten five six seven eight nine four back day half level lesson part draw computing');
const WEAK = set('poster report diary letter story poem instruction experiment science math english music reading spelling computer animal history geography art people person tune film clip video table');

// Small and blunt on purpose: volcano, volcanos, volcanoes -> volcano. inspires, inspiring -> inspir.
export function stem(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 5 && /(oes|sses|shes|ches|xes)$/.test(w)) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 6 && w.endsWith('ing')) return w.slice(0, -3);
  if (w.length > 5 && w.endsWith('ed')) return w.slice(0, -2);
  if (w.length > 5 && w.endsWith('e')) return w.slice(0, -1);
  return w;
}
const plainWords = (s: string) => s.toLowerCase().replace(/['’]/g, '').match(/[a-z]{3,}/g) ?? [];
const tokens = (s: string) => plainWords(s).map(stem);
const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// ---------- places and signs ----------
const DOC = /docs\.google|canva\.com|office\.com|onedrive|slides\.google|drive\.google/i;
const CLASS_PAGE = /classroom\.google|classpage|classnest|seesaw|purplemash|teams\.microsoft/i;
const SEARCH = /google\.[a-z.]+(\/search|$)|bing\.com|duckduckgo/i;
const VIDEO = /youtube|iplayer|vimeo/i;
const CHAT = /\/chat|hangouts|messages\.google|discord|whatsapp/i;
const BREAK = /\b(shop|store|garage|arcade|wardrobe|dressing room|coin trick|skins?|minecraft|games?|gaming|funn(?:y|iest)|fails?|pranks?|compilation|memes?|leaderboard|daily spin|prize wheel|my (?:hedgehog|otter|den|badges|frog)|play free|high score|duel|subscriptions|vs everything)\b/i;
const FINISHED = /\b(handed in|turned in|returned|marked|all books are in|done late|your work has been added|private comment sent|unsubmit)\b/i;
const HANDING_IN = /\b(hand in|turn in|attach(?:ed)?|upload|link added|handed in|turned in)\b/i;
const NEGATED = /\bnot (?:yet )?(?:handed in|turned in|returned|marked)\b/i;
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const isFinished = (s: string) => FINISHED.test(s) && !NEGATED.test(s);

// ---------- assignment -> card ----------
// "Set 9", "List 12", "Sheet 4", "Lesson 6", and anything in quotation marks.
// These name the exact piece, so the site's name alone is no longer enough.
function exactItems(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\b(set|list|sheet|lesson|level|unit|chapter|hop)\s+(\d+)\b/gi)) out.push(flat(m[0]));
  for (const m of text.matchAll(/["“]([^"”]{6,})["”]/g)) out.push(flat(m[1]));
  return out;
}

export function toCard(a: Assignment, session: Pick<Session, 'day' | 'start'>): Card {
  const name = typeof a === 'string' ? a : a.title;
  const text = name.replace(/\([^)]*\)/g, ' ').replace(/\b[A-Z][a-z]+ Class:?/g, ' ');
  const topic = new Set<string>(), weak = new Set<string>(), spelt = new Map<string, string>();
  for (const full of plainWords(text)) {
    const w = stem(full);
    if (COMMON.has(w) || ADMIN.has(w)) continue;
    spelt.set(w, full);
    (WEAK.has(w) ? weak : topic).add(w);
  }
  let tables: number[] = [];
  if (/\btables?\b/i.test(text)) {
    const plain = text.replace(/\b\d+\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)\b/gi, ' ').replace(/\b(set|list|year)\s+\d+/gi, ' ');
    tables = [...plain.matchAll(/\b(\d{1,2})s?\b/g)].map((m) => Number(m[1])).filter((n) => n >= 2 && n <= 12);
    if (/all tables/i.test(text)) tables = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }
  // A test named for today is over once school is out.
  const today = DAYS.find((d) => session.day.toLowerCase().startsWith(d));
  const testToday = !!today && new RegExp('\\b(test|check|quiz)\\b[^.]*\\b' + today, 'i').test(name) && mins(session.start ?? '00:00') >= 15 * 60;
  const finished = testToday || (typeof a !== 'string' && !!a.status && isFinished(a.status));
  return { name: name.length > 70 ? name.slice(0, 67) + '...' : name, topic, weak, spelt, items: exactItems(name), tables, finished };
}

// ---------- does this minute show the set thing? ----------
type Hit = { strength: 'exact' | 'words' | 'none'; seen: string };
const NONE: Hit = { strength: 'none', seen: '' };

function hit(card: Card, m: Minute): Hit {
  const text = ' ' + flat(m.title + ' ' + m.words) + ' ';
  for (const i of card.items) if (text.includes(' ' + i + ' ')) return { strength: 'exact', seen: i };
  if (card.tables.length) {
    const picked = m.title.match(/\b(\d{1,2})s\b/);           // "Tables - 12s" is not the 7s and 8s
    if (picked && !card.tables.includes(Number(picked[1]))) return NONE;
    const sum = (m.title + ' ' + m.words).match(/\b(\d{1,2})\s*[x×]\s*(\d{1,2})\b/i);
    if (sum && (card.tables.includes(Number(sum[1])) || card.tables.includes(Number(sum[2])))) return { strength: 'exact', seen: sum[0] };
  }
  const title = new Set(tokens(m.title)), words = new Set(tokens(m.words));
  const say = (w: string) => card.spelt.get(w) ?? w;
  const inTitle = [...card.topic].filter((w) => title.has(w));
  const both = [...card.topic].filter((w) => title.has(w) || words.has(w));
  const weak = [...card.weak].filter((w) => title.has(w));
  if (DOC.test(m.site)) {
    // A document is found by its name, or by two of the task's own words on the page.
    if (inTitle.length) return { strength: 'words', seen: say(inTitle[0]) };
    if (both.length >= 2) return { strength: 'words', seen: both.slice(0, 2).map(say).join(' and ') };
    if (weak.length && both.length) return { strength: 'words', seen: say(weak[0]) };
    if (card.topic.size === 0 && weak.length && card.items.length === 0) return { strength: 'words', seen: say(weak[0]) };
    return NONE;
  }
  // Anywhere else, two of the task's own words in the page's name: "B A G tune | Tootle Time Recorder".
  if (inTitle.length >= 2 && !SEARCH.test(m.site)) return { strength: 'exact', seen: inTitle.slice(0, 2).map(say).join(' and ') };
  return both.length ? { strength: 'words', seen: say(both[0]) } : NONE;
}

const pageKey = (m: Minute) => m.site.split('/')[0] + '|' + m.title.toLowerCase().replace(/\s-\s(google.*|youtube)$/i, '').trim();
const twoWindows = (m: Minute) => /\s(\+|and|\|)\s/.test(m.site);
const nothingSeen = (m: Minute) => !m.site || /^\(|lock screen|^desktop$|newtab/i.test(m.site);

function mentions(card: Card, m: Minute): boolean {
  const w = new Set(tokens(m.title + ' ' + m.words));
  return [...card.topic].some((x) => w.has(x)) || card.items.some((i) => flat(m.title + ' ' + m.words).includes(i));
}

// ---------- the judge ----------
export function judge(s: Session): Answer[] {
  // A missing title or missing words must never stop an answer.
  const ms = (s.minutes ?? []).map((m) => ({ ...m, site: String(m.site ?? ''), title: String(m.title ?? ''), words: Array.isArray(m.words) ? m.words.join('. ') : String(m.words ?? ''), typing: !!m.typing })), n = ms.length;
  const why: (string | null)[] = Array(n).fill(null), task: (Card | null)[] = Array(n).fill(null);
  const cards = (s.known_assignments ?? []).map((a) => toCard(a, s));

  // A task page on the child's own screen fills in a card nobody had to type.
  // Only pages that ask for something: a notice about wellies is not a task.
  const ASKS = /\b(due|by (?:monday|tuesday|wednesday|thursday|friday)|before (?:monday|tuesday|wednesday|thursday|friday)|on (?:monday|tuesday|thursday|friday)|\d+ (?:questions|facts|things)|watch|write|read|finish|choose|find|practise|play along|home learning: )/i;
  const NO_TASK = /no home learning|costumes|wellies|kit on|thank you for/i;
  const seenAt = new Map<Card, number>();
  ms.forEach((m, i) => {
    if (!CLASS_PAGE.test(m.site) || !ASKS.test(m.words) || NO_TASK.test(m.words) || isFinished(m.words)) return;
    if (cards.some((c) => mentions(c, m))) return;
    const c = toCard(m.words, s);
    if (c.topic.size + c.items.length === 0) return;
    cards.push(c); seenAt.set(c, i);
  });

  for (const card of cards) judgeCard(card, ms, why, task, seenAt.get(card) ?? 0);

  // Minutes -> stretches.
  const out: Answer[] = [];
  for (let i = 0; i < n; i++) {
    const answer = why[i] ? 'school' : 'cannot tell';
    const reason = why[i] ?? (cards.length ? 'Nothing here ties to what was set. That is not a mark against it.' : 'No task was written down or seen. That is ordinary.');
    const last = out[out.length - 1];
    const joined = last && i > 0 && mins(ms[i].time) - mins(ms[i - 1].time) <= 1;
    // A new task starts a new row, so a reason never covers another task's minutes.
    if (last && joined && last.answer === answer && task[i] === task[i - 1]) last.to = ms[i].time;
    else out.push({ id: s.id, from: ms[i].time, to: ms[i].time, answer, reason });
  }
  return out;
}

function judgeCard(card: Card, ms: Minute[], why: (string | null)[], task: (Card | null)[], from: number): void {
  const n = ms.length, open: boolean[] = [], anchor: boolean[] = Array(n).fill(false);
  const label = '"' + card.name + '"';
  const give = (i: number, text: string) => { if (why[i] === null) { why[i] = text; task[i] = card; } };

  // 1. When was it finished? Handing in explains what came before, never what came after.
  let done = card.finished;
  ms.forEach((m, i) => {
    open[i] = !done;
    if (done || i < from) return;
    const place = CLASS_PAGE.test(m.site);
    const about = mentions(card, m) || ms.slice(Math.max(0, i - 6), i).some((p) => mentions(card, p));
    if (place && isFinished(m.words) && about) done = true;
    // An exact piece that says "complete" is finished too.
    if (!place && card.items.length === 1 && hit(card, m).strength === 'exact' && /\b(complete|finished|well done)\b/i.test(m.title)) done = true;
  });

  // 2. A file handed in to this task is part of this task, whatever it is called.
  const filed = new Set<string>();
  ms.forEach((m, i) => {
    if (!open[i] || i < from || !CLASS_PAGE.test(m.site) || !HANDING_IN.test(m.words)) return;
    const after = flat(m.words);
    for (const p of ms.slice(0, i)) {
      const name = flat(p.title.replace(/\s-\s(google.*|canva)$/i, ''));
      if (DOC.test(p.site) && name.length > 4 && name !== 'untitled document' && after.includes(name)) filed.add(pageKey(p));
    }
  });

  // 3. Anchors: the set thing itself.
  let spoilt = new Set<string>();      // sites where the child has gone to the shop or the games
  let opened = '';                     // the page opened straight from the unfinished task
  let still = 0;
  for (let i = from; i < n; i++) {
    const m = ms[i], host = m.site.split('/')[0], prev = ms[i - 1];
    if (!open[i] || nothingSeen(m) || twoWindows(m)) { opened = ''; continue; }
    if (CLASS_PAGE.test(m.site)) {
      // Some tasks have only ordinary words: "Animal fact page".
      const plain = card.topic.size === 0 && tokens(m.words).some((w) => card.weak.has(w));
      if (mentions(card, m) || plain || (prev && HANDING_IN.test(m.words) && anchor[i - 1])) {
        anchor[i] = true; spoilt = new Set(); give(i, 'The task page for ' + label + ' is open.');
      }
      opened = ''; continue;
    }
    const h = hit(card, m), isDoc = DOC.test(m.site), isFiled = filed.has(pageKey(m));
    if (BREAK.test(m.title) && !isFiled && !isDoc && !card.items.some((x) => flat(m.title).includes(x))) { spoilt.add(host); opened = ''; continue; }
    if (CHAT.test(m.site)) { opened = ''; continue; }
    still = prev && prev.words === m.words && prev.title === m.title && !m.typing ? still + 1 : 0;
    if (still >= 4 && !VIDEO.test(m.site)) continue;      // five unchanged minutes: nobody can say
    if (isFiled) { anchor[i] = true; give(i, 'This file was handed in for ' + label + '.'); continue; }
    if (h.strength === 'exact') { anchor[i] = true; spoilt.delete(host); give(i, 'Shows "' + h.seen + '", which is also in ' + label + '.'); continue; }
    if (isDoc && h.strength === 'words') { anchor[i] = true; give(i, 'A document that mentions "' + h.seen + '", which is also in ' + label + '.'); continue; }
    const fromTask = prev && CLASS_PAGE.test(prev.site) && anchor[i - 1];
    if ((fromTask && h.strength === 'words' && !SEARCH.test(m.site)) || (opened && opened === pageKey(m))) {
      opened = pageKey(m); anchor[i] = true; give(i, 'Opened from the task page for ' + label + '.'); continue;
    }
    opened = '';
    // The named program, until they leave for its shop. After that it must show the exact piece again.
    if (!SEARCH.test(m.site) && !VIDEO.test(m.site) && card.items.length === 0 && !spoilt.has(host)) {
      const siteWords = flat(host).replace(/ /g, '');
      const program = [...card.topic].find((w) => w.length >= 6 && siteWords.includes(w));
      const front = /\b(home|my \w+)\b/i.test(m.title) || !/[-:,|]/.test(m.title);     // a front page is not work yet
      if (program && !front) { anchor[i] = true; give(i, 'The program named in ' + label + '.'); }
    }
  }

  // 4. Looking things up: only between two sights of the set thing, and only briefly.
  let a = -1;
  for (let i = from; i < n; i++) {
    if (!anchor[i]) continue;
    const gap = a < 0 ? 0 : mins(ms[i].time) - mins(ms[a].time) - 1;
    if (a >= 0 && gap > 0 && gap <= 6) {
      const between = ms.slice(a + 1, i);
      const clean = between.every((m) => !BREAK.test(m.title) && !nothingSeen(m) && !twoWindows(m) && !CHAT.test(m.site));
      const same = between.every((m) => pageKey(m) === pageKey(ms[a]) || pageKey(m) === pageKey(ms[i]));
      const related = same || between.some((m) => mentions(card, m));
      if (clean && (related || (gap <= 2 && between.every((m) => SEARCH.test(m.site)))))
        for (let k = a + 1; k < i; k++) give(k, 'Looked up between two visits to the work for ' + label + '.');
    }
    a = i;
  }
}

// What could have been said at the time: each minute judged with nothing after it.
export function judgeLive(s: Session): Answer[] {
  const out: Answer[] = [];
  s.minutes.forEach((m, i) => {
    const now = judge({ ...s, minutes: s.minutes.slice(0, i + 1) }).at(-1)!;
    const last = out[out.length - 1];
    if (last && last.answer === now.answer && mins(m.time) - mins(last.to) <= 1) last.to = m.time;
    else out.push({ ...now, from: m.time, to: m.time });
  });
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) { console.error('node match.ts sessions.json [--live]'); process.exit(2); }
  const read = JSON.parse(readFileSync(file, 'utf8'));
  const sessions: Session[] = Array.isArray(read) ? read : (Object.values(read).find(Array.isArray) as Session[] | undefined) ?? [];
  console.log(JSON.stringify(sessions.flatMap(process.argv.includes('--live') ? judgeLive : judge), null, 1));
}
