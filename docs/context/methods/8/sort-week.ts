// Method 8: ask nothing live, sort it out in the weekly look.
// Plain TypeScript for Node 24 or later, no packages. Reads session files, never truth files.
//
//   node sort-week.ts <sessions.json> [...]          judgements as JSON: "school" or "cannot tell", never "not school"
//   node sort-week.ts --page <sessions.json> [...]   the parent's weekly page, as text (each file is treated as one week)
import { readFileSync } from 'node:fs';

export type Minute = { time: string; site: string; title: string; words: string; picture: string; typing: boolean };
export type Session = {
  id: string; child_age: number; day: string; start: string; minutes: Minute[]; known_assignments: unknown[];
  child_said_if_asked?: unknown; child_said?: unknown;
};
/** One page, held until the page changes. */
export type Brick = { at: number; mins: Minute[]; site: string; title: string; thing: string; kind: Kind; telling: Set<string> };
type Kind = 'made' | 'class' | 'place' | 'loose' | 'blank';
export type Fact = { text: string; times: string[] };
/** One row on the weekly page. A parent answers it once. */
export type Card = { session: Session; name: string; bricks: Brick[]; fact: Fact | null };
export type Stretch = { from: string; to: string; label: 'school' | 'cannot tell'; why: string };

// ---------- The one replaceable decision: what a minute costs while nobody has judged it. ----------
// A stand-in, NOT today's rule: listed homework is free, and any other page uses the daily allowance first with no button
// pressed, then fun time. Today a page with no button pressed uses fun time at once. Set free to 0 to see that.
// It never looks at the judge below, so nothing the software thinks can reach the clock.
export type Live = { free: number; fun: number };
export type Cost = 'listed' | 'allowance' | 'fun' | 'shut';
export const listedHomework = ['docs.google.com', 'classroom.google.com'];
export function liveCost(m: Minute, left: Live): Cost {
  if (isListed(m.site)) return 'listed';
  if (left.free > 0) { left.free--; return 'allowance'; }
  if (left.fun > 0) { left.fun--; return 'fun'; }
  return 'shut';
}
const isListed = (site: string): boolean => site === '' || !site.includes('.') || listedHomework.some((h) => host(site) === h);

// ---------- Words ----------
const dull = new Set(('homework school schoolwork work project report topic fact facts kid kids child children learn learning education class classroom '
  + 'lesson year page pages document untitled doc docs slides sheets sheet google search video videos youtube watch game games play best top results official '
  + 'the and for with from how what why who when where which are was were you your our about into this that not all can did does has have its make made '
  + 'looking look finding find after com www html index new tab home one two three four five six seven eight nine ten per them they their then than but his her '
  + 'write read choose pick draw poster story sentence sentences answer answers question questions number numbers list word words set due monday tuesday wednesday '
  + 'thursday friday saturday sunday bring show tell use using each any every week day time minutes ks1 ks2 example free online easy real really like things thing '
  + 'part parts test quiz practice practise task finish complete please get out off old more most some just will would could should bbc bitesize image images picture '
  + 'science maths english history geography computing music art reading spelling spellings teacher pupil group name book').split(' '));
export const stem = (w: string): string => w.replace(/(?<=\p{L}{3})ies$/u, 'y').replace(/(?<=o|sh|ch|x|ss)es$/, '').replace(/(?<=\p{L}{3}[^s])s$/u, '');
export const telling = (text: string): Set<string> => new Set((text.toLowerCase().match(/\p{L}{3,}/gu) ?? []).filter((w) => !dull.has(w) && !dull.has(stem(w))).map(stem));
const shared = (a: Set<string>, b: Set<string>): string[] => [...a].filter((w) => b.has(w));
const host = (site: string): string => site.split(' ')[0]!.replace(/^www\./, '').split('/')[0]!;
const cleanTitle = (t: string): string => t.replace(/ [-|] (Google (Docs|Slides|Sheets|Drawings|Forms|Search)|YouTube|BBC iPlayer|Canva|Search)$/i, '').trim();
const quote = (t: string): string => '"' + (t.length > 42 ? t.slice(0, 40).trimEnd() + '...' : t) + '"';

