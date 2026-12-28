// Marks judge.ts against truth files. node score.ts [--show] [--live] 1 3 5 ...
import { readFileSync } from "node:fs";
import { judge, judgeLive, type Label, type Session } from "./judge.ts";

const dir = new URL("../../", import.meta.url);
const load = (p: string) => { const x = JSON.parse(readFileSync(new URL(p, dir), "utf8")); return Array.isArray(x) ? x : x.sessions; };
const show = process.argv.includes("--show"), live = process.argv.includes("--live");
const nums = process.argv.slice(2).filter((a) => /^\d+$/.test(a));
const names: Label[] = ["school", "own interest", "worthwhile other", "play", "truly unclear"];
const table: Record<string, Record<string, number>> = {};
let all = 0, right = 0, fair = 0, school = 0, charged = 0, missed = 0, said = 0, saidWrong = 0, clear = 0, clearWrong = 0;
for (const n of nums) {
  let fa = 0, fr = 0;
  const truth = new Map(load("truth/" + n + ".json").map((t: any) => [t.id, t]));
  for (const s of load("sessions/" + n + ".json") as Session[]) {
    const r = (live ? judgeLive : judge)(s), t: any = truth.get(s.id);
    r.perMinute.forEach((m, i) => {
      const q = t.stretches.find((x: any) => m.time >= x.from && m.time <= x.to);
      if (!q) return;
      const want = q.label ?? q.truth, ok = [want, ...(q.also_acceptable ?? q.also_fair ?? [])];
      const good = ok.includes(m.label);
      all++; fa++; if (m.label === want) right++; if (good) { fair++; fr++; }
      (table[want] ??= {})[m.label] = (table[want][m.label] ?? 0) + 1;
      if (want === "school") { school++; if (!good) missed++; if (!good && m.label !== "truly unclear") charged++; }
      if (m.label === "school") { said++; if (!good) saidWrong++; }
      const c = r.stretches.find((x) => m.time >= x.from && m.time <= x.to);
      if (c?.sure === "clear") { clear++; if (!good) clearWrong++; }
      if (show && !good) console.log(s.id, m.time, "want", want, "got", m.label, "::", s.minutes[i].site, "|", s.minutes[i].title, "|", s.minutes[i].words.slice(0, 60), "=>", m.why);
    });
  }
  if (nums.length > 1) console.log("file", n, (100 * fr / fa).toFixed(0) + "%");
}
const pc = (a: number, b: number) => (100 * a / b).toFixed(1) + "%";
console.log("minutes", all, "| exactly right", pc(right, all), "| right or fair", pc(fair, all));
console.log("school minutes", school, "| not called school", pc(missed, school), "| called something else outright (the harmful mistake)", pc(charged, school));
console.log("called school", said, "| wrongly", pc(saidWrong, said), "|| called clear", clear, "| wrongly", clear ? pc(clearWrong, clear) : "-");
console.log("rows are the truth:", names.map((n) => n.slice(0, 8)).join(" "));
for (const w of names) console.log(w.padEnd(17), names.map((n) => String(table[w]?.[n] ?? 0).padStart(6)).join(""));
