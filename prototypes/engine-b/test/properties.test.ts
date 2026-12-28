import { ActivitySpan, engineCases, Instant, localNow, type EngineInput } from '@prototype/contract';
import { describe, expect, test } from 'vitest';
import { createEngine, decide, leisureFromActivity, type Slice } from '../src/index.ts';
import { createCalendar } from '../src/calendar.ts';
import { contains, intersect, measure, spend, subtract, union, type Spans } from '../src/spans.ts';
import { daysFrom, timeline } from '../src/timeline.ts';
import { createRandom, iso, randomGrant, randomInput, randomUrl, type Random } from './random.ts';
import { readAt } from './wall-clock.ts';

/** Runs one check on many random inputs. A failure names the seed that caused it. */
function always(name: string, check: (r: Random) => void, times = 3000): void {
  test(`${name} (${times} seeds)`, () => {
    for (let seed = 1; seed <= times; seed++) {
      try { check(createRandom(seed)); } catch (error) { throw new Error(`Seed ${seed}: ${String(error)}`, { cause: error }); }
    }
  }, 120_000);
}
const engine = createEngine();
const dateOf = (input: EngineInput): string => localNow(input.now, input.policy.timeZone).localDate;

/** The same child on the same page at a later moment, with leisure used up second by second if it is charged. */
function later(input: EngineInput, at: number): EngineInput {
  const localDate = dateOf(input);
  const before = input.leisureUsed.localDate === localDate ? input.leisureUsed.seconds : 0;
  const more = readAt(input).charged ? Math.floor((at - Date.parse(input.now)) / 1000) : 0;
  return { ...input, now: iso(at), leisureUsed: { localDate, seconds: before + more } };
}

describe('spans behave like sets', () => {
  const ticks = Array.from({ length: 50 }, (_, i) => i);
  const bits = (set: Spans): boolean[] => ticks.map((i) => contains(set, i));
  const randomSpans = (r: Random) => r.list(5, () => { const from = r.int(0, 35); return { from, to: from + r.int(0, 8) }; });
  always('union, intersect, subtract, measure and spend', (r) => {
    const raw = randomSpans(r);
    const [a, b] = [union(raw), union(randomSpans(r))];
    const [x, y] = [bits(a), bits(b)];
    expect(x).toEqual(ticks.map((i) => raw.some((s) => s.from <= i && i < s.to)));
    expect(bits(union(a, b))).toEqual(x.map((v, i) => v || y[i]));
    expect(bits(intersect(a, b))).toEqual(x.map((v, i) => v && y[i]));
    expect(bits(subtract(a, b))).toEqual(x.map((v, i) => v && !y[i]));
    const total = x.filter(Boolean).length;
    expect(measure(a)).toBe(total);
    const amount = r.int(0, 45);
    const { spent, rest } = spend(a, amount);
    expect(measure(spent)).toBe(Math.min(amount, total));
    expect(union(spent, rest)).toEqual(a);
    expect(intersect(spent, rest)).toEqual([]);
    if (spent.length > 0 && rest.length > 0) expect(spent.at(-1)!.to).toBeLessThanOrEqual(rest[0]!.from);
    for (const set of [a, spent, rest, intersect(a, b), subtract(a, b)]) expect(union(set)).toEqual(set);
  });
});