// ---------- Bricks ----------
/** Pages in these places are separate things, so the title names the thing. Anywhere else the site does. */
const manyThings = /^(youtube\.com|m\.youtube\.com|google\.|.*wikipedia\.org|bbc\.co\.uk|findit\.example|vidnook\.example)/;
const made = /^(docs\.google\.com|canva\.com|scratch\.mit\.edu|makecode\.microbit\.org|notenook\.example)/;
const classPlace = (m: Minute): boolean => /^(classroom\.google\.com|classpage\.example|classnest\.example|formbasket\.example)/.test(host(m.site)) || /home-learning|\/letters/.test(m.site);

export function bricksOf(s: Session): Brick[] {
  const out: Brick[] = [];
  s.minutes.forEach((m, at) => {
    const last = out.at(-1);
    if (last && last.site === m.site && last.title === m.title && gap(last.mins.at(-1)!, m) <= 10) { last.mins.push(m); return; }
    const h = host(m.site);
    const kind: Kind = !m.site.includes('.') || /^(new tab|\(new tab\))$/i.test(m.title) ? 'blank' : classPlace(m) ? 'class' : made.test(h) ? 'made' : manyThings.test(h) ? 'loose' : 'place';
    const title = cleanTitle(m.title);
    out.push({ at, mins: [m], site: m.site, title: m.title, kind, thing: kind === 'place' ? h : h + '|' + title.toLowerCase(), telling: telling(title) });
  });
  // A new document gets its name a minute late.
  out.forEach((b, i) => {
    const next = out[i + 1];
    if (b.kind === 'made' && /^untitled/i.test(b.title) && next?.kind === 'made' && host(next.site) === host(b.site)) { b.thing = next.thing; b.telling = next.telling; }
  });
  return out;
}
const clock = (t: string): number => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const gap = (a: Minute, b: Minute): number => (clock(b.time) - clock(a.time) + 1440) % 1440;
const wordsOf = (b: Brick): string => b.mins.map((m) => m.words).join('. ');

// ---------- Cards: what belongs with what ----------
/**
 * A document, or a site with one purpose, is the middle of a card. A video or a search joins it if they share a telling
 * word, or if the child went from it and came straight back. What is left over joins its neighbour.
 */
export function cardsOf(s: Session, bricks = bricksOf(s)): Card[] {
  const groups = new Map<string, Brick[]>();
  const put = (key: string, b: Brick): void => { groups.set(key, [...(groups.get(key) ?? []), b]); };
  const middles = new Map<string, Set<string>>();
  for (const b of bricks) if (b.kind === 'made' || b.kind === 'place') {
    const all = middles.get(b.thing) ?? new Set<string>();
    if (b.kind === 'made') for (const w of [...b.telling, ...telling(wordsOf(b))]) all.add(w);
    middles.set(b.thing, all);
  }
  let loose: { key: string; telling: Set<string>; end: number } | null = null;
  bricks.forEach((b, i) => {
    if (b.kind === 'made' || b.kind === 'place') { put(b.thing, b); loose = null; return; }
    const before = bricks.slice(0, i).findLast((x) => x.kind === 'made' || x.kind === 'place');
    const after = bricks.slice(i + 1).find((x) => x.kind === 'made' || x.kind === 'place');
    const away = before && after ? after.at - (before.at + before.mins.length) : 99;
    const byWord = [before, after].find((x) => x && shared(b.telling, middles.get(x.thing)!).length > 0);
    const there = before && after && before.thing === after.thing && before.kind === 'made' && away <= 4 ? before : undefined;
    const middle = b.kind === 'loose' ? byWord ?? there : b.kind === 'class' ? after ?? before : before ?? after;
    if (middle && (b.kind !== 'blank' || b.mins.length <= 2)) { put(middle.thing, b); return; }
    const same = loose && (shared(b.telling, loose.telling).length > 0 || b.kind !== 'loose' || b.telling.size === 0);
    if (loose && same) { put(loose.key, b); for (const w of b.telling) loose.telling.add(w); loose.end = i; return; }
    loose = { key: 'loose ' + i, telling: new Set(b.telling), end: i };
    put(loose.key, b);
  });
  return [...groups.values()].map((list) => ({ session: s, name: nameOf(list), bricks: list, fact: null }));
}
function nameOf(list: Brick[]): string {
  const main = list.find((b) => b.kind === 'made' && !/^untitled/i.test(b.title)) ?? list.toSorted((a, b) => b.mins.length - a.mins.length)[0]!;
  return cleanTitle(main.title) || main.site || 'A page with no name';
}

