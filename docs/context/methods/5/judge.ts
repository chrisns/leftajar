// Follow the chain: what led to a page, and what was made from it afterwards.
// Plain TypeScript, no packages. Node 22.18 or later runs it as it is:
//   node judge.ts ../../sessions/1.json            whole session, looking back (the real method)
//   node judge.ts --shown ../../sessions/1.json    the lines a parent and the child would see
//   node judge.ts --live ../../sessions/1.json     what it would have said at each minute
// It suggests. It never takes time away, and "truly unclear" is a proper answer.

import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export type Label = "school" | "own interest" | "worthwhile other" | "play" | "truly unclear";
export type Minute = { time: string; site: string; title: string; words: string; picture: string; typing: boolean };
export type Session = {
  id: string;
  minutes: Minute[];
  known_assignments?: unknown[];
  searches?: unknown[];
  child_said_if_asked?: string | null;
  child_said?: string | null;
};
export type Stretch = { from: string; to: string; minutes: number; label: Label; sure: "clear" | "likely" | "cannot tell"; why: string };
export type Result = { id: string; stretches: Stretch[]; perMinute: { time: string; label: Label; why: string }[] };

// ---------- words ----------

const STOP = new Set(
  ("the and for with that this from have has was were are you your they them their what when where which who why how does did not but about into onto over under than then there here will would could should can its his her our out all any one two three four five six seven eight nine ten first last next more most very just like some make makes made making use used get got put see look tell know find show " +
    "google docs search youtube results result images image video videos untitled document presentation spreadsheet drawing slide slides sheet page pages home new tab untitled example classroom class classwork stream school homework work write read watch please before after today week monday tuesday wednesday thursday friday saturday sunday due sentence question questions answer answers number numbers minutes minute kids children child easy free full view views click add title edit paused playing play start save saved print share shared copy box list site web part done words word time year game games " +
    "learn test check list revise revision practise practice really also been being only same each every thing things good best back again while because down goes dont doesnt other stuff round today paper colour color")
    .split(" "),
);
const stem = (w: string) => w.replace(/(ies)$/, "y").replace(/(?<=\w{3})(es|s)$/, "").replace(/(?<=\w{4})(ing|ed)$/, "");
export function tokens(text: string): Set<string> {
  const out = new Set<string>();
  for (const raw of (text ?? "").toLowerCase().replace(/[’']/g, "").split(/[^a-z]+/)) {
    if (raw.length < 4 || STOP.has(raw)) continue;
    const s = stem(raw);
    if (s.length >= 3 && !STOP.has(s)) out.add(s);
  }
  return out;
}
// Children misspell, so allow one slip in a word of five letters or more.
function near(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0, j = 0, slips = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++slips > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return slips + (a.length - i) + (b.length - j) <= 1;
}
const shared = (a: Set<string>, b: Set<string>) => [...a].filter((x) => [...b].some((y) => near(x, y)));

// ---------- clues, kept few and general ----------

const DAY = "(?:mon|tues|wednes|thurs|fri|satur|sun)(?:day)?";
const RX = {
  blank: /^\W*no picture|no picture (?:this|was)|lid was closed|screen (?:was |is )?(?:still )?locked|asleep or shut|not recorded/i,
  // Someone set this.
  setBy: new RegExp(
    "set by|from your teacher|hand(?:ed)? in\\b|\\bdue\\b|\\bby " + DAY + "|for " + DAY + "\\b|before " + DAY + "|" +
      "\\bmust have|\\bplease (?:watch|read|do|make|write|finish|bring|find)|(?:miss|mrs|mr|ms) [a-z]+:|tonight|quick check on|quiz on|check " + DAY + "|tell us|tell me", "i"),
  classPlace: /classroom\.google|class ?page|classpage|\/home-learning|\bclasswork\b|- your work\b/i,
  // Printed wording that a child would not write for fun.
  setWords: /in your own words|show your working|show how you know|fair test|how do you know\b|class:|name:.*class|what i changed|success criteria|learning objective|\bl\.?o\.?:|tick when done|hand in|give (?:two|three) reasons|reading record|grown-up\b|planning sheet|copy of |look, say, cover|explain (?:why|how)|\b1\.? .{5,60}\?.*2\.? .{3,}/i,
  classOnSite: /\b[A-Z][a-z]+s? class\b|\bset by (?:mr|mrs|miss|ms)\b|from your teacher|made by (?:mr|mrs|miss|ms)|\b(?:herons|otters|kestrels|wrens|curlews|badgers|lapwings)\b|\byear \d\b|\b[ry]?\d[a-z]\b (?:maths|english|science)/i,
  handedIn: /[Hh]anded in|response has been recorded|\d\. \S+ acorns?\. Sent to|[.+] Sent to [A-Z]|[Tt]urned in|[Hh]and in(?: your work)?\?|[Ss]ubmitted|Unsubmit|Link added|Add a photo/,
  // The kinds of writing schools ask for. On its own this only earns "cannot tell".
  genre: /persuasive|planner|my topic is|instructions|diary entry|glossary|reading questions|comprehension|book review|tricky words|spelling|times tables|column (?:add|sub)|fractions|persuade|learning log|verb|adjective|exaggerat|fact ?(?:file|page)|report\b|you will need/i,
  // Hardly anyone writes these for fun.
  strongGenre: /persuasive letter|reading questions|comprehension|book review|talk planner|spelling sentences|learning log/i,
  // Done for somebody else, or for a life outside school.
  forOthers: /\bfor (?:my )?(?:nan|gran|grandad|grandpa|granny|mum|dad|auntie|uncle|cousin|sister|brother)\b|\bgrand(?:ad|pa|ma)\b|\bnan'?s?\b|dear mum|dear dad|birthday|\bparty\b|thank you (?:card|letter)|\bcubs?\b|\bbrownies\b|\bscouts?\b|\bbeavers?\b|akela|code club|\bbadge work|grade \d|\bmy exam|\blesson (?:moved|now)|timetable|bus times|recipe|charity|allotment|\brescue\b|parent or carer|parents and carers|\bprint\b.*\bcard\b|easy readers|ages 3 to 5|packed lunch|piano|swimming club|choir|church|mosque|temple/i,
  forMe: /members?:|for members only|keep out|band name|\bby me\b|me and \w+|secret|\btop (?:five|ten|5|10)\b|my (?:favourite|best|own)|\bfan\b|wallpaper|\bpassword\b|!!!/i,
  // Playing.
  game: /\bscore:? ?[\d,]+(?! out)|\blevel \d|game over|play again|\blives:? \d|\bbest:? ?[\d,]+|new best|high score|\bskins?\b|k\.o\.|play free|choose your (?:fighter|cat|car)|\btap to\b|press space|leaderboard|unlock|\bgarage\b|dressing room|\bspins?\b|rematch|new record|record!|crash!|smash|arcade|\b\d+ metres\b|\blap \d|jump(?:ing)? game|colou?r the|attempt \d|\bboss\b/i,
  fun: /funn|\bfails?\b|\bprank|silly|try not to laugh|compilation|insane|\bvs\b|\bcrash\b|world'?s biggest|official video|reaction|\brank(?:ed|ing)\b|i survived|karaoke|\bmeme|unboxing|subscriptions|behind the scenes|gone wrong|everything!|cartoon ep|\bregrets?\b|minecraft|roblox|gameplay|\bskibidi/i,
  practice: /\b(\d+) of \1\b|question \d+ of|question \d+:|word \d+ of|\d+ out of \d+|\bcorrect\b|not quite|try again: |type the (?:word|term)|name the note|\d+ ?[x×+÷\/-] ?\d+ ?=|look, say|page \d+ of \d+|chapter \d+|lesson \d+|quiz:|words? to try|practise|listen\. type|round \d+\. \d+ (?:out of|of)|round over|flashcard|race \d of|wpm|accuracy/i,
  makerSite: /docs\.google\.com(?!\/forms)|canva|scratch\.mit|makecode|code\.org|slides|sheets|word\b.*online|cardmaker|padlet|drawings|jamboard/i,
  videoSite: /youtu|vidnook|video|iplayer|vimeo/i,
  searchPage: /search\b|\/results|findit/i,
  schoolSaid: /for school|homework|my maths|my spelling|for (?:maths|science|music|english|topic|history|geography)|had to|have to|teacher|\bmiss\b|class|test\b|for friday|my reading\b|my sheet/i,
  // "Just watching" and "only playing" are what children say about homework too, so they are not here.
  mineSaid: /for fun|\bi like|my own|not (?:for )?school|my idea|we made it up/i,
};

// ---------- reading the session ----------

type Kind = "blank" | "set" | "handin" | "make" | "practice" | "game" | "video" | "search" | "read" | "empty";
type Seen = Minute & {
  i: number; kind: Kind; text: string; tok: Set<string>; titleTok: Set<string>;
  host: string; name: string; thread: string | null; search: string;
};

const host = (site: string) => (site ?? "").toLowerCase().replace(/^www\./, "").split(/[\/ ]/)[0];
const cleanTitle = (t: string) =>
  (t ?? "").replace(/\s*[-|]\s*(?:YouTube|Google (?:Docs|Slides|Sheets|Search|Drawings|Images)|Canva|Wikipedia)\s*$/i, "").trim();
const isUntitled = (n: string) => /^(?:untitled|new |home|)\b/i.test(n) || n === "";
const asText = (x: unknown): string =>
  typeof x === "string" ? x : x && typeof x === "object" ? Object.values(x as object).filter((v) => typeof v === "string").join(". ") : "";

function readSession(s: Session): Seen[] {
  const searches = (s.searches ?? []).map((q) => {
    if (typeof q === "string") return { time: "", words: q };
    const o = q as Record<string, string>;
    return { time: o.time ?? "", words: o.words ?? o.text ?? o.query ?? o.search ?? "" };
  });
  return (s.minutes ?? []).map((m, i) => {
    const title = m.title ?? "", words = m.words ?? "", picture = m.picture ?? "";
    const name = cleanTitle(title);
    const text = name + ". " + words;
    const hit = searches.find((q) => (q.time ? q.time === m.time : q.words && title.toLowerCase().includes(q.words.toLowerCase())));
    const maker = RX.makerSite.test(m.site);
    let kind: Kind = "read";
    if (RX.blank.test(title + " " + picture) || (!title && !words)) kind = "blank";
    else if (/new ?tab/i.test(title + m.site)) kind = "empty";
    else if (RX.handedIn.test(words)) kind = "handin";
    else if (RX.classPlace.test(m.site + " " + title) || (!/mail/.test(m.site) && !/online form|parent or carer|consent/i.test(words) && RX.setBy.test(words) && !maker && !RX.videoSite.test(m.site) && !RX.practice.test(words))) kind = "set";
    else if (hit || (RX.searchPage.test(m.site + " " + title) && !RX.makerSite.test(m.site))) kind = "search";
    else if (RX.videoSite.test(m.site)) kind = "video";
    else if (RX.practice.test(text) || /\/forms/.test(m.site)) kind = "practice";
    else if (maker) kind = "make";
    else if (RX.game.test(text)) kind = "game";
    // The site's own name says nothing about the subject.
    const brand = host(m.site).split(".")[0];
    const plain = (t: string) => new Set([...tokens(t)].filter((w) => !brand.includes(w)));
    return {
      ...m, title, words, picture, i, kind, name, text, host: host(m.site),
      tok: plain(text), titleTok: plain(name), thread: null, search: hit?.words ?? (kind === "search" ? name : ""),
    };
  });
}

// A site where some practice was seen is a practice site throughout: its shop and its races belong to it.
// Each of its screens is then sorted into "practice", "game" or "side" (a menu or anything not plain).
function sortPracticeSites(ms: Seen[], asked: Set<number> | undefined): Map<number, "practice" | "game" | "side"> {
  const out = new Map<number, "practice" | "game" | "side">();
  const hosts = new Set(ms.filter((m) => m.kind === "practice" && !/\/forms/.test(m.site)).map((m) => m.host));
  const inside = ms.filter((m) => hosts.has(m.host) && !["blank", "handin", "set", "search", "make"].includes(m.kind));
  const sums = (m: Seen) => [...m.words.matchAll(/\b(\d{1,2}) ?[x×] ?(\d{1,2})\b/g)].map((x) => [Number(x[1]), Number(x[2])]);
  const screens = new Map<string, Seen[]>();
  for (const m of inside) screens.set(m.host + m.name, [...(screens.get(m.host + m.name) ?? []), m]);
  for (const group of screens.values()) {
    const all = group.map((m) => m.words).join(" \n ");
    const names = group[0].name.replace(/level \d+/i, "");
    const game = RX.game.test(names) || group.some((m) => RX.game.test(m.words));
    const prac = group.some((m) => RX.practice.test(m.text));
    const done = group.flatMap(sums);
    const picked = [...all.matchAll(/(\d+) ticked/g)].map((x) => Number(x[1]));
    const hits = done.filter(([a, b]) => asked?.has(a) || asked?.has(b)).length;
    const fits = asked && (picked.length ? picked.some((n) => asked.has(n)) : hits > 0 && hits * 2 > done.length);
    const misses = asked && !fits && (done.length > 0 || picked.length > 0);
    const RACE = /\blap \d|this run|best run|\brun!|press space|\blives\b|\brace\b|\bdash\b(?! -)|\bshop\b|garage|arcade|\bden\b|badges|hat shop|leaderboard|dressing/i;
    const race = RACE.test(names.split(/[|]/)[0]) || group.filter((m) => RACE.test(m.words.replace(/visit the shop/i, ""))).length * 2 >= group.length;
    const to = misses ? "game" : fits ? "practice" : race || (game && !prac) ? "game" : prac ? "practice" : "side";
    for (const m of group) out.set(m.i, to);
  }
  for (const m of inside) m.kind = out.get(m.i) === "game" ? "game" : "practice";
  return out;
}

// A thread is one thing being made or practised: a document, a set of slides, a spelling site.
type Thread = {
  key: string; mins: Seen[]; topic: Set<string>; school: number; others: number; mine: number;
  because: string[]; label: Label; sure: Stretch["sure"];
};

function threads(ms: Seen[]): Map<string, Thread> {
  const byKey = new Map<string, Thread>();
  let lastUntitled: { key: string; site: string } | null = null;
  const alias = new Map<string, string>();
  for (const m of ms) {
    if (m.kind !== "make" && m.kind !== "practice" && m.kind !== "game") continue;
    let key = RX.makerSite.test(m.site) ? m.host + "|" + m.name.toLowerCase() : m.host;
    if (alias.has(key)) key = alias.get(key)!;
    else if (m.kind === "make") {
      // "Untitled document" that is given a name a few minutes later is the same document,
      // unless the untitled one is opened again afterwards.
      if (isUntitled(m.name)) lastUntitled = { key, site: m.host };
      else if (lastUntitled && lastUntitled.site === m.host) {
        const back = ms.slice(m.i).some((n) => n.kind === "make" && isUntitled(n.name) && n.host === m.host && [...n.tok].length > 0);
        const near = byKey.get(lastUntitled.key)!.mins.at(-1)!.i >= m.i - 4;
        if (!back && near && !byKey.has(key)) { alias.set(key, lastUntitled.key); key = lastUntitled.key; }
        lastUntitled = null;
      }
    }
    m.thread = key;
    if (!byKey.has(key))
      byKey.set(key, { key, mins: [], topic: new Set(), school: 0, others: 0, mine: 0, because: [], label: "truly unclear", sure: "cannot tell" });
    const t = byKey.get(key)!;
    t.mins.push(m);
    for (const w of m.tok) t.topic.add(w);
  }
  return byKey;
}

// ---------- what was set ----------

type Task = { text: string; tok: Set<string>; from: string; at: number; tables: Set<number> | null };
function tablesIn(text: string): Set<number> | null {
  if (!/times? table|tables|\b\d+s\b|\bx\b/i.test(text)) return null;
  if (/all tables/i.test(text)) return null;
  const ns = [...text.matchAll(/\b(\d{1,2})s\b|\b(\d{1,2})(?=,| and |\b$)/g)].map((x) => Number(x[1] ?? x[2])).filter((n) => n >= 2 && n <= 12);
  return ns.length ? new Set(ns) : null;
}
const NOT_A_TASK = /no home ?(?:work|learning)|thank you for|lovely|well done/i;
function tasks(s: Session, ms: Seen[]): Task[] {
  const out: Task[] = [];
  for (const a of s.known_assignments ?? []) {
    const text = asText(a);
    if (/returned|already handed in|marked done(?<!not marked done)/i.test(text)) continue; // finished before today
    out.push({ text, tok: tokens(text), from: "the task on record", at: -1, tables: tablesIn(text) });
  }
  for (const m of ms)
    if (m.kind === "set" && !NOT_A_TASK.test(m.words) && (RX.setBy.test(m.words + " " + m.title) || out.some((k) => shared(k.tok, m.tok).length >= 2)))
      out.push({ text: m.text, tok: m.tok, from: "the class page at " + m.time, at: m.i, tables: tablesIn(m.words) });
  return out;
}

// ---------- judging a thread ----------

function judgeThread(t: Thread, ts: Task[], ms: Seen[], said: string, main: boolean) {
  const words = t.mins.map((m) => m.text).join(" \n ");
  const first = t.mins[0].i, last = t.mins.at(-1)!.i;
  const kinds = new Set(t.mins.map((m) => m.kind));
  const say = (n: number, side: "school" | "others" | "mine", why: string) => { t[side] += n; if (n > 0) t.because.push(why); };

  let best = 0, bestTask: Task | null = null;
  for (const k of ts) {
    const both = shared(k.tok, t.topic);
    let n = Math.min(3, Math.max(both.length * 1.25, k.tok.size ? (3 * both.length) / Math.max(1, k.tok.size) : 0));
    const sums = t.mins.flatMap((m) => [...m.words.matchAll(/\b(\d{1,2}) ?[x×] ?(\d{1,2})\b/g)]);
    if (k.tables && sums.length && sums.filter((x) => k.tables!.has(Number(x[1])) || k.tables!.has(Number(x[2]))).length * 2 >= sums.length) n = 3;
    if (k.tok.has(stem(t.mins[0].host.split(".")[0])) || [...k.tok].join("").includes(t.mins[0].host.split(".")[0])) n = 3;
    if (k.at >= 0 && first - k.at >= 0 && first - k.at <= 3) n += 1.5;
    if (k.at > first && k.at < last) n += 1.5; // the task was looked at in the middle of the work
    if (n > best) { best = n; bestTask = k; }
  }
  if (bestTask) say(best, "school", "it matches " + bestTask.from);

  if (kinds.has("make") || kinds.has("practice")) {
    if (t.mins.some((m) => RX.setWords.test(m.text))) say(2.5, "school", "it has set questions or school headings");
    if (RX.strongGenre.test(words)) say(2.5, "school", "it is the kind of writing schools set");
    else if (RX.genre.test(words)) say(1.5, "school", "it is the sort of thing schools set");
    if (RX.classOnSite.test(words)) say(2.5, "school", "a class or teacher is named on it");
  }
  const hand = ms.find((m) => m.kind === "handin" && m.i >= first && m.i <= last + 3 &&
    (m.thread === t.key || shared(m.tok, t.topic).length > 0 || m.i - last <= 1));
  if (hand) say(4, "school", "it was handed in at " + hand.time);

  const others = (words + " " + (main ? said : "")).match(new RegExp(RX.forOthers.source, "gi"));
  if (others) say(Math.min(4, 1.5 + new Set(others.map((x) => x.toLowerCase())).size), "others", 'it is for someone or something else ("' + others[0].toLowerCase().trim() + '")');
  const mine = words.match(new RegExp(RX.forMe.source, "gi"));
  if (mine) say(Math.min(3, 1 + new Set(mine.map((x) => x.toLowerCase())).size), "mine", "it reads as the child's own idea (\"" + mine[0].toLowerCase().trim() + '")');
  if (main && RX.schoolSaid.test(said) && !/not (?:for )?school/i.test(said)) say(1, "school", "the child says it is for school");
  if (main && RX.mineSaid.test(said)) say(1, "mine", "the child says it is their own");

  if (t.school >= 2.5 && t.others >= 2.5 && !hand) { t.label = "truly unclear"; t.sure = "cannot tell"; t.because.unshift("signs of school and of something else"); }
  else if (t.school >= 2.5 && t.school >= t.others + (hand ? -2 : 0)) { t.label = "school"; // "clear" needs two different kinds of evidence: it was asked for, and it was handed in or looks set
    const kindsSeen = (best >= 2.5 ? 1 : 0) + (hand ? 1 : 0) + (t.because.some((w) => /^it has set|^a class or teacher|^it is the kind/.test(w)) ? 1 : 0);
    t.sure = kindsSeen >= 2 ? "clear" : "likely"; }
  else if (t.others >= 2.5) { t.label = "worthwhile other"; t.sure = t.others >= 3.5 ? "clear" : "likely"; }
  else if (t.school > 0 && t.school + 0.5 >= t.mine) { t.label = "truly unclear"; t.sure = "cannot tell"; }
  else if (t.mine >= 1) { t.label = "own interest"; t.sure = "likely"; }
}

// ---------- the chain ----------

export function judge(s: Session): Result {
  const ms = readSession(s);
  const said = [s.child_said_if_asked, s.child_said].filter(Boolean).join(" ");
  const ts = tasks(s, ms);
  const asked = ts.map((k) => k.tables).find(Boolean) ?? undefined;
  const screens = sortPracticeSites(ms, asked);
  const th = threads(ms);
  const longest = [...th.values()].filter((t) => t.mins.some((m) => m.kind !== "game")).sort((a, b) => b.mins.length - a.mins.length)[0];
  for (const t of th.values()) judgeThread(t, ts, ms, said, t === longest);

  const label: Label[] = [], why: string[] = [], sure: Stretch["sure"][] = [];
  const put = (m: Seen, l: Label, w: string, c: Stretch["sure"] = "likely") => { label[m.i] = l; why[m.i] = w; sure[m.i] = l === "truly unclear" ? "cannot tell" : c; };

  // 1. Things made, practised or played.
  for (const m of ms) {
    if (m.kind === "blank") put(m, "truly unclear", "there is no picture");
    else if (m.kind === "handin") put(m, "school", "work was handed in here", "clear");
    else if (m.kind === "make") { const t = th.get(m.thread!)!; put(m, t.label, t.because.slice(0, 3).join("; ") || "nothing shows what it was for", t.sure); }
    else if (m.kind === "practice") {
      const t = th.get(m.thread!)!;
      const near = (d: number) => [1, 2, 3].some((k) => screens.get(m.i + d * k) === "practice" && ms[m.i + d * k].host === m.host);
      const named = ts.some((k) => shared(m.titleTok, k.tok).length > 0); // the task itself names this part of the site
      if (screens.get(m.i) === "side" && !near(1) && !named) put(m, "truly unclear", "a menu or side part of a practice site");
      else put(m, t.label, t.because.slice(0, 3).join("; ") || "practice, but nothing shows who asked for it", t.sure);
    } else if (m.kind === "game") put(m, "play", screens.has(m.i) ? "the game side of a practice site" : "a game", "clear");
  }
  // The child's own answer only breaks a tie. It never overrules what was seen.
  const anySchool = ts.length > 0 || [...th.values()].some((t) => t.label === "school");
  const leftover: [Label, string] =
    !anySchool && RX.forOthers.test(said) ? ["worthwhile other", "nothing points to school, and the child says who it is for"]
    : !anySchool && RX.mineSaid.test(said) && !RX.schoolSaid.test(said) ? ["own interest", "nothing points to school, and the child says so too"]
    : ["truly unclear", "nothing before or after it shows what it was for"];
  for (const t of th.values()) if (t.label === "truly unclear" && !t.because.length && leftover[0] !== "truly unclear") {
    t.label = leftover[0]; t.sure = "likely";
    for (const m of t.mins) if (m.kind === "make" || m.kind === "practice") put(m, leftover[0], leftover[1]);
  }

  // 2. The rest: pages, videos and searches. Each is judged by where it came from and what came of it.
  const beads: Seen[][] = [];
  for (const m of ms) {
    if (!["set", "video", "search", "read", "empty", "game"].includes(m.kind)) continue;
    const b = beads.at(-1);
    if (b && b.at(-1)!.i === m.i - 1 && b[0].name === m.name && b[0].kind === m.kind) b.push(m); else beads.push([m]);
  }
  const makers = [...th.values()].filter((t) => t.mins.some((m) => m.kind === "make" || m.kind === "practice"));
  const solid = (l: Label) => l !== "truly unclear" && l !== "play";
  const linkOf = new Map<number, { to: Label; n: number; why: string; used: number }>();

  const gameHosts = new Set(ms.filter((m) => m.kind === "game" && !screens.has(m.i) && !RX.videoSite.test(m.site)).map((m) => m.host));
  const setHosts = new Set(ms.filter((m) => m.kind === "set").map((m) => m.host));
  beads.forEach((b, bi) => {
    const a = b[0].i, z = b.at(-1)!.i, tok = new Set(b.flatMap((m) => [...m.tok])), head = b[0];
    const headTok = new Set([...head.titleTok, ...tokens(head.search)]);
    const fun = b.some((m) => RX.fun.test(m.text)) || (head.kind !== "search" && b.some((m) => RX.game.test(m.words)));
    let raw = 0; // how strong the tie to school would be if this were not a silly video
    let link = { to: "truly unclear" as Label, n: 0, why: "nothing before or after it shows what it was for", used: 0 };

    for (const t of makers) {
      // What came of it: words on this page that first appear in the child's work afterwards.
      const before = new Set(t.mins.filter((m) => m.i < a).flatMap((m) => [...m.tok]));
      const after = t.mins.filter((m) => m.i > z && m.i <= z + 15 && m.kind === "make");
      const fresh = new Set(after.flatMap((m) => [...m.tok]).filter((w) => !before.has(w)));
      const used = shared(tok, fresh);
      const figures = (xs: Seen[]) => new Set(xs.flatMap((m) => m.words.replace(/\d+:\d+|\d+ of \d+/g, "").match(/\b\d+\.\d+\b|\b\d{2,4}\b/g) ?? []));
      const old = figures(t.mins.filter((m) => m.i < a)), newer = figures(after);
      for (const f of figures(b)) if (newer.has(f) && !old.has(f)) used.push(f); // a number read here and written there
      const about = shared(headTok, t.topic);
      const prev = ms.slice(Math.max(0, a - 8), a).some((m) => m.thread === t.key && m.kind !== "game");
      const next = ms.slice(z + 1, z + 9).some((m) => m.thread === t.key && m.kind !== "game");
      let n = Math.min(4, used.length * 1.75) + Math.min(2.5, about.length * 1.25);
      const tight = b.length <= 2 && ms[a - 1]?.thread === t.key && ms[z + 1]?.thread === t.key;
      const soon = b.length <= 2 && prev && ms.slice(z + 1, z + 3).some((m) => m.thread === t.key && m.kind !== "game");
      if (tight || soon) n += 2.5; else if (prev && next) n += 1.25; else if (next && a <= 3) n += 0.75;
      if (t.label === "school") raw = Math.max(raw, n);
      if (fun) n -= used.length > 1 ? 1 : 3;
      if (n > link.n)
        link = { to: t.label, n, used: used.length, why: used.length
          ? 'words from it ("' + used.slice(0, 2).join('", "') + '") turn up in the work afterwards'
          : prev && next ? "opened in the middle of the same piece of work" : 'same subject as the work ("' + about.slice(0, 2).join('", "') + '")' };
    }
    for (const k of ts) {
      const both = shared(headTok, k.tok);
      let n = Math.min(3.5, both.length * 1.5);
      if (k.at >= 0 && a > k.at && a - k.at <= 2) n += 1.25; // came straight from the class page
      const parent = bi > 0 ? linkOf.get(bi - 1)! : null; // the next page along on the same site, following the last
      if (parent && parent.to === "school" && parent.n >= 1.25 && beads[bi - 1][0].host === head.host && !setHosts.has(head.host) && head.kind === "read" && beads[bi - 1].at(-1)!.i === a - 1) n = Math.max(n, parent.n * 0.95);
      if (k.at >= 0 && a > k.at && a - k.at <= 2 && head.kind === "read" && !setHosts.has(head.host)) n += 1;
      raw = Math.max(raw, n);
      if (fun) n -= 2.5;
      if (head.kind === "video" && !head.search && bi > 0 && beads[bi - 1][0].kind === "video" && beads[bi - 1].at(-1)!.i === a - 1) n -= 1; // came up by itself
      if (n > link.n) link = { to: "school", n, used: 0, why: both.length ? "it matches " + k.from : "opened straight from " + k.from };
    }
    linkOf.set(bi, link);

    for (const m of b) {
      if (m.kind === "game") { // a game stays a game unless the child wrote down something from it for school
        if (link.to === "school" && link.used >= 2) put(m, "school", link.why);
        continue;
      }
      if (m.kind === "set") {
        const real = ts.some((k) => k.at === m.i);
        const doing = ms.slice(m.i + 1, m.i + 5).map((x) => x.thread && th.get(x.thread)!.label).find((l) => l && solid(l));
        if (real && doing !== "worthwhile other") put(m, "school", "a class page with a task on it");
        else if (doing) put(m, doing, "it led to the next piece of work");
        else put(m, "truly unclear", "a class or school page with no task on it");
      } else if (m.kind === "empty") put(m, "truly unclear", "an empty tab");
      else if (link.n >= 2.25) put(m, link.to, link.why, link.used >= 2 && link.n >= 4 && !fun ? "clear" : "likely");
      else if (fun && raw >= 1.5) put(m, "truly unclear", "it looks like fun, but it is on the same subject as the school work");
      else if (fun) put(m, "play", "a video or page for fun, and nothing came of it");
      else if (gameHosts.has(m.host) && link.n < 2.25) put(m, "play", "part of a game site");
      else if (link.n >= 1.25) put(m, "truly unclear", "it might belong to the work (" + link.why + "), but nothing came of it");
      else if (RX.forOthers.test(m.text)) put(m, "worthwhile other", "it looks like something for family or a life outside school");
      else put(m, leftover[0], leftover[1]);
    }
  });

  // 3. A search belongs to whatever it led to.
  for (let bi = beads.length - 2; bi >= 0; bi--) {
    const b = beads[bi], n = beads[bi + 1];
    if (b[0].kind !== "search" || n[0].i !== b.at(-1)!.i + 1 || linkOf.get(bi)!.n >= 2.25) continue;
    if (!shared(tokens(b[0].search + " " + b[0].name), n[0].tok).length) continue;
    const to = label[n[0].i];
    for (const m of b) put(m, to, "it led to the next page, which was judged the same way", sure[n[0].i]);
  }

  // 4. A picture that never moves, with nothing coming of it, tells us nothing.
  for (let i = 0; i < ms.length; ) {
    let j = i;
    while (j + 1 < ms.length && ms[j + 1].name === ms[i].name && ms[j + 1].words === ms[i].words && !ms[j + 1].typing) j++;
    if (j - i >= 4 && ms[i].kind !== "blank") {
      const later = ms.slice(j + 1, j + 6).some((m) => m.name === ms[i].name && m.words !== ms[i].words);
      if (!later) for (let k = i + 1; k <= j; k++) put(ms[k], "truly unclear", "the picture did not change and nothing came of it");
    }
    i = j + 1;
  }

  // 5. A quick look at the shop or a test run, in the middle of the work on the same site, is part of the work.
  for (let i = 1; i < ms.length - 1; i++) {
    if (label[i] !== "play" || label[i - 1] !== "school" || !screens.has(i)) continue;
    let j = i; while (j < ms.length && label[j] === "play" && ms[j].host === ms[i - 1].host) j++;
    if (j - i <= 2 && j > i && j < ms.length && label[j] === "school" && ms[j].host === ms[i - 1].host)
      for (let k = i; k < j; k++) put(ms[k], "school", "a moment's break inside the same work");
  }

  // 6. One odd minute in the middle of the same thing is part of it (not if it is a game or has no picture).
  for (let i = 1; i < ms.length - 1; i++)
    if (label[i] === "truly unclear" && ms[i].kind !== "blank" && label[i - 1] === label[i + 1] && solid(label[i - 1]))
      put(ms[i], label[i - 1], "it sits inside the same piece of work");

  const stretches: Stretch[] = [];
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  ms.forEach((m, i) => {
    const p = stretches.at(-1);
    if (p && p.label === label[i] && mins(m.time) - mins(p.to) <= 1) {
      p.to = m.time; p.minutes++;
      if (!p.why.includes(why[i]) && p.why.split(" | ").length < 4) p.why += " | " + why[i];
      if (sure[i] === "likely" && p.sure === "clear") p.sure = "likely";
    } else stretches.push({ from: m.time, to: m.time, minutes: 1, label: label[i], sure: sure[i], why: why[i] });
  });
  return { id: s.id, stretches, perMinute: ms.map((m, i) => ({ time: m.time, label: label[i], why: why[i] })) };
}

// What it would have said at each minute, knowing only what had happened so far.
export function judgeLive(s: Session): Result {
  const perMinute = s.minutes.map((m, i) => judge({ ...s, child_said_if_asked: null, child_said: null, minutes: s.minutes.slice(0, i + 1),
    searches: (s.searches ?? []).filter((q) => typeof q === "string" || ((q as { time?: string }).time ?? "") <= m.time) }).perMinute[i]);
  return { id: s.id, stretches: [], perMinute };
}

// What a parent and the child may be shown. It never says "play", "own interest" or "not school":
// either something ties the time to set work, with the reason, or the software cannot tell.
// "sure" is left out on purpose: "clear" school was right 50 times in 51, but on too few minutes to promise anything,
// and "clear" play was wrong about one time in five.
export function shown(r: Result): string[] {
  const out: { from: string; to: string; minutes: number; text: string }[] = [];
  for (const s of r.stretches) {
    const text = s.label === "school" ? "May be school work: " + s.why.split(" | ")[0] : "Cannot tell from the screen";
    const p = out.at(-1);
    if (p && p.text === text) { p.to = s.to; p.minutes += s.minutes; } else out.push({ from: s.from, to: s.to, minutes: s.minutes, text });
  }
  return out.map((o) => o.from + " to " + o.to + " (" + o.minutes + " min). " + o.text + ".");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const live = process.argv.includes("--live");
  const files = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const all = files.flatMap((f) => {
    const x = JSON.parse(readFileSync(f, "utf8"));
    return (Array.isArray(x) ? x : x.sessions) as Session[];
  });
  if (process.argv.includes("--shown")) for (const s of all) console.log(s.id + "\n  " + shown(judge(s)).join("\n  "));
  else console.log(JSON.stringify(all.map(live ? judgeLive : judge), null, 1));
}