describe('decide', () => {
  test('the random inputs reach every answer', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 3000; seed++) {
      const v = readAt(randomInput(createRandom(seed)));
      seen.add(v.category + ' ' + v.reason);
    }
    expect([...seen].sort()).toEqual([
      'always locked', 'always null', 'ask ask', 'ask locked', 'blocked blocked', 'blocked locked', 'confidential null',
      'homework locked', 'homework null', 'homework outside-hours',
      'leisure locked', 'leisure no-time-left', 'leisure null', 'leisure outside-hours', 'system null',
    ]);
  });

  always('agrees with the plain wall-clock reading', (r) => {
    const input = randomInput(r, true);
    const { recheckAt: _, ...answer } = decide(input);
    expect(answer).toEqual(readAt(input));
  }, 10_000);

  always('recheckAt is in the future and never late', (r) => {
    const input = randomInput(r, true);
    const { recheckAt } = decide(input);
    const { leisureSecondsLeft: _, ...now } = readAt(input);
    const [from, to] = [Date.parse(input.now), Date.parse(Instant.parse(recheckAt))];
    expect(to).toBeGreaterThan(from);
    for (const at of [to - 1, ...Array.from({ length: 12 }, () => r.int(from, to - 1))]) {
      const { leisureSecondsLeft: left, ...then } = readAt(later(input, at));
      expect(then).toEqual(now);
      if (!now.charged) expect(left).toBe(readAt(input).leisureSecondsLeft);
    }
  });

  always('spending all leisure changes nothing for any other kind of page', (r) => {
    const input = randomInput(r);
    const before = decide(input);
    if (before.category === 'leisure') return;
    expect(before.charged).toBe(false);
    const { leisureSecondsLeft: _, ...after } = decide({ ...input, leisureUsed: { localDate: dateOf(input), seconds: 86_400 } });
    expect(before).toMatchObject(after);
  });

  always('more use never opens a page; more time or hours never closes one', (r) => {
    const input = randomInput(r);
    const before = decide(input);
    const more = decide({ ...input, leisureUsed: { localDate: dateOf(input), seconds: 86_400 } });
    if (before.outcome === 'block') expect(more.outcome).toBe('block');
    const grant = randomGrant(r, 'extra', Date.parse(input.now));
    if (grant.kind === 'site') return;
    const after = decide({ ...input, extraGrants: [...input.extraGrants, grant] });
    if (before.outcome === 'allow') expect(after.outcome).toBe('allow');
    expect(after.leisureSecondsLeft).toBeGreaterThanOrEqual(before.leisureSecondsLeft);
  });

  always('help sites are always open and never charged', (r) => {
    const input = { ...randomInput(r), url: 'https://www.samaritans.org/how', lock: { until: null } };
    expect(decide(input)).toMatchObject({ outcome: 'allow', category: 'confidential', reason: null, charged: false });
  });

  always('a new engine agrees with a used one, and the input is untouched', (r) => {
    const input = randomInput(r);
    const copy = structuredClone(input);
    expect(createEngine().decide(input)).toEqual(decide(input));
    expect(input).toEqual(copy);
  }, 200);
});

describe('outlook', () => {
  const calendar = createCalendar();
  always('the timeline has one answer for every moment: no gaps, no overlaps, no edge without a change', (r) => {
    const input = randomInput(r, true);
    const days = daysFrom(calendar, input.policy, Date.parse(input.now), 3);
    const pieces = timeline(input, days);
    expect(pieces[0]!.from).toBe(Date.parse(input.now));
    expect(pieces.at(-1)!.to).toBe(days[2]!.spans.at(-1)!.to);
    pieces.slice(1).forEach((piece, i) => {
      const before = pieces[i]!;
      expect(piece.from).toBe(before.to);
      expect([piece.category, piece.reason]).not.toEqual([before.category, before.reason]);
    });
  });

  always('names the moment a page opens or closes', (r) => {
    const input = randomInput(r);
    const { verdict, opensAt, secondsLeftHere } = engine.outlook(input, null);
    const now = Date.parse(input.now);
    expect(verdict).toEqual(decide(input));
    const closesAt = verdict.outcome === 'block' || secondsLeftHere === null ? null : now + secondsLeftHere * 1000;
    const turn = opensAt ? Date.parse(opensAt) : closesAt;
    // Walk from recheck to recheck, as a laptop would, asking the wall-clock reader each time.
    const end = now + 12 * 86_400_000;
    let walk = input;
    while (Date.parse(walk.now) < end && readAt(walk).outcome === verdict.outcome) walk = later(walk, Date.parse(decide(walk).recheckAt!));
    const found = Date.parse(walk.now);
    if (found < end) expect(turn).toBe(found);
    else if (turn !== null) expect(turn).toBeGreaterThanOrEqual(end);
  }, 1500);

  always('each warning comes once, in order, on the minute', (r) => {
    let walk = randomInput(r);
    const first = engine.outlook(walk, null);
    const total = first.secondsLeftHere;
    if (total === null || first.verdict.outcome === 'block') { expect(first.warning).toBeNull(); return; }
    const heard: number[] = [];
    let before: number | null = null;
    while (readAt(walk).outcome === 'allow') {
      const o = engine.outlook(walk, before);
      if (o.warning) heard.push(o.warning.minutes);
      expect(engine.outlook(walk, o.secondsLeftHere).warning).toBeNull();
      before = o.secondsLeftHere;
      walk = later(walk, Math.min(Date.parse(o.nextWarningAt ?? o.verdict.recheckAt!), Date.parse(o.verdict.recheckAt!)));
    }
    const atStart = [1, 5, 10].filter((m) => total <= m * 60).slice(0, 1);
    expect(heard).toEqual([...atStart, ...[10, 5, 1].filter((m) => m * 60 < total)]);
  }, 1500);

  always('its words are complete', (r) => {
    const { text, warning } = engine.outlook(randomInput(r, true), null);
    for (const words of warning ? [text, warning.text] : [text]) {
      expect(words).toMatch(/^[A-Z0-9].*\.$/);
      expect(words).not.toMatch(/undefined|null|NaN|Invalid|  |\p{Pd}/u);
    }
  });
});