// ---------- The judge: two answers only ----------
const isDone = (a: unknown): boolean => typeof a === 'object' && a !== null && /returned|handed in|marked done|complete/i.test(String((a as { status?: string }).status ?? '')) && !/not (marked done|handed in|complete)/i.test(String((a as { status?: string }).status));
const taskText = (a: unknown): string => (typeof a === 'string' ? a : String((a as { title?: string }).title ?? ''));
/** One of these is enough: the page itself says somebody at school is waiting for it. */
const setForThem = /due (on |by )?(mon|tue|wed|thu|fri|the)|hand(ed)? in\b|turned in|sent to (your|mr|mrs|miss|ms|class)|set by (mr|mrs|miss|ms)|class code/i;
/** Wording a teacher writes and a child sometimes copies, so it takes two. */
const sheetWords = [/in your own words/i, /show your working|show how you know/i, /(^|\. )Name:/, /(^|[.,] ?)Class:|\b(Year \d|\p{Lu}\p{L}+) class\b/u, /planning sheet|success criteria|tick when done/i, /label (the|your|four|\w+) parts/i,
  /\b(Mr|Mrs|Miss|Ms) \p{Lu}/u, /\bI will need\b|\bHow I will test\b/i, /(^|\. )1[.)]? \p{Lu}[^.]*\?/u];
/** Another person asked for it. Worth doing, and not for school. Never shown as a mark against it: it only stops a wrong "school". */
const otherPurpose = /\b(cubs|brownies|beavers|scouts|akela|club|cousin|nan|nana|gran|granny|grandad|grandpa|birthday|party|members only|cake sale|just for fun)\b/i;
const handedIn = /handed in|turned in|\bsent to\b|^sent\b|\bmarked\b/i;

export function judge(s: Session, cards = cardsOf(s)): Card[] {
  const tasks = s.known_assignments.filter((a) => !isDone(a)).map(taskText).map((text) => ({ text, telling: telling(text), class: false }));
  const classBricks = bricksOf(s).filter((b) => b.kind === 'class');
  const classWords = classBricks.map(wordsOf).join('. ');
  // A class page that already says "handed in" sets nothing more.
  const setting = classBricks.filter((b) => !handedIn.test(wordsOf(b))).map(wordsOf).join('. ');
  if (setting && !handedIn.test(classWords.slice(0, 200))) tasks.push({ text: 'the class page', telling: telling(setting), class: true });
  return cards.map((card) => {
    const main = card.bricks.filter((b) => b.kind === 'made' || b.kind === 'place');
    const text = card.bricks.map((b) => b.title + '. ' + wordsOf(b)).join('. ');
    if (otherPurpose.test(text)) return card;
    const middle = main.length > 0 ? main : card.bricks;
    // The name of a site is not a task. "TallyTown set 9" is not matched by being on TallyTown.
    const siteNames = middle.map((b) => host(b.site).split('.')[0]!);
    const minutes = middle.flatMap((b) => b.mins);
    const worked = minutes.some((m) => m.typing);
    const visits = middle.filter((b, i) => i === 0 || middle[i - 1]!.at + middle[i - 1]!.mins.length !== b.at).map((b) => b.mins[0]!.time);
    const own = new Set([...telling(middle.map((b) => cleanTitle(b.title) + ' ' + wordsOf(b)).join(' '))].filter((w) => !siteNames.some((n) => n.includes(w))));
    const task = tasks.map((t) => ({ t, hit: shared(t.telling, own) })).filter((x) => x.hit.length > 0).toSorted((a, b) => b.hit.length - a.hit.length)[0];
    const strong = minutes.find((m) => setForThem.test(m.words));
    const soft = sheetWords.map((r) => minutes.find((m) => r.test(m.words) || r.test(m.title))).filter((m) => m !== undefined);
    if (task && (worked || strong) && (task.hit.length >= 2 || strong)) {
      return { ...card, fact: { text: (task.t.class ? 'Matches the class page' : 'Matches what was set, ' + quote(task.t.text)) + ', on ' + task.hit.slice(0, 2).map(quote).join(' and '), times: visits.slice(0, 3) } };
    }
    if (strong) return { ...card, fact: { text: 'The page says ' + quote(setForThem.exec(strong.words)![0]), times: [strong.time] } };
    if (soft.length >= 2 && worked) return { ...card, fact: { text: 'Laid out like a school sheet', times: [...new Set(soft.map((m) => m.time))].slice(0, 2) } };
    return card;
  });
}

