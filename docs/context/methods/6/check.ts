// Marks the score against made-up sessions. Whole files are held out, never single stretches.
// node check.ts <context folder> [first] [last] [detail]    Odd-numbered files only.
import { readFileSync, existsSync } from "node:fs";
import { FACTS, START, SURE, readSession, pieces, fit, judge, points, rowsFrom, type Session, type Row, type Answer } from "./score.ts";

export type Truth = { from: string; to: string; label: string; also: string[] };
export type Marked = { file: number; s: Session; truth: Truth[] };
const LABELS = ["school", "own interest", "worthwhile other", "play", "truly unclear"];

export function load(folder: string, first: number, last: number): Marked[] {
  const out: Marked[] = [];
  for (let n = first; n <= last; n++) {
    if (n % 2 === 0) continue;
    const a = folder + "/sessions/" + n + ".json", b = folder + "/truth/" + n + ".json";
    if (!existsSync(a) || !existsSync(b)) continue;
    const t = JSON.parse(readFileSync(b, "utf8")); const list = Array.isArray(t) ? t : t.sessions;
    for (const raw of JSON.parse(readFileSync(a, "utf8"))) {
      const s = readSession(raw); const k = list.find((q: any) => q.id === s.id);
      if (!k) throw new Error("no answer key for " + s.id);
      const truth = k.stretches.map((x: any) => {
        const label = x.label ?? x.truth;
        if (!LABELS.includes(label)) throw new Error("unknown label in " + s.id);
        return { from: x.from, to: x.to, label, also: x.also_acceptable ?? x.also_fair ?? [] };
      });
      out.push({ file: n, s, truth });
    }
  }
  return out;
}

/** What one parent answer about one stretch teaches. "Don't know" (truly unclear) teaches nothing. */
export const rowsFor = (m: Marked, t: Truth): Row[] =>
  t.label === "truly unclear" ? [] : rowsFrom(m.s, t.from, t.to, t.label === "school" ? "yes" : "no");

type Tally = { school: number; found: number; said: number; right: number; onPlay: number; onOwn: number; onOther: number; onUnclear: number; fair: number; mSchool: number; mSaid: number; mRight: number; mFound: number };
const zero = (): Tally => ({ school: 0, found: 0, said: 0, right: 0, onPlay: 0, onOwn: 0, onOther: 0, onUnclear: 0, fair: 0, mSchool: 0, mSaid: 0, mRight: 0, mFound: 0 });

export function mark(m: Marked, answers: Answer[], t: Tally, detail?: string[]) {
  for (const k of m.truth) {
    let yes = 0, all = 0;
    for (const q of m.s.minutes) if (q.time >= k.from && q.time <= k.to) { all++; if (answers.some((a) => a.answer === "school" && q.time >= a.from && q.time <= a.to)) yes++; }
    t.mSaid += yes; if (k.label === "school") { t.mSchool += all; t.mFound += yes; } if (k.label === "school" || k.also.includes("school")) t.mRight += yes;
    const spoke = all > 0 && yes * 2 > all;
    if (k.label === "school") { t.school++; if (spoke) t.found++; else detail?.push("missed " + m.s.id + " " + k.from + "-" + k.to); }
    if (!spoke) continue;
    t.said++;
    if (k.label === "school") { t.right++; continue; }
    if (k.also.includes("school")) { t.right++; t.fair++; continue; }
    detail?.push("WRONG " + k.label + " " + m.s.id + " " + k.from + "-" + k.to);
    if (k.label === "play") t.onPlay++; else if (k.label === "own interest") t.onOwn++; else if (k.label === "worthwhile other") t.onOther++; else t.onUnclear++;
  }
}
const pc = (a: number, b: number) => (b ? Math.round((100 * a) / b) + "%" : "none");
export const line = (name: string, t: Tally) =>
  name.padEnd(42) + " spoke " + String(t.said).padStart(4) + "  right " + pc(t.right, t.said).padStart(4) + "  found " + pc(t.found, t.school).padStart(4) + " of school  wrong on: play " + t.onPlay + ", own " + t.onOwn + ", other " + t.onOther + ", unclear " + t.onUnclear + "  by minute: right " + pc(t.mRight, t.mSaid) + ", found " + pc(t.mFound, t.mSchool);

/** The rule with no learning: a task that was set or shown on a class page is matched, or it is the class page. */
function plain(s: Session, extra: boolean): Answer[] {
  const n = (k: string) => FACTS.findIndex((f) => f.name === k);
  return pieces(s).map((p) => {
    const hit = p.x[n("task-strong")] || p.x[n("school-page")] || p.x[n("class-page-task")] || (extra && (p.x[n("sheet-wording")] || p.x[n("feeds-task")]));
    const ok = !p.blank && hit && !p.x[n("game-wording")] && !p.x[n("after-hand-in")];
    return { id: s.id, from: p.from, to: p.to, answer: ok ? "school" : "cannot tell", reason: "" } as Answer;
  });
}