describe('usage', () => {
  always('matches counting second by second, and repeats are harmless', (r) => {
    const base = randomInput(r);
    const localDate = dateOf(base);
    const start = Date.parse(base.now);
    // One tab in front at a time on each laptop, with other tabs playing sound.
    const slices = ['one', 'two'].flatMap((deviceId) => {
      let at = start;
      const front = r.list(4, (): Slice => {
        const from = at + r.int(0, 60) * 1000;
        at = from + r.int(1, 200) * 1000;
        return { deviceId, url: randomUrl(r), from: iso(from), until: iso(at), how: 'in-use' };
      });
      const sound = r.list(2, (): Slice => {
        const from = start + r.int(0, 300) * 1000;
        return { deviceId, url: randomUrl(r), from: iso(from), until: iso(from + r.int(1, 200) * 1000), how: 'sound' };
      });
      return [...front, ...sound];
    });
    const counted = { leisure: 0, homework: 0, always: 0 };
    const countsAs = (s: Slice, at: number): string | null => {
      const v = readAt({ ...base, url: s.url, now: iso(at), lock: null, leisureUsed: { localDate: '2000-01-01', seconds: 0 } });
      return v.reason === null || v.reason === 'no-time-left' ? v.category : null;
    };
    for (const deviceId of ['one', 'two']) {
      for (let at = start; at < start + 1100_000; at += 1000) {
        const showing = slices.filter((s) => s.deviceId === deviceId && Date.parse(s.from) <= at && at < Date.parse(s.until));
        if (showing.length === 0 || localNow(iso(at), base.policy.timeZone).localDate !== localDate) continue;
        const front = showing.find((s) => s.how === 'in-use');
        const kind = showing.some((s) => countsAs(s, at) === 'leisure') ? 'leisure' : front ? countsAs(front, at) : null;
        if (kind === 'leisure' || kind === 'homework' || kind === 'always') counted[kind]++;
      }
    }
    const usage = engine.usage({ ...base, localDate, slices });
    expect({ leisure: usage.leisureUsed.seconds, homework: usage.homeworkSeconds, always: usage.alwaysSeconds }).toEqual(counted);
    expect(engine.usage({ ...base, localDate, slices: [...slices, ...slices].reverse() })).toEqual(usage);
  }, 60);

  always('uploads in any order, with resends, give one total', (r) => {
    const day = '2026-12-08';
    const start = Date.parse(day + 'T16:00:00Z');
    const spans = r.list(8, (i) => {
      const seconds = r.int(1, 600);
      return ActivitySpan.parse({
        id: 's' + i, tab: { tabId: 1, url: 'https://a.example/', title: '' }, category: r.pick(['leisure', 'homework', 'always']),
        localDate: r.pick([day, '2026-12-07']), startedAt: iso(start), endedAt: iso(start + seconds * 1000), activeSeconds: seconds,
      });
    });
    let total = 0;
    for (const s of spans) if (s.category === 'leisure' && s.localDate === day) total += s.activeSeconds;
    expect(leisureFromActivity([...spans, ...spans].reverse(), day)).toEqual({ localDate: day, seconds: total });
  }, 500);
});

describe('two laptops sharing a budget of an hour', () => {
  const { policy } = engineCases[0]!.input;
  const four = Date.parse('2026-12-08T16:00:00Z');
  const ask = (at: number, seconds: number) => decide({
    policy, now: iso(at), url: 'https://scratch.mit.edu/', extraGrants: [], lock: null, leisureUsed: { localDate: '2026-12-08', seconds },
  });
  /** Plays on one laptop from recheck to recheck until it is stopped. */
  const playAlone = (from: number, known: number): number => {
    let here = 0;
    for (let v = ask(from, known); v.outcome === 'allow'; v = ask(from + here * 1000, known + here)) {
      here = (Date.parse(v.recheckAt!) - from) / 1000;
    }
    return here;
  };

  always('in touch, together they play exactly the hour', (r) => {
    const used = [0, 0];
    const total = (): number => used[0]! + used[1]!;
    for (let at = four, v = ask(at, 0); v.outcome === 'allow'; v = ask(at, total())) {
      const seconds = Math.min(r.int(1, 900), (Date.parse(v.recheckAt!) - at) / 1000);
      used[r.int(0, 1)]! += seconds;
      at += seconds * 1000;
    }
    expect(total()).toBe(3600);
  }, 200);

  always('out of touch, each can play what was left when they parted, then neither can', (r) => {
    const known = r.int(0, 3600);
    const [one, two] = [playAlone(four, known), playAlone(four, known)];
    expect([one, two]).toEqual([3600 - known, 3600 - known]);
    expect(ask(four + 7200_000, known + one + two)).toMatchObject({ reason: 'no-time-left', leisureSecondsLeft: 0 });
  }, 200);
});
