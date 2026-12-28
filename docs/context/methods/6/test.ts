// Small checks of the promises. node test.ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FACTS, START, fit, judge, readSession, rowsFrom } from "./score.ts";
const named = JSON.parse(readFileSync(new URL("points.json", import.meta.url), "utf8")).points; const NOW = FACTS.map((f) => named[f.name]);
const min = (time: string, title: string, words: string, site = "docs.google.com/document") => ({ time, site, title, words, typing: true });
const doc = (t: string) => min(t, "Volcano report", "Volcano report. magma and crater");
const make = (minutes: any[], more = {}) => readSession({ id: "t", known_assignments: ["Volcano report, magma and crater"], minutes, ...more });

const gap = judge(make([doc("16:00"), doc("16:01"), doc("16:05")]), NOW);
assert.deepEqual(gap.map((a) => [a.from, a.to, a.answer]), [["16:00", "16:01", "school"], ["16:05", "16:05", "school"]], "never covers a missing minute");
assert.equal(judge(make([doc("23:59"), doc("00:00")]), NOW).length, 1, "midnight is not a gap");
assert.equal(judge(make([min("16:00", "No picture", "")]), START)[0].answer, "cannot tell", "no picture");
assert.equal(judge(make([min("16:00", "Funny cats", "play again", "youtube.com")], { child_said: "it's for school, homework" }), START.map((v) => Math.abs(v) * 9))[0].answer, "cannot tell", "saying so is not enough alone, whatever the points");
for (const odd of [{}, null, { minutes: "x" }, { minutes: [{ time: "16:00" }] }]) assert.ok(judge(readSession(odd), START).every((a) => a.answer === "cannot tell"), "odd records");

const s = make([doc("16:00"), min("16:01", "Goal!", "level 3", "game.example")]);
assert.deepEqual(rowsFrom(s, "16:00", "16:01", "both"), []); assert.deepEqual(rowsFrom(s, "16:00", "16:01", "dont-know"), []);
const yes = rowsFrom(s, "16:00", "16:00", "yes"), no = rowsFrom(s, "16:01", "16:01", "no");
assert.equal(rowsFrom(s, "16:00", "16:01", "yes").reduce((a, r) => a + r.weight, 0), 1, "one tap, one vote");
assert.deepEqual(Object.keys(yes[0]).sort(), ["weight", "x", "y"], "no words, page or child kept");
assert.deepEqual(fit([], START), START, "no answers, no change");
assert.deepEqual(fit([...yes, ...no].slice(0, 1), START), fit(yes, START), "deleting a row undoes it");
const w = fit(Array(200).fill(no[0]).concat(Array(200).fill({ ...yes[0], y: 0 })), START);
FACTS.forEach((f, i) => { if (i) assert.ok(w[i] * f.start >= 0, f.name + " changed sides"); });
console.log("all checks passed");
