// Judge any sessions file. It opens the sessions and the points, and nothing else.
// node judge.ts <sessions.json> [points.json] > answers.json
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { FACTS, readSession, judge, type Answer } from "./score.ts";

const [file, points = fileURLToPath(new URL("points.json", import.meta.url))] = process.argv.slice(2);
if (!file) { console.error("usage: node judge.ts <sessions.json> [points.json]"); process.exit(2); }
const named = JSON.parse(readFileSync(points, "utf8")).points as Record<string, number>;
const w = FACTS.map((f) => { const v = named[f.name]; if (typeof v !== "number" || !Number.isFinite(v)) throw new Error("no points for " + f.name); return v; });
const raw = JSON.parse(readFileSync(file, "utf8"));
const answers: Answer[] = [];
for (const one of Array.isArray(raw) ? raw : raw.sessions ?? []) answers.push(...judge(readSession(one), w));
console.log(JSON.stringify({ judge: "method 6, small score", answers }, null, 1));