function random(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

if (process.argv[1]?.endsWith("check.ts")) {
  const [folder, a = "1", b = "39", detail] = process.argv.slice(2);
  const all = load(folder, Number(a), Number(b)); const files = [...new Set(all.map((m) => m.file))];
  console.log(files.length + " files, " + all.length + " sessions, " + all.reduce((n, m) => n + m.truth.length, 0) + " stretches. Each file is judged by a score that never saw it.");
  const base = (f: (s: Session) => Answer[]) => { const t = zero(); for (const m of all) mark(m, f(m.s), t); return t; };
  console.log(line("plain rule, task or class page", base((s) => plain(s, false))));
  console.log(line("plain rule, plus sheet and neighbours", base((s) => plain(s, true))));
  const notes: string[] = [];
  { const t = zero(); for (const m of all) mark(m, judge(m.s, START), t, notes); console.log(line("score, hand-set points, no answers", t)); }
  const cut = files.filter((f) => f <= 29);
  const rows = new Map(files.map((f) => [f, all.filter((m) => m.file === f).flatMap((m) => m.truth.map((k) => rowsFor(m, k)).filter((r) => r.length))]));
  const learnt = new Map(files.map((f) => [f, fit(files.filter((g) => g !== f).flatMap((g) => rows.get(g)!.flat()), START)]));
  const lnotes: string[] = [];
  for (const sure of [0.6, 0.7, SURE, 0.9]) { const t = zero(); for (const m of all) mark(m, judge(m.s, learnt.get(m.file)!, sure), t, sure === SURE ? lnotes : undefined); console.log(line("score, all other files' answers, sure " + sure, t)); }
  { let ok = 0, n = 0, no = 0; for (const f of files) for (const r of rows.get(f)!) { const w = learnt.get(f)!; const z = r.reduce((q, p) => q + p.weight * points(w, p.x), 0); n++; if ((z > 0) === (r[0].y === 1)) ok++; if (r[0].y === 0) no++; } console.log("forced to pick a side on every firm stretch: right " + pc(ok, n) + ", always saying not school " + pc(no, n)); }
  if (cut.length < files.length) {
    const w = fit(cut.flatMap((f) => rows.get(f)!.flat()), START); const late = all.filter((m) => m.file > 29);
    console.log("Locked files 31 to 39: the word lists were written without reading them. They have been scored more than once since. " + late.length + " sessions, points from files 1 to 29.");
    const run = (name: string, f: (s: Session) => Answer[]) => { const t = zero(); for (const m of late) mark(m, f(m.s), t); console.log(line("  " + name, t)); };
    run("plain rule, task or class page", (s) => plain(s, false)); run("plain rule, plus sheet and neighbours", (s) => plain(s, true));
    run("hand-set points", (s) => judge(s, START)); run("learnt points", (s) => judge(s, w)); run("learnt points, sure 0.7", (s) => judge(s, w, 0.7));
  }
  if (detail === "detail" || detail === "full") { console.log(lnotes.join("\n")); console.log("fit on all: " + JSON.stringify(Object.fromEntries(fit([...rows.values()].flat(2), START).map((v, i) => [FACTS[i].name, Number(v.toFixed(2))])))); }
  if (detail === "curve" || detail === "full") {
    const r = random(7), tries = 12;
    for (const [name, from, hold, sides] of [["from hand-set points", START, 1, true], ["from nothing", START.map(() => 0), 0.3, false]] as const)
      for (const n of [4, 8, 16, 32, 64]) {
        const t = zero(); const each: number[] = [];
        for (let k = 0; k < tries; k++) for (const f of files) {
          const pool = files.filter((g) => g !== f).flatMap((g) => rows.get(g)!); const pick: Row[] = [];
          for (let j = 0; j < n; j++) pick.push(...pool[Math.floor(r() * pool.length)]);
          const w = fit(pick, from, hold, sides); const one = zero();
          for (const m of all) if (m.file === f) { const ans = judge(m.s, w); mark(m, ans, t); mark(m, ans, one); }
          each.push(one.right - 4 * (one.said - one.right));
        }
        for (const k of Object.keys(t) as (keyof Tally)[]) t[k] = Math.round(t[k] / tries);
        console.log(line(n + " answers, " + name, t));
      }
  }
}
