// A small score for "does this look like work that school set?".
// No packages, no network, no pictures read: only page names, visible words, times and what was set.
// It can say "school" or "cannot tell". It has no way to say "not school".

export type Minute = { time: string; site: string; title: string; words: string; typing: boolean };
export type Session = { id: string; minutes: Minute[]; tasks: { text: string; done: boolean }[]; said: string };
export type Piece = { from: string; to: string; minutes: number; times: string[]; x: number[]; blank: boolean; title: string; site: string };
export type Answer = { id: string; from: string; to: string; answer: "school" | "cannot tell"; reason: string };
export type Row = { x: number[]; y: 0 | 1; weight: number };

// Name, starting points, and the words a parent sees. The starting points were set by hand.
export const FACTS: { name: string; start: number; say: string }[] = [
  { name: "always", start: -2, say: "" },
  { name: "task-strong", start: 3, say: "Several words here match work that was set" },
  { name: "task-weak", start: 1, say: "One word here matches work that was set" },
  { name: "class-page-task", start: 2.5, say: "It matches a task shown on a class page this sitting" },
  { name: "school-page", start: 2.5, say: "This is a class or school page with a task on it" },
  { name: "opened-next", start: 1, say: "It was opened straight from a class page" },
  { name: "sheet-wording", start: 2, say: "It has the wording of a handed-out sheet" },
  { name: "feeds-task", start: 2, say: "It sits beside, and shares words with, a page that matches set work" },
  { name: "went-back", start: 0.5, say: "They came back to this same page" },
  { name: "making", start: 0.3, say: "They were writing or making here" },
  { name: "practice", start: 1, say: "It is a practice question or word list" },
  { name: "child-says", start: 1, say: "They said it was for school" },
  { name: "after-hand-in", start: -2, say: "" },
  { name: "game-wording", start: -1.5, say: "" },
  { name: "ran-on", start: -1.5, say: "" },
  { name: "other-purpose", start: -2, say: "" },
  { name: "child-says-other", start: -2, say: "" },
  { name: "chat", start: -1, say: "" },
];
export const START = FACTS.map((f) => f.start);
const at = (name: string) => FACTS.findIndex((f) => f.name === name);
// At least one of these must be there before the score may speak, however many points there are.
const STRONG = ["task-strong", "class-page-task", "school-page", "sheet-wording", "feeds-task"].map(at);
export const SURE = 0.8;

const str = (v: unknown): string =>
  typeof v === "string" ? v : Array.isArray(v) ? v.map(str).join(" ") : v && typeof v === "object" ? str((v as any).said ?? (v as any).words ?? "") : "";

/** Accepts any of the session shapes seen so far. An unknown shape gives an empty field, never an error. */
export function readSession(raw: any): Session {
  const minutes = (Array.isArray(raw?.minutes) ? raw.minutes : [])
    .filter((m: any) => typeof m?.time === "string")
    .map((m: any) => ({ time: m.time, site: str(m.site).toLowerCase().replace(/^www\./, ""), title: str(m.title), words: str(m.words), typing: m.typing === true }));
  const tasks = (Array.isArray(raw?.known_assignments) ? raw.known_assignments : []).map((a: any) => {
    const status = typeof a === "object" && a ? str(a.status) : "";
    return { text: typeof a === "string" ? a : str(a?.title ?? a?.text ?? a?.name), done: /^(returned|handed in|turned in|done|marked done|complete)/i.test(status) };
  });
  return { id: String(raw?.id ?? ""), minutes, tasks, said: str(raw?.child_said_if_asked ?? raw?.child_said) };
}

const DULL = new Set(("a an and are as at be been by can do does due for from get go had has have how i in into is it its just like made make me my new no not of on one or our out page play say set show so some tell than that the their them then there they thing this those to up use was we were what when which who why will with you your " +
  "monday tuesday wednesday thursday friday saturday sunday week night day morning today tomorrow class year school homework teacher task work term first last next back finish choose any each every all more most two three four five six seven eight nine ten minutes page hand handed list test check " +
  "google docs slides sheets search youtube results images document presentation untitled video watch home share visit save question answer best find add name word words write writing number time").split(" "));
export function stems(text: string): Set<string> {
  const out = new Set<string>();
  for (const w of text.toLowerCase().match(/[a-z]{3,}/g) ?? []) {
    if (DULL.has(w)) continue;
    const s = w.replace(/(ies)$/, "y").replace(/(ings?|ed|es|s)$/, "").slice(0, 7);
    if (s.length >= 3 && !DULL.has(s)) out.add(s);
  }
  return out;
}
const shared = (a: Set<string>, b: Set<string>) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n; };

