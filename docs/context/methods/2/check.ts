// Counts how the cards did against the answers, and checks the rules a card must never break.
// Run: node check.ts            odd files only (the ones this was built on)
//      node check.ts 21 23 25   chosen files
import { readFileSync } from "node:fs";
import { card, read, show, GAP, UNSEEN } from "./card.ts";
import type { Fact } from "./card.ts";

const root = new URL("../../", import.meta.url);
const load = (kind: string, n: string) => { const j = JSON.parse(readFileSync(new URL(kind + "/" + n + ".json", root), "utf8")); return Array.isArray(j) ? j : j.sessions; };
const args = process.argv.slice(2);
const files = args.length ? args : Array.from({ length: 20 }, (_, i) => String(2 * i + 1));
const bad: string[] = [];
const must = (ok: boolean, what: string) => { if (!ok) bad.push(what); };
const BANNED = /own interest|not school|probably|likely|maybe|seems|suspicious|verdict|%|childline|lid|idle|screen off/i;

type Row = { n: number; f: number; a: number; both: number; none: number };
const rows: Record<string, Row> = {};
const kinds: Record<string, { minutes: number; right: number; cards: number }> = {};
const misled: { id: string; label: string; from: string; n: number; line: string }[] = [];
const told = { yes: [0, 0], no: [0, 0] }; // school minutes, and how many had a fact for, with and without a set task noted
let cards = 0, silent = 0, lines = 0, maxWords = 0, shown = 0;

for (const n of files) {
  const truth = new Map(load("truth", n).map((t: any) => [t.id, t]));
  for (const raw of load("sessions", n)) {
    const c = card(raw), s = read(raw), byTime = new Map(s.minutes.map((m) => [m.time, m]));
    cards++; if (!c.facts.length) silent++; lines += c.facts.length;
    shown += Math.min(2, c.facts.filter((f) => f.side === "for").length) + Math.min(2, c.facts.filter((f) => f.side === "against").length);

    // rules
    for (const f of c.facts) {
      must(f.covers.length > 0 && [...f.covers, ...f.open].every((t) => byTime.has(t)), c.id + " cites a minute that is not there: " + f.line);
      for (const q of f.quotes) { const m = byTime.get(q.time); must(!!m && (m.title + " . " + m.words).includes(q.text), c.id + " quote not on the page: " + q.text); must(f.open.includes(q.time) , c.id + " quote not in an opened picture: " + q.text); }
      const w = f.line.split(/\s+/).length; maxWords = Math.max(maxWords, w); must(w <= 20, c.id + " too long: " + f.line);
      must(!BANNED.test(f.line.replace(/"[^"]*"/g, "")), c.id + " banned word: " + f.line);
    }
    must(c.gap === null || c.gap === GAP, c.id + " gap wording");
    must(!/\d+ (for|against)\b/.test(show(c)), c.id + " tally");
    must(!c.facts.length || c.facts.some((f) => f.side === "for") || show(c).includes(UNSEEN), c.id + " one side standing alone");
    // take the facts away: no task, no class page, so only a class named on the page itself may still speak for school
    const bare = { ...raw, known_assignments: [], minutes: raw.minutes.filter((m: any) => !c.facts.some((f) => (f.kind === "class-page" || f.kind === "handed-in") && f.open.includes(m.time)) && !/class/i.test(m.site + m.title + m.words)) };
    const left = card(bare).facts.filter((f) => f.side === "for").map((f) => f.kind);
    must(left.every((k) => k === "names-class" || k === "used-in") && (!left.length || left.includes("names-class")), c.id + " still says it fits with the task gone");

    // a help page must look exactly like a missing picture, on the card and in its data
    const mid = raw.minutes[Math.floor(raw.minutes.length / 2)]?.time;
    const swap = (put: any) => JSON.stringify(card({ ...raw, minutes: raw.minutes.map((m: any) => (m.time === mid ? { time: mid, typing: false, ...put } : m)) }));
    must(swap({ site: "childline.org.uk", title: "Childline", words: "Get support" }) === swap({ site: "", title: "", words: "" }), c.id + " a help page can be told from a gap");

    // against the answers
    for (const st of (truth.get(c.id) as any)?.stretches ?? []) {
      const label = st.label ?? st.truth, ok = new Set([label, ...[st.also_acceptable ?? [], st.also_fair ?? []].flat()]);
      const r = (rows[label] ??= { n: 0, f: 0, a: 0, both: 0, none: 0 });
      const hits: Record<string, { n: number; from: string }> = {};
      for (const m of s.minutes) {
        if (m.time < st.from || m.time > st.to) continue;
        const on = c.facts.filter((f) => f.covers.includes(m.time)), F = on.some((f) => f.side === "for"), A = on.some((f) => f.side === "against");
        r.n++; if (F && A) r.both++; else if (F) r.f++; else if (A) r.a++; else r.none++;
        if (label === "school") { const t = c.set.length ? told.yes : told.no; t[0]++; if (F) t[1]++; }
        for (const f of on) {
          const k = (kinds[f.side + " " + f.kind] ??= { minutes: 0, right: 0, cards: 0 });
          k.minutes++; if (f.side === "for" ? ok.has("school") : [...ok].some((x) => x !== "school" && x !== "truly unclear")) k.right++;
        }
        const wrong = F && !A && !ok.has("school") ? on.find((f) => f.side === "for") : A && !F && label === "school" ? on.find((f) => f.side === "against") : undefined;
        if (wrong) (hits[wrong.line] ??= { n: 0, from: m.time }).n++;
      }
      for (const [line, h] of Object.entries(hits)) misled.push({ id: c.id, label, from: h.from, n: h.n, line });
    }
    for (const k of new Set(c.facts.map((f: Fact) => f.side + " " + f.kind))) if (kinds[k]) kinds[k].cards++;
  }
}
// odd shapes must not throw
for (const x of [{}, { minutes: null }, { minutes: [{ time: "09:00" }], known_assignments: "Sums", child_said: null, no_picture: "x", searches: [{}] }, null]) card(x);

const pc = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0) + "%";
console.log("files " + files.join(" ") + "\ncards " + cards + ", with nothing to say " + silent + ", facts per card " + (lines / cards).toFixed(1) + ", shown before a tap " + (shown / cards).toFixed(1) + ", longest line " + maxWords + " words");
console.log("\nminutes by answer: only for / only against / both / nothing");
for (const [k, r] of Object.entries(rows)) console.log("  " + k.padEnd(17) + String(r.n).padStart(5) + "  " + [r.f, r.a, r.both, r.none].map((x) => pc(x, r.n).padStart(5)).join(""));
console.log("  school minutes with a fact for: task noted " + pc(told.yes[1], told.yes[0]) + " of " + told.yes[0] + ", none noted " + pc(told.no[1], told.no[0]) + " of " + told.no[0]);
console.log("\nfact: minutes covered, share pointing the right way (other fair answers count), cards");
for (const [k, r] of Object.entries(kinds).sort()) console.log("  " + k.padEnd(24) + String(r.minutes).padStart(5) + pc(r.right, r.minutes).padStart(6) + String(r.cards).padStart(5));
console.log("\npointed the wrong way, nothing on the other side (" + misled.reduce((a, m) => a + m.n, 0) + " minutes)");
for (const m of misled.sort((a, b) => b.n - a.n).slice(0, 25)) console.log("  " + m.id + " " + m.from + " " + m.n + " min, really " + m.label + ": " + m.line);
console.log("\nrules broken: " + bad.length); for (const b of bad.slice(0, 20)) console.log("  " + b);
process.exit(bad.length ? 1 : 0);
