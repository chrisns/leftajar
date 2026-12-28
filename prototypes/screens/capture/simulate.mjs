// Three invented evenings, many times over, with one short event hidden in each. Usage: node simulate.mjs [runs] [output.json]     BUSY=3 makes every signal three times as frequent.
// Evenings follow A, B and C in docs/topics/homework-model.md. Habits (how often a child scrolls, switches and so on) are guesses.
import { writeFileSync } from 'node:fs';

let state = 1;
const random = () => { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gap = (mean) => -Math.log(1 - random()) * mean;

// Average seconds between each kind of signal, and the measured size of one picture (1366 wide, JPEG 60) in KB.
const habits = {
  doc: { kb: 71, tab: 180, scroll: 60, typing: 20, change: 5, panel: 600, comment: 240, notice: 1800, touch: 6 },
  research: { kb: 95, nav: 45, tab: 90, scroll: 12, change: 15, notice: 1800, touch: 8 },
  video: { kb: 45, nav: 300, tab: 600, scroll: 90, change: 10, media: 300, notice: 1800, touch: 400 },
  game: { kb: 98, tab: 300, change: 5, notice: 1800, touch: 2 },
  class: { kb: 62, nav: 90, tab: 180, scroll: 25, change: 20, panel: 600, comment: 240, typing: 60, notice: 1800, touch: 8 },
};
// [minutes from the start, minutes long, what]. Gaps between rows are the lid shut or a closed page.
const evenings = {
  A: [[0, 20, 'game'], [30, 6, 'class'], [36, 24, 'doc'], [60, 26, 'research'], [86, 14, 'doc'], [100, 25, 'video'], [130, 15, 'doc']],
  B: [[0, 25, 'doc'], [25, 8, 'doc'], [33, 7, 'game'], [40, 10, 'video'], [50, 10, 'game'], [70, 30, 'doc']],
  C: [[0, 15, 'class'], [15, 10, 'class'], [25, 20, 'video'], [45, 10, 'research'], [55, 10, 'game'], [65, 10, 'research']],
};
// What a parent might want to see, and which signals its start gives off.
const kinds = {
  'switches to another page': { where: ['doc', 'research', 'class', 'game', 'video'], gives: ['tab', 'change'], loads: true },
  'opens a comment in a Doc': { where: ['doc'], gives: ['panel', 'comment', 'change'] },
  'message arrives on an open page': { where: ['doc', 'class'], gives: ['comment', 'change'] },
  'chat drawn inside a game': { where: ['game'], gives: [] },
};
const busy = Number(process.env.BUSY ?? 1);
const settle = { nav: 2, tab: 1.5, scroll: 1.5, typing: 3, change: 1.5, panel: 1, comment: 1, media: 2, notice: 0.5 };
const leastGap = 5; // seconds between any two extra pictures

const rules = {
  'one a minute (decided)': { every: 60 },
  'prototype code as it stands': { every: 90, needsTouch: 120 },
  'one each 30 s': { every: 30 },
  'one each 20 s': { every: 20 },
  'minute + page or tab change': { every: 60, on: ['nav', 'tab'] },
  'minute + scroll settles': { every: 60, on: ['scroll'] },
  'minute + typing pauses': { every: 60, on: ['typing'] },
  'minute + comment panel opens': { every: 60, on: ['panel'] },
  'minute + comment opens or arrives': { every: 60, on: ['comment'] }, // the opening of a box, or a new comment or chat message in the page
  'minute + page contents change': { every: 60, on: ['change'] },
  'minute + media starts': { every: 60, on: ['media'] },
  'minute + notification': { every: 60, on: ['notice'] },
  'minute + all of them': { every: 60, on: Object.keys(settle) },
};

function evening(rows, kindName, length) {
  const kind = kinds[kindName];
  const signals = []; const touches = [];
  for (const [from, long, what] of rows) {
    const start = from * 60, end = start + long * 60, habit = habits[what];
    for (const type of Object.keys(settle)) if (habit[type]) for (let t = start + gap(habit[type] / busy); t < end; t += gap(habit[type] / busy)) signals.push({ t, type });
    touches.push(start);
    for (let t = start + gap(habit.touch); t < end; t += gap(habit.touch)) touches.push(t);
  }
  let target = null;
  if (kind) {
    const fits = rows.filter(([, long, what]) => kind.where.includes(what) && long * 60 > length + 5);
    let pick = random() * fits.reduce((sum, [, long]) => sum + long, 0);
    const row = fits.find(([, long]) => (pick -= long) <= 0) ?? fits.at(-1);
    const start = row[0] * 60 + random() * (row[1] * 60 - length);
    const load = kind.loads ? 0.5 + random() * 2 : 0; // seconds before there is anything to see
    target = { from: start + load, to: start + length, start };
    // A tab change is pictured only once the page has loaded, so its signal is held back to match.
    for (const type of kind.gives) signals.push({ t: type === 'tab' ? Math.max(start, start + load - settle.tab + 0.3) : start + (type === 'change' ? load : 0), type });
    touches.push(start);
  }
  signals.sort((a, b) => a.t - b.t); touches.sort((a, b) => a - b);
  return { rows, signals, touches, target };
}

function pictures(rule, world) {
  const taken = [];
  const inUse = (t) => world.rows.find(([from, long]) => t >= from * 60 && t < (from + long) * 60);
  let touch = 0;
  for (let t = random() * rule.every; t < 9000; t += rule.every) {
    if (!inUse(t)) continue;
    while (world.touches[touch + 1] <= t) touch++;
    if (rule.needsTouch && t - world.touches[touch] > rule.needsTouch) continue;
    let at = t + random() * 0.3; // the alarm is a little late
    if (world.target && at >= world.target.start && at < world.target.from) at = Math.min(at + 3, world.target.from + 1); // still loading: try once more
    taken.push(at);
  }
  if (rule.on) {
    let due = null; let last = -99;
    const flush = (now) => { if (due !== null && due <= now) { if (inUse(due) && due - last >= leastGap) { taken.push(due); last = due; } due = null; } };
    for (const s of world.signals) {
      flush(s.t);
      if (rule.on.includes(s.type) && due === null) due = Math.max(s.t + settle[s.type], last + leastGap);
    }
    flush(Infinity);
  }
  return taken;
}

const runs = Number(process.argv[2] ?? 500);
const out = { runs, catches: {}, load: {} };

// The simulator must first agree with plain arithmetic: chance = length / interval.
for (const length of [5, 20, 60]) {
  let hit = 0;
  for (let i = 0; i < 40_000; i++) { const start = random() * 3600; const phase = random() * 60; const next = phase + Math.ceil((start - phase) / 60) * 60; if (next <= start + length) hit++; }
  out['check ' + length] = { simulated: +(100 * hit / 40_000).toFixed(1), arithmetic: +(100 * Math.min(1, length / 60)).toFixed(1) };
}
for (const [name, rule] of Object.entries(rules)) {
  out.catches[name] = {};
  for (const kind of Object.keys(kinds)) {
    out.catches[name][kind] = [5, 20, 60].map((length) => {
      let hit = 0, all = 0; state = 7 + length;
      for (let i = 0; i < runs; i++) for (const rows of Object.values(evenings)) {
        if (!rows.some(([, long, what]) => kinds[kind].where.includes(what) && long * 60 > length + 5)) continue;
        const world = evening(rows, kind, length); all++;
        if (pictures(rule, world).some((t) => t >= world.target.from && t <= world.target.to)) hit++;
      }
      return +(100 * hit / all).toFixed(1);
    });
  }
  const counts = {}; const megabytes = {}; state = 99;
  for (const [evening_, rows] of Object.entries(evenings)) {
    const n = []; const mb = [];
    for (let i = 0; i < 400; i++) {
      const world = evening(rows, null, 0); const shots = pictures(rule, world);
      n.push(shots.length);
      mb.push(shots.reduce((sum, t) => sum + habits[rows.find(([from, long]) => t >= from * 60 && t < (from + long) * 60 + 5)[2]].kb, 0) / 1000);
    }
    n.sort((a, b) => a - b); mb.sort((a, b) => a - b);
    counts[evening_] = [n[20], n[200], n[380]]; megabytes[evening_] = [mb[20], mb[200], mb[380]].map((x) => +x.toFixed(1));
  }
  out.load[name] = { pictures: counts, megabytes };
}
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log('check', JSON.stringify([5, 20, 60].map((l) => out['check ' + l])));
const mean = (o, i) => Object.values(o).reduce((sum, v) => sum + v[i], 0) / 3;
for (const [name, c] of Object.entries(out.catches)) {
  const average = [0, 1, 2].map((i) => (Object.values(c).reduce((s, v) => s + v[i], 0) / 4).toFixed(0));
  console.log(name.padEnd(32), Object.values(c).map((v) => v.map((x) => Math.round(x)).join('/')).join('  |  '), ' avg', average.join('/'),
    ' pictures A/B/C', Object.values(out.load[name].pictures).map((v) => v[1]).join('/'), ' MB', Object.values(out.load[name].megabytes).map((v) => v[1]).join('/'), ' mean', mean(out.load[name].pictures, 1).toFixed(0), mean(out.load[name].megabytes, 1).toFixed(1));
}
