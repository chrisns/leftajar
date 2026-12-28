// The evidence card: facts that fit school work, facts that fit something else, no verdict.
// Run: node card.ts <sessions.json> [--json] [session id]
// No packages, no network, no model. It never opens the truth folder.
import { readFileSync } from "node:fs";

const ORDER = ["set-task", "opened-from", "handed-in", "class-page", "names-class", "other-reader", "task-done", "grown-up-form", "game", "used-in"];
export type Side = "for" | "against";
export type Kind = "set-task" | "opened-from" | "class-page" | "names-class" | "handed-in" | "used-in" | "other-reader" | "game" | "task-done" | "grown-up-form";
export type Fact = {
  side: Side;
  kind: Kind;
  line: string; // what a parent reads, 20 words at most
  open: string[]; // the pictures a tap opens
  quotes: { time: string; text: string }[]; // must be on that minute's page
  covers: string[]; // the only minutes this fact speaks for
};
export type Card = {
  id: string;
  when: string;
  set: string[]; // set tasks, as typed
  said: string[]; // the child's own words, as spoken
  facts: Fact[];
  gap: string | null;
};
export type Minute = { time: string; site: string; title: string; words: string; typing: boolean };
type Sitting = { id: string; when: string; minutes: Minute[]; set: { text: string; done: boolean }[]; said: string[]; gaps: boolean };

export const GAP = "Some minutes have no picture. That says nothing about anyone.";
export const UNSEEN = "The computer cannot see work set on paper or out loud.";
const HELP = /childline|nspcc|samaritans|\bkooth\b|young ?minds|papyrus|giveusashout|\bshout 85258|themix\.org/i;

// ---------- reading a session, whatever its shape ----------
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const arr = (v: unknown): any[] => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);

export function read(raw: any): Sitting {
  const all: Minute[] = arr(raw?.minutes)
    .filter((m) => /^\d\d:\d\d$/.test(str(m?.time)))
    .map((m) => ({ time: m.time, site: str(m.site).replace(/^www\./, ""), title: str(m.title), words: str(m.words), typing: m.typing === true }));
  const blank = (m: Minute) => (!m.title && !m.words) || /no picture|picture missing|not recorded|lock screen|screen locked/i.test(m.site + " " + m.title);
  // Help pages should never reach this program. If one does, it becomes a gap like any other.
  const minutes = all.filter((m) => !blank(m) && !HELP.test([m.site, m.title, m.words].join(" ")));
  return {
    id: str(raw?.id),
    when: [str(raw?.day), str(raw?.start)].filter(Boolean).join(", "),
    minutes,
    set: arr(raw?.known_assignments)
      .map((a) => (typeof a === "string" ? { text: a, done: false } : { text: str(a?.title ?? a?.text), done: /^(returned|handed in|marked done|done|finished)/i.test(str(a?.status)) }))
      .filter((a) => a.text),
    said: arr(raw?.child_said_if_asked ?? raw?.child_said).map((s) => (typeof s === "string" ? s : str(s?.said))).filter(Boolean),
    gaps: arr(raw?.no_picture).length > 0 || minutes.length < all.length,
  };
}