const SCHOOL_SITE = /classroom\.google|class-?page|classnest|seesaw|home-?learning|purplemash/;
const TASK_WORDS = /\bdue\b|hand(ed)? in|turn(ed)? in|assigned|homework|\btask\b|before (monday|tuesday|wednesday|thursday|friday)|please (watch|read|finish|do|bring)|tonight|this week|\b(watch|read|finish|learn|pick|choose|make|jot|know about|practise|revise|complete|colour|quiz on)\b/i;
const SHEET = /in your own words|full sentence|from your teacher|class code|set by (miss|mrs?|your)|have i got:|grown-?up sign|look,? (say,? )?cover|\bclass,? list \d|remember to|write (one|two|three|four|five|six|\d+) (facts?|sentences?|things?|reasons?)|\bname:|\bclass:|tick (when|if) done|success criteria|learning (objective|intention)|\bwalt\b|\byear [1-6]\b|\bks[12]\b|your teacher|show your working|worksheet|fact file\b.*\bname\b|(^|\s)[1-9][.)]? (what|why|how|who|when|where) /i;
const HAND_IN = /handed in|turned in|\bunsubmit\b|marked as done|hand in\. (link|file) added|well done.*handed/i;
const PRACTICE = /question \d+ of \d+|\d+ ?[x×+÷−-] ?\d+ ?=|\bspellings?\b|times tables?|fractions?|lesson \d+|phonics|\d+ of \d+ (right|correct)/i;
const GAME = /\blevel \d+|\bcoins?\b|\blives\b|\bskins?\b|\bshop\b|\bcrates?\b|high score|new best|play again|game over|\bgarage\b|\bspin\b|prize|\blap \d|\bboss\b|leaderboard|tap to|swipe|download\. more like|\bpranks?\b|funn(y|iest)|\bfails?\b/i;
const OTHER = /\bclub\b|\bcubs\b|scouts?|brownies|beavers|birthday|\bparty\b|\bnan'?s?\b|grand(ad|ma|pa)|wish ?list|top (five|ten)|\bmembers only\b|cake sale|bake sale|for sale|basket|checkout/i;
const CHAT = /chat|meet\.google|messages?\./;
const VIDEO = /youtube\.|vidnook|iplayer|\bvideo\b/;
const SAYS_SCHOOL = /homework|for school|\bmiss\b|\bsir\b|teacher|have to|had to|got to|topic|\bmaths\b|spellings?|my (reading|report|project|sheet|words|poster)|(for|due|on) (monday|tuesday|wednesday|thursday|friday)|quiz tomorrow|test/i;
const SAYS_OTHER = /not homework|just mine|for (fun|club|cubs|nan|grandad|mum|dad)|\bclub\b|birthday|party|\bshopping\b|playing (a|the) |just (watching|looking)|it's just a/i;
const BLANK = /no picture|not recorded|lock(ed)? screen|screen locked|^\s*$|new ?tab|^desktop$/i;

/** Cut the sitting into pieces: the same page, minute after minute. */
const kept = new WeakMap<Session, Piece[]>();
export function pieces(s: Session): Piece[] {
  const old = kept.get(s); if (old) return old;
  const made = cut(s); kept.set(s, made); return made;
}
function cut(s: Session): Piece[] {
  const raw: { ms: Minute[]; text: string; bag: Set<string>; blank: boolean }[] = [];
  let last: Minute | undefined;
  for (const m of s.minutes) {
    const same = last && last.site === m.site && last.title === m.title;
    if (same) raw[raw.length - 1].ms.push(m);
    else raw.push({ ms: [m], text: "", bag: new Set(), blank: BLANK.test(m.site) || (!m.words && !m.title) || /no picture|picture missing/i.test(m.title + m.words) });
    last = m;
  }
  for (const p of raw) { p.text = p.ms[0].title + " . " + p.ms.map((m) => m.words).join(" . "); p.bag = stems(p.text); }
  // What is seen once on a page is remembered for that page all sitting, so a heading seen at the start still counts at the end.
  const page = (m: Minute) => m.site + "\n" + m.title;
  const whole = new Map<string, { text: string; bag: Set<string> }>();
  for (const p of raw) { const k = page(p.ms[0]); const old = whole.get(k); const text = (old ? old.text + " . " : "") + p.text; whole.set(k, { text, bag: stems(text) }); }

  const open = s.tasks.filter((t) => !t.done).map((t) => stems(t.text));
  const said = stems(s.said);
  const board: Set<string>[] = [];
  let sinceBoard = 99;
  let handedIn = false;
  const out: Piece[] = [];
  const own: boolean[] = []; // carries its own task evidence
  raw.forEach((p, i) => {
    const x = FACTS.map(() => 0); x[0] = 1;
    const on = (n: string, yes: boolean) => { if (yes) x[at(n)] = 1; };
    const { site, title } = p.ms[0];
    const w = whole.get(page(p.ms[0]))!;
    const best = Math.max(0, ...open.map((t) => shared(t, w.bag)));
    const small = open.some((t) => t.size <= 2 && t.size > 0 && shared(t, w.bag) === t.size);
    on("task-strong", best >= 2 || small);
    on("task-weak", best === 1 && !small);
    const isBoard = SCHOOL_SITE.test(site);
    on("class-page-task", !isBoard && board.some((b) => shared(b, w.bag) >= 1));
    on("opened-next", !isBoard && sinceBoard <= 1);
    on("school-page", isBoard && TASK_WORDS.test(p.text));
    on("sheet-wording", !isBoard && SHEET.test(w.text));
    on("went-back", raw.filter((q) => q.ms[0].title === title && q.ms[0].site === site).length > 1);
    on("making", p.ms.filter((m) => m.typing).length * 2 >= p.ms.length);
    on("practice", PRACTICE.test(p.text));
    on("after-hand-in", handedIn && !isBoard && best === 0);
    on("game-wording", GAME.test(p.text));
    const before = raw[i - 1]?.ms[0];
    on("ran-on", !!before && VIDEO.test(site) && VIDEO.test(before.site) && !before.title.includes("- YouTube") && !p.ms[0].typing);
    on("other-purpose", OTHER.test(p.text));
    on("chat", CHAT.test(site));
    // The child's words count only for the pages they fit, or for everything when they name no topic.
    const fits = said.size === 0 || shared(said, p.bag) > 0;
    on("child-says", fits && SAYS_SCHOOL.test(s.said) && !SAYS_OTHER.test(s.said));
    on("child-says-other", SAYS_OTHER.test(s.said) && fits);
    if (isBoard && TASK_WORDS.test(p.text)) { board.push(p.bag); sinceBoard = 0; } else if (!p.blank) sinceBoard++;
    if (HAND_IN.test(p.text)) handedIn = true;
    own[i] = !!(x[at("task-strong")] || x[at("class-page-task")] || x[at("sheet-wording")]);
    out.push({ from: p.ms[0].time, to: p.ms[p.ms.length - 1].time, minutes: p.ms.length, times: p.ms.map((m) => m.time), x, blank: p.blank, title, site });
  });
  raw.forEach((p, i) => {
    if (own[i]) return;
    for (let j = Math.max(0, i - 3); j <= Math.min(raw.length - 1, i + 3); j++)
      if (j !== i && own[j] && shared(whole.get(page(raw[j].ms[0]))!.bag, p.bag) >= 1) out[i].x[at("feeds-task")] = 1;
  });
  return out;
}

