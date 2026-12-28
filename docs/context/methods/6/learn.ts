// Learn points from parents' answers.
// node learn.ts from-files <context folder> > points.json              the made-up odd files
// node learn.ts row <sessions.json> <id> <from> <to> <answer>           turns one tap into rows. answer: yes, no, both or dont-know
// node learn.ts from-answers <rows.json> > points-ours.json             a family's own answers, starting from points.json
// rows.json is a list of those rows: [{ "x": [1,0,1,...], "y": 1, "weight": 0.5 }]. Do not write over points.json: it is the starting place.
// Undo is: delete the rows and run this again. The same rows always give the same points.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FACTS, START, fit, readSession, rowsFrom, type Row } from "./score.ts";
import { load, rowsFor } from "./check.ts";

const [how, path, id, a, b, answer] = process.argv.slice(2);
let from = START; let rows: Row[] = []; let made = "";
const usage = (): never => { console.error("usage: node learn.ts from-files <folder> | row <sessions.json> <id> <from> <to> <yes|no|both|dont-know> | from-answers <rows.json>"); process.exit(2); };
if (!path) usage();
if (how === "row") {
  if (!["yes", "no", "both", "dont-know"].includes(answer)) usage();
  const raw = JSON.parse(readFileSync(path, "utf8"));
  const one = (Array.isArray(raw) ? raw : raw.sessions ?? []).find((s: any) => String(s.id) === id);
  if (!one) { console.error("no session " + id); process.exit(2); }
  console.log(JSON.stringify(rowsFrom(readSession(one), a, b, answer))); process.exit(0);
} else if (how === "from-files") {
  const each = load(path, 1, 39).flatMap((m) => m.truth.map((t) => rowsFor(m, t))).filter((r) => r.length);
  rows = each.flat(); made = each.length + " firm stretches in the odd-numbered made-up files";
} else if (how === "from-answers") {
  const named = JSON.parse(readFileSync(fileURLToPath(new URL("points.json", import.meta.url)), "utf8")).points;
  from = FACTS.map((f) => named[f.name]);
  for (const r of JSON.parse(readFileSync(path, "utf8"))) {
    if (!Array.isArray(r.x) || r.x.length !== FACTS.length || r.x.some((v: unknown) => v !== 0 && v !== 1) || (r.y !== 0 && r.y !== 1) || !(r.weight > 0 && r.weight <= 1)) throw new Error("bad row");
    rows.push({ x: r.x, y: r.y, weight: r.weight });
  }
  made = Math.round(rows.reduce((n, r) => n + r.weight, 0)) + " parent answers";
} else usage();
const w = fit(rows, from);
console.log(JSON.stringify({ learnt_from: made, points: Object.fromEntries(FACTS.map((f, i) => [f.name, Number(w[i].toFixed(3))])) }, null, 1));