// ---------- words ----------
// Words that turn up in any task or any page, so sharing one means nothing.
const DULL = new Set(
  ("about above after again answer answers any anything are back because been before best bring check choose class click clip colour complete correct done draw due " +
    "each english every fact facts fill film find finish finished first five four from game get give go google half have home homework how " +
    "image into its jot know last learn learned least level like line list look make minute minutes monday tuesday wednesday thursday friday saturday " +
    "sunday more most name new next night nine number one only other page pages paper part parts picture pictures play please practise practice print project " +
    "question questions quiz ready record read reading same school screen search second see send set seven sheet show site six some start step table " +
    "take tell ten term text that the their them then these they thing things this three time times today tomorrow topic try two under untitled use using video " +
    "watch week well what when where which who why will with word words work write writing year you your youtube document docs doc slides").split(" "),
);
const stem = (w: string) => w.replace(/oes$/, "o").replace(/ies$/, "y").replace(/([^s])s$/, "$1");
// key -> the word as it appears on the page. "Set 4" and "List 9" stay whole, because the number is the point.
function keywords(text: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of text.matchAll(/\b(?:set|list|lesson|unit|sheet) \d+\b/gi)) out.set(m[0].toLowerCase(), m[0]);
  for (const m of text.matchAll(/[A-Za-z][A-Za-z']{3,}/g)) {
    const low = m[0].toLowerCase().replace(/'s?$/, "");
    const key = stem(low);
    if (!DULL.has(low) && !DULL.has(key) && !out.has(key)) out.set(key, m[0]);
  }
  return out;
}
const words = (s: string) => s.split(/\s+/).filter(Boolean);
const short = (s: string, n = 5) => {
  const w = words(s.replace(/ - (Google (Docs|Slides|Sheets|Search)|YouTube)$/i, ""));
  return (w.length > n ? w.slice(0, n).join(" ") + "..." : w.join(" ")) || "untitled page";
};
const pageOf = (m: Minute) => m.site + "|" + m.title;
const mins = (a: Minute[]) => a.map((m) => m.time);
const WORKS = /docs\.google\.com|canva\.com|classroom\.google\.com/; // places where typing is work on the page, not a search box
const MAKES = /docs\.google\.com\/(?!forms)|docs\.google\.com$|canva\.com/;

// ---------- the facts ----------
const CLASSY = /\b[A-Z]\w+ (Class|class)\b|\bClass:|\bclass page\b/;
const ASKS = /\bdue\b|hand(ed)? in|homework|quiz on|\btonight\b|\bplease\b|\bpractise\b|\bbefore (mon|tues|wednes|thurs|fri)day|\b(for|on|by) (mon|tues|wednes|thurs|fri)day|\b(set|list|lesson|sheet) \d+/i;
const IN = /\b(handed|turned) in\b/i;
// A class or year on the page itself. "Third class" on the Titanic and "Code Club" do not count.
const NAMED = /\bClass: [A-Z]\w+|\b[A-Z][a-z]+ class\b|\bYear [1-7]\b|\bY[1-7]\b|\b[Yy]our teacher will see\b/;
const NOT_A_CLASS = /^(First|Second|Third|My|The|Our|This|Next|New|Dance|Ballet|Swim|Swimming|Gym|Art|Music|Karate|Drama|Yoga|Cookery|World|Working|Middle|Upper) class/;
const FAMILY = "nan|nana|nanny|gran|granny|grandma|grandad|grandpa|grandpas|mum|dad|uncle|auntie|aunt|cousin|brother|sister";
const GROUP = "cubs|brownies|beavers|scouts|rainbows|code club|gym club|club|birthday|party|wedding|members only|cake sale|bake sale";
const READER = new RegExp("\\b(?:(?:for|dear|love from|share with:?|with|bring:?|teams?:|all about|happy birthday) (?:my |our )?(?:" + FAMILY + ")|" + GROUP + ")\\b", "i");
const GAMEY = /\b(lives|lap \d|game over|play again|try again\?|new best|best \d+|best score|high score|score:? \d[\d,]*|level \d+|stage \d+|you win|you came|k\.o\.?|coins|garage|skins|finding players|choose your fighter|new hat|hat shop|play free|free games)\b/gi;
const SUMS = /\d+ ?[x+×÷*-] ?\d+ ?=|question \d+|word \d+ of|correct!?|not quite/i; // practice, so its score is not a game score
const BUILDS = /when flag|costumes|variable|see inside|on shake|level maker|if .* then/i;
const ADULT = /parent or carer|carer name|parental consent/i;

export function card(raw: any): Card {
  const s = read(raw);
  const facts: Fact[] = [];
  const same = (m: Minute) => s.minutes.filter((x) => pageOf(x) === pageOf(m));
  const pages = [...new Map(s.minutes.map((m) => [pageOf(m), m])).values()].map(same);
  const isClass = (m: Minute) => m.site === "classroom.google.com" || CLASSY.test(m.title + " . " + m.words);

  // 1. A class page was on screen, and it asked for something.
  const asks = s.minutes.filter((m) => isClass(m) && !MAKES.test(m.site) && ASKS.test(m.title + " . " + m.words));
  for (const p of new Map(asks.map((m) => [pageOf(m), m])).values()) {
    if (same(p).some((m) => IN.test(m.words))) continue; // said once, below
    const ms = asks.filter((m) => pageOf(m) === pageOf(p));
    facts.push({ side: "for", kind: "class-page", line: "Class page on screen: \"" + short(p.title) + "\"", open: [p.time], quotes: [{ time: p.time, text: p.title }], covers: mins(ms) });
  }

  // 2. A page shares words with something that was set, by a parent's note or by the class page above.
  const tasks = [
    ...s.set.map((t) => ({ text: t.text, keys: keywords(t.text), from: "the set task", open: [] as string[], done: t.done, page: "" })),
    ...asks.map((m) => ({ text: m.words, keys: keywords(m.words), from: "the class page", open: [m.time], done: false, page: pageOf(m) })),
  ];
  const handed = s.minutes.filter((m) => IN.test(m.words) && isClass(m));
  const fits = new Map<string, Fact>();
  for (const page of pages) {
    const first = page[0];
    if (asks.includes(first)) continue;
    for (const t of tasks) {
      if (t.page === pageOf(first)) continue;
      // The name of the site is not a match: every shop and game on it would share it.
      const site = first.site.toLowerCase().replace(/[^a-z]/g, "");
      const shares = (k: string) => t.keys.has(k) && !site.includes(k);
      const inTitle = [...keywords(first.title)].filter(([k]) => shares(k));
      const hits = new Map(inTitle.map(([k, w]) => [k, { w, m: first }]));
      for (const m of page) for (const [k, w] of keywords(m.words)) if (shares(k) && !hits.has(k)) hits.set(k, { w, m });
      if (!inTitle.length && hits.size < 2) continue;
      const typed = page.some((m) => m.typing && (WORKS.test(m.site) || SUMS.test(m.words) || BUILDS.test(m.words)));
      // Sharing a subject alone was right about half the time when counted, so it is not a fact on the card.
      // It needs work on the page, or a page opened straight from the class page.
      const before = s.minutes[s.minutes.indexOf(first) - 1];
      const opened = !!before && isClass(before) && at(first.time) - at(before.time) <= 2;
      // The page is the very thing that was named: a book, a clip or a sheet with a name of three words or more.
      const name = first.title.replace(/ (-|\|) [^-|]*$/, "").trim();
      const named = words(name).length > 2 && t.text.toLowerCase().includes(name.toLowerCase());
      if (!t.done && !typed && !opened && !named) continue;
      const [a, b] = [...hits.values()];
      const said = "\"" + a.w + "\"" + (b ? " and \"" + b.w + "\"" : "");
      const quotes = [a, b].filter(Boolean).map((h) => ({ time: h.m.time, text: h.w }));
      const open = [...new Set([...t.open, ...quotes.map((q) => q.time)])];
      const gone = handed.find((h) => h.time < first.time && [...keywords(h.title + " " + h.words)].some(([k]) => t.keys.has(k)));
      if (gone && !t.done) {
        const w = gone.words.match(IN)![0];
        facts.push({ side: "against", kind: "task-done", line: "\"" + short(first.title) + "\" was opened after the class page said \"" + w + "\"", open: [gone.time, first.time], quotes: [{ time: gone.time, text: w }], covers: mins(page) });
        break;
      }
      if (t.done) {
        facts.push({ side: "against", kind: "task-done", line: "Matches a set task, " + said + ", already noted as finished", open, quotes, covers: mins(page) });
        continue;
      }
      const f: Fact = { side: "for", kind: typed || named ? "set-task" : "opened-from", line: "\"" + short(first.title) + "\" and " + t.from + " both say " + said, open, quotes, covers: mins(page) };
      if (!fits.has(pageOf(first))) { fits.set(pageOf(first), f); facts.push(f); }
    }
  }

  // 3. Handed in, and the picture caught it.
  for (const m of handed.slice(0, 2)) {
    const back = pages.filter((p) => MAKES.test(p[0].site) && p[0].time < m.time && [...keywords(p[0].title)].some(([k]) => keywords(m.title + " " + m.words).has(k))).flat();
    const word = m.words.match(IN)![0];
    facts.push({ side: "for", kind: "handed-in", line: "Class page says \"" + word + "\" at " + m.time, open: [m.time], quotes: [{ time: m.time, text: word }], covers: [...new Set([...mins(back.filter((x) => x.time <= m.time)), m.time])] });
  }

  // 3b. Something being made names a class. It says where the page came from, not why it is open now.
  for (const page of pages) {
    if (!MAKES.test(page[0].site) || page[0].site.includes(" + ") || fits.has(pageOf(page[0]))) continue;
    const m = page.find((x) => { const w = (x.title + " . " + x.words).match(NAMED); return w && !NOT_A_CLASS.test(w[0]); });
    if (!m) continue;
    const q = (m.title + " . " + m.words).match(NAMED)![0];
    const f: Fact = { side: "for", kind: "names-class", line: "\"" + short(m.title) + "\" says \"" + q + "\"", open: [m.time], quotes: [{ time: m.time, text: q }], covers: mins(page) };
    fits.set(pageOf(m), f); facts.push(f);
  }

  // 4. The page names a reader or group that is not school.
  const others = new Map<string, Fact>();
  for (const page of pages) {
    if (page.some((m) => m.site === "classroom.google.com") || !(MAKES.test(page[0].site) || page.some((m) => m.typing) || READER.test(page[0].title))) continue;
    if (/youtube\.com|google\.[a-z.]+(\/search)?$/.test(page[0].site)) continue; // a video or search title is not addressed to anyone
    const m = page.find((x) => READER.test(x.title + " . " + x.words));
    if (!m) continue;
    const q = (m.title + " . " + m.words).match(READER)![0];
    const f: Fact = { side: "against", kind: "other-reader", line: "\"" + short(m.title) + "\" says \"" + q + "\"", open: [m.time], quotes: [{ time: m.time, text: q }], covers: mins(page) };
    others.set(pageOf(m), f); facts.push(f);
  }

  // 5. Something looked up was then written into a page that fits school work, so the look-up fits too.
  // The other way round was counted and was wrong more often than right, so it is never said.
  const used = new Map<string, { side: Side; into: string; hits: { m: Minute; w: string; x: Minute; w2: string }[]; covers: string[] }>();
  for (const look of pages) {
    if (MAKES.test(look[0].site) || asks.includes(look[0])) continue;
    const hit = look.flatMap((m) => [...keywords(m.words)].map(([k, w]) => ({ m, k, w }))).flatMap(({ m, k, w }) => {
      if (w.length < 6 || look[0].site.toLowerCase().replace(/[^a-z]/g, "").includes(k)) return [];
      const x = s.minutes.find((y) => y.typing && MAKES.test(y.site) && y.time > m.time && keywords(y.words).has(k));
      const known = s.minutes.some((y) => MAKES.test(y.site) && y.time < m.time && keywords(y.title + " " + y.words).has(k));
      const parent = x && !others.has(pageOf(x)) && fits.get(pageOf(x));
      return x && parent && !known ? [{ m, w, x, w2: keywords(x.words).get(k)!, side: parent.side }] : [];
    })[0];
    if (!hit) continue;
    const key = pageOf(hit.x);
    if (!used.has(key)) used.set(key, { side: hit.side, into: hit.x.title, hits: [], covers: [] });
    used.get(key)!.hits.push(hit); used.get(key)!.covers.push(...mins(look));
  }
  for (const u of used.values()) {
    const n = u.hits.length;
    facts.push({
      side: u.side, kind: "used-in",
      line: "\"" + u.hits[0].w + "\" was seen here, then typed into \"" + short(u.into) + "\"" + (n > 1 ? ". " + (n - 1) + " more like it" : ""),
      open: [...new Set(u.hits.flatMap((h) => [h.m.time, h.x.time]))].sort(),
      quotes: u.hits.flatMap((h) => [{ time: h.m.time, text: h.w }, { time: h.x.time, text: h.w2 }]),
      covers: [...new Set(u.covers)].sort(),
    });
  }

  // 6. Game counters on screen. Two different ones, and not a sums page or something being built.
  for (const page of pages) {
    const text = page.map((m) => m.title + " . " + m.words).join(" . ");
    if (MAKES.test(page[0].site) || /youtube\.com|google\.[a-z.]+\/search/.test(page[0].site) || SUMS.test(text) || BUILDS.test(text)) continue;
    const seen = new Map<string, { m: Minute; w: string }>();
    for (const m of page) for (const w of (m.title + " . " + m.words).match(GAMEY) ?? []) {
      const k = w.toLowerCase().replace(/[\d,]+/g, "").trim();
      if (!seen.has(k)) seen.set(k, { m, w });
    }
    if (seen.size < 2) continue;
    const [a, b] = [...seen.values()];
    facts.push({ side: "against", kind: "game", line: "Game counters on \"" + short(page[0].title) + "\": \"" + a.w + "\", \"" + b.w + "\"", open: [...new Set([a.m.time, b.m.time])], quotes: [a, b].map((x) => ({ time: x.m.time, text: x.w })), covers: mins(page) });
  }

  // 7. A form for a grown-up.
  for (const page of pages) {
    const m = page.find((x) => ADULT.test(x.words));
    if (m) facts.push({ side: "against", kind: "grown-up-form", line: "The form asks for \"" + m.words.match(ADULT)![0] + "\"", open: [m.time], quotes: [{ time: m.time, text: m.words.match(ADULT)![0] }], covers: mins(page) });
  }

  // The same fixed order on every card, then by time. Never counted up: a tally would be a verdict.
  facts.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || a.covers[0].localeCompare(b.covers[0]));
  return { id: s.id, when: s.when, set: s.set.map((t) => t.text), said: s.said, facts, gap: s.gaps ? GAP : null };
}

// ---------- what a parent, or the child, sees ----------
const at = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
export function ranges(times: string[]): string {
  const out: string[][] = [];
  for (const t of times) { const l = out.at(-1); l && at(t) - at(l.at(-1)!) === 1 ? l.push(t) : out.push([t]); }
  return out.map((r) => (r.length > 1 ? r[0] + " to " + r.at(-1) : r[0])).join(", ");
}
export function show(c: Card): string {
  const side = (s: Side, head: string) => {
    const f = c.facts.filter((x) => x.side === s);
    if (!f.length) return [];
    return [head, ...f.slice(0, 2).map((x) => "  - " + x.line + ".\n    " + ranges(x.covers) + "  [see " + x.open.join(", ") + "]"), ...(f.length > 2 ? ["  [" + (f.length - 2) + " more]"] : [])];
  };
  return [
    c.when + "  (" + c.id + ")",
    "Set: " + (c.set.join(" / ") || "we don't know of anything set"),
    "They said: " + (c.said.join(" / ") || "not asked"),
    ...side("for", "Fits school work"),
    ...side("against", "Fits something else"),
    ...(c.facts.length ? [] : ["The computer has nothing to add. That is ordinary."]),
    ...(c.facts.length && !c.facts.some((f) => f.side === "for") ? [UNSEEN] : []), // never leave one side standing alone
    ...(c.gap ? [c.gap] : []),
    "[School]  [Something else]  [Leave it]",
  ].join("\n");
}

if (import.meta.main) {
  const [file, ...rest] = process.argv.slice(2);
  if (!file) { console.error("node card.ts <sessions.json> [--json] [session id]"); process.exit(1); }
  const id = rest.find((a) => a !== "--json");
  const data = JSON.parse(readFileSync(file, "utf8"));
  const cards = arr(Array.isArray(data) ? data : data.sessions ?? data).filter((s) => !id || s.id === id).map(card);
  console.log(rest.includes("--json") ? JSON.stringify(cards, null, 1) : cards.map(show).join("\n\n"));
}