export const points = (w: number[], x: number[]) => x.reduce((a, v, i) => a + v * w[i], 0);
export const chance = (z: number) => 1 / (1 + Math.exp(-z));

/** Start from "from" and move only as far as the answers push. "hold" is how hard the start pulls back.
 *  A fact may shrink to nothing but can never change sides. */
export function fit(rows: Row[], from: number[], hold = 1, keepSides = true): number[] {
  const w = [...from];
  for (let step = 0; step < 1500; step++) {
    const g = w.map((v, i) => hold * (v - from[i]));
    for (const r of rows) { const e = (chance(points(w, r.x)) - r.y) * r.weight; for (let i = 0; i < w.length; i++) g[i] += e * r.x[i]; }
    const rate = 1 / (hold + rows.reduce((a, r) => a + r.weight, 0));
    for (let i = 0; i < w.length; i++) {
      w[i] -= rate * g[i];
      if (keepSides && i > 0 && w[i] * from[i] < 0) w[i] = 0;
    }
  }
  return w;
}

const clock = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };

/** Each page run is scored on its own facts. Blending in its neighbours' points was tried and made it worse. */
export function judge(s: Session, w: number[], sure = SURE): Answer[] {
  const out: Answer[] = [];
  let run: { ps: Set<Piece>; school: boolean; from: string; to: string } | undefined;
  const close = () => {
    if (!run) return;
    let reason = "Nothing here that we know was set";
    if (run.school) {
      let bestI = STRONG[0], best = -Infinity;
      for (const i of STRONG) { let v = 0, seen = false; for (const p of run.ps) if (p.x[i]) { v += w[i] * p.minutes; seen = true; } if (seen && v > best) { best = v; bestI = i; } }
      reason = FACTS[bestI].say;
    }
    out.push({ id: s.id, from: run.from, to: run.to, answer: run.school ? "school" : "cannot tell", reason });
    run = undefined;
  };
  for (const p of pieces(s)) {
    const school = !p.blank && STRONG.some((k) => p.x[k]) && chance(points(w, p.x)) >= sure;
    for (const t of p.times) {
      // An answer never covers a minute that is missing from the record.
      if (run && (run.school !== school || (clock(t) - clock(run.to) + 1440) % 1440 > 1)) close();
      if (run) { run.ps.add(p); run.to = t; } else run = { ps: new Set([p]), school, from: t, to: t };
    }
  }
  close();
  return out;
}

/** What one parent answer about one stretch teaches: one vote, shared out by minutes. Keeps noughts and ones only, no words, page names or child.
 *  "both" and "dont-know" teach nothing. */
export function rowsFrom(s: Session, from: string, to: string, answer: string): Row[] {
  if (answer !== "yes" && answer !== "no") return [];
  const ps = pieces(s).filter((p) => !p.blank).map((p) => ({ x: p.x, n: p.times.filter((t) => t >= from && t <= to).length })).filter((p) => p.n);
  const total = ps.reduce((a, p) => a + p.n, 0);
  return ps.map((p) => ({ x: p.x, y: answer === "yes" ? 1 : 0, weight: p.n / total }));
}