/** The same judgement as a list of stretches, in the shape of the answer files. */
export function stretchesOf(s: Session): Stretch[] {
  const cards = judge(s);
  const out: Stretch[] = [];
  const rows = cards.flatMap((c) => {
    let ended = false; // once it is handed in, the same page may be used for anything
    return c.bricks.toSorted((a, b) => a.at - b.at).flatMap((b) => b.mins.map((m, i) => {
      const says = c.fact !== null && !ended;
      if (handedIn.test(m.words)) ended = true;
      return { at: b.at + i, m, label: says ? 'school' as const : 'cannot tell' as const, why: says ? c.fact!.text : ended ? 'After it was handed in' : 'We do not know of anything set that this fits' };
    }));
  }).toSorted((a, b) => a.at - b.at);
  for (const r of rows) {
    const last = out.at(-1);
    if (last && last.label === r.label && last.why === r.why) last.to = r.m.time;
    else out.push({ from: r.m.time, to: r.m.time, label: r.label, why: r.why });
  }
  return out;
}

// ---------- The weekly page ----------
export type Row = Card & { fun: number };
/** Rows to answer: only those that used fun time. Everything else can be looked at, and nothing waits for it. */
export function weekOf(sittings: Session[][], start: Live): { rows: Row[]; small: Row[]; shut: Minute[] } {
  const rows: Row[] = []; const shut: Minute[] = [];
  for (const evening of sittings) {
    const left = { ...start };
    for (const s of evening) {
      const cost = new Map(s.minutes.map((m) => [m, liveCost(m, left)] as const));
      shut.push(...s.minutes.filter((m) => cost.get(m) === 'shut'));
      for (const c of judge(s)) {
        const fun = c.bricks.flatMap((b) => b.mins).filter((m) => cost.get(m) === 'fun').length;
        if (fun > 0) rows.push({ ...c, fun });
      }
    }
  }
  rows.sort((a, b) => b.fun - a.fun);
  return { rows: rows.filter((r) => r.fun >= 3), small: rows.filter((r) => r.fun < 3), shut };
}

const said = (s: Session): string => {
  const x = s.child_said_if_asked ?? s.child_said;
  return typeof x === 'string' ? x.replace(/^"|"$/g, '') : Array.isArray(x) ? x.map((y) => (y as { said: string }).said).join(' ') : '';
};
/** No suggestion here: judge() was wrong too often to show. It only feeds the JSON, so methods can be compared. */
function page(sessions: Session[]): string {
  // Sittings on the same day share that day's allowance.
  const days = Map.groupBy(sessions, (s) => s.day.split(',')[0]!);
  const { rows, small } = weekOf([...days.values()], { free: 30, fun: 60 });
  const line = (r: Row): string => {
    const mins = r.bricks.flatMap((b) => b.mins);
    const words = said(r.session);
    const pages = [...new Set(r.bricks.map((b) => cleanTitle(b.title) || b.site))].filter((t) => t !== r.name);
    return [r.session.day.split(',')[0] + ' ' + mins[0]!.time + '   ' + r.name, '   ' + mins.length + ' min, ' + r.fun + ' of them fun time.  [See the pictures]',
      ...(pages.length ? ['   With: ' + pages.slice(0, 3).join('; ') + (pages.length > 3 ? '; and ' + (pages.length - 3) + ' more' : '')] : []),
      ...(words ? ['   They said that day: "' + words + '"'] : []),
      '   [School: give back ' + r.fun + ' min]  [Some of it]  [Not school]  [Leave it]'].join('\n');
  };
  return ['THIS WEEK, TOGETHER', rows.length === 0 ? 'Nothing to answer.' : rows.length + (rows.length === 1 ? ' thing' : ' things') + ' used fun time. Was any of it for school?',
    ...rows.map(line), ...(small.length ? ['Odds and ends: ' + small.reduce((n, r) => n + r.fun, 0) + ' min.  [Give them all back]'] : [])].join('\n\n');
}

if (process.argv[1]?.endsWith('sort-week.ts')) {
  const args = process.argv.slice(2);
  const files = args.filter((a) => !a.startsWith('--')).map((f) => JSON.parse(readFileSync(f, 'utf8')) as Session[]);
  if (files.length === 0) { console.error('Give me at least one session file.'); process.exit(1); }
  console.log(args.includes('--page') ? files.map(page).join('\n\n' + '-'.repeat(60) + '\n\n')
    : JSON.stringify(files.flat().map((s) => ({ id: s.id, stretches: stretchesOf(s) })), null, 1));
}
