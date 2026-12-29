import { readdirSync, readFileSync } from 'node:fs';
import { playDay, type Order, type Question, type Used, type Verdict } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { decide, opensAt, roomForFun, stopsAt } from '../src/index.ts';
import { HOUR, plus, randomFrom, randomOrder, randomQuestion, urls, type Random } from './random.ts';

const ms = Date.parse;
type Asked = ReturnType<typeof randomQuestion>;
/** Runs a claim over many made-up homes. A failure names the seed that repeats it. */
function always(claim: string, runs: number, check: (q: Asked, r: Random) => void): void {
  test(`${claim} (${runs} runs)`, { timeout: 60_000 }, () => {
    for (let seed = 1; seed <= runs; seed += 1) {
      const r = randomFrom(seed * 7919);
      const q = randomQuestion(r);
      try { check(q, r); } catch (error) { throw new Error(`seed ${seed}: ${JSON.stringify({ ...q, rules: '(from seed)' })}`, { cause: error }); }
    }
  });
}
const steady = ({ deadline: _, askAgainAt: __, ...rest }: Verdict) => rest;
const today = (q: Asked): string => playDay(q.now, q.rules.timeZone);
const spent = (q: Asked): Used => (q.used?.day === today(q) ? q.used : { day: today(q), funSeconds: 0, trustSeconds: 0 });

test('the generator reaches every answer, or the rest of this file proves nothing', () => {
  const all = Array.from({ length: 6000 }, (_, i) => decide(randomQuestion(randomFrom(i))));
  expect([...new Set(all.map((v) => v.shut ?? 'open'))].sort()).toEqual(['ask', 'closed', 'fun-closed', 'laptop-closed', 'no-time-left', 'open', 'stopped']);
  expect([...new Set(all.map((v) => v.uses ?? 'nothing'))].sort()).toEqual(['fun', 'nothing', 'school', 'trust']);
  expect([...new Set(all.map((v) => v.site))].sort()).toEqual(['closed', 'either', 'help', 'just-play', 'neutral', 'ours', 'play', 'school'].concat('ask').sort());
});

always('help and Chrome pages are the same whatever is set', 500, (q, r) => {
  for (const url of [urls.help, urls.ours]) {
    expect(decide({ ...q, url })).toEqual({ site: url === urls.help ? 'help' : 'ours', shut: null, uses: null, deadline: null, buttons: [], funLeft: 0, trustLeft: 0, askAgainAt: null });
    expect(stopsAt({ ...q, url })).toBeNull();
  }
  // And nothing else is even read.
  const broken = { rules: { sites: 'x' }, now: 'teatime', orders: [null], used: { funSeconds: NaN }, claim: 7, url: urls.help } as unknown as Question;
  expect(decide(r.chance(0.5) ? broken : { ...broken, rules: null }).shut).toBeNull();
});

always('with no rules nothing is shut and nothing counts', 500, (q) => {
  expect(decide({ ...q, rules: null })).toMatchObject({ shut: null, uses: null, deadline: null, buttons: [], askAgainAt: null });
});

always('homework does not depend on minutes, orders or buttons, and has no deadline', 2000, (q, r) => {
  for (const url of [urls.school, urls.bitesize, urls.neutral, urls.search]) {
    const v = decide({ ...q, url });
    expect(['school', 'neutral']).toContain(v.site);
    expect([null, 'laptop-closed']).toContain(v.shut);
    expect(v.deadline).toBeNull();
    expect([null, 'school']).toContain(v.uses);
    expect(v.buttons).toEqual([]);
    const otherwise = decide({ ...q, url, used: { day: today(q), funSeconds: r.int(0, 90_000), trustSeconds: r.int(0, 90_000) }, claim: null, orders: q.orders.filter((o) => o.what.kind !== 'fun-until') });
    if (otherwise.shut === null) expect(v.shut).toBeNull();
    if (q.rules.nights.beforeSchool.laptopCloses === null && q.rules.nights.other.laptopCloses === null && Object.values(q.rules.days).every((d) => d.laptopOpens === null)) expect(v.shut).toBeNull();
  }
});

always('while For school is free, only laptop hours shut it', 2000, (q) => {
  const rules = { ...q.rules, schoolPastTrust: 'stays-free' as const, unlisted: 'either' as const };
  const claim = { id: 'k', button: 'for-school' as const, from: plus(q.now, -1000), to: q.now, pressedAt: q.now, finishedAt: null, words: null, page: null };
  const v = decide({ ...q, rules, claim, url: urls.unlisted, orders: q.orders.filter((o) => o.what.kind !== 'open-site') });
  expect([null, 'laptop-closed']).toContain(v.shut);
  expect(v.deadline).toBeNull();
  if (!v.shut) expect(v.uses).toBe(v.trustLeft > 0 ? 'trust' : 'school');
});

always('fun and button time have a deadline unless homework stays free, still to come and within the day', 3000, (q) => {
  const v = decide(q);
  if (v.uses !== 'fun' && v.uses !== 'trust') return;
  const staysFree = v.uses === 'trust' && q.claim?.button === 'for-school' && q.rules.schoolPastTrust === 'stays-free';
  if (staysFree) return expect(v.deadline).toBeNull();
  expect(v.deadline).not.toBeNull();
  expect(ms(v.deadline!)).toBeGreaterThan(ms(q.now));
  expect(ms(v.deadline!) - ms(q.now)).toBeLessThanOrEqual((v.funLeft + v.trustLeft) * 1000);
  expect(playDay(plus(v.deadline!, -1), q.rules.timeZone)).toBe(today(q));
});

always('nothing changes before askAgainAt', 3000, (q, r) => {
  const v = decide(q);
  if (v.askAgainAt === null) return;
  const gap = ms(v.askAgainAt) - ms(q.now);
  expect(gap).toBeGreaterThan(0);
  if (v.deadline && !v.shut) expect(ms(v.askAgainAt)).toBeLessThanOrEqual(ms(v.deadline));
  for (const wait of [gap - 1, r.int(0, gap - 1), r.int(0, gap - 1)]) expect(steady(decide({ ...q, now: plus(q.now, wait) }))).toEqual(steady(v));
});

/** The slow, obvious way: ask every half minute or sooner, spending as we go, until the page shuts. */
function walk(q: Asked): string | null {
  let now = ms(q.now);
  const used = { ...spent(q) };
  const day = today(q);
  for (;;) {
    const at = new Date(now).toISOString();
    if (playDay(at, q.rules.timeZone) !== day) return decide({ ...q, now: at, used }).shut ? at : null;
    const v = decide({ ...q, now: at, used });
    if (v.shut) return at;
    const next = Math.min(now + 30_000, ms(v.askAgainAt!));
    // Without uses, as on a bank's page, stopsAt() still allows for spending. This walk is not used there.
    if (v.uses === 'fun') used.funSeconds += (next - now) / 1000;
    if (v.uses === 'trust') used.trustSeconds += (next - now) / 1000;
    now = next;
  }
}
always('walking the day in half minutes finds the same stop, and the deadline does not move meanwhile', 400, (q, r) => {
  if (q.url === urls.bank || q.url === urls.odd) return;
  const v = decide(q);
  if (v.askAgainAt === null || v.shut) return;
  const slow = walk(q);
  const fast = stopsAt(q);
  if (slow) expect(ms(fast!.at)).toBe(ms(slow));
  if (v.deadline && fast) {
    expect(v.deadline).toBe(fast.at);
    if (slow) expect(ms(v.deadline)).toBeLessThanOrEqual(ms(slow));
    const wait = r.int(0, Math.floor((ms(v.askAgainAt) - ms(q.now) - 1) / 1000));
    const used = spent(q);
    if (v.uses === 'fun') used.funSeconds += wait;
    if (v.uses === 'trust') used.trustSeconds += wait;
    expect(decide({ ...q, used, now: plus(q.now, wait * 1000) }).deadline).toBe(v.deadline);
  }
});

always('using more opens nothing and leaves no more', 2000, (q, r) => {
  const less = spent(q);
  const more = { ...less, funSeconds: less.funSeconds + r.int(0, 7200), trustSeconds: less.trustSeconds + r.int(0, 3600) };
  const [a, b] = [decide({ ...q, used: less }), decide({ ...q, used: more })];
  if (a.shut) expect(b.shut).not.toBeNull();
  expect(b.funLeft).toBeLessThanOrEqual(a.funLeft);
  expect(b.funLeft).toBeGreaterThanOrEqual(0);
  expect(b.trustLeft).toBeGreaterThanOrEqual(0);
  if (a.deadline && b.deadline && !b.shut) expect(ms(b.deadline)).toBeLessThanOrEqual(ms(a.deadline));
});

always('a gift never shuts a page, and only a stop or a taking can bring the end nearer', 2000, (q, r) => {
  const before = decide(q);
  const order = randomOrder(r, q.now, 'new', today(q));
  if (order.what.kind !== 'give' && order.what.kind !== 'fun-until') return;
  // A newer "until" takes the place of an older one, on purpose.
  if (order.what.kind === 'fun-until' && q.orders.some((o) => o.what.kind === 'fun-until')) return;
  const after = decide({ ...q, orders: [...q.orders, order] });
  if (!before.shut) expect(after.shut).toBeNull();
  if (before.deadline && !before.shut) expect(ms(after.deadline!)).toBeGreaterThanOrEqual(ms(before.deadline));
});

always('a stop is obeyed at once, whatever else was given, and leaves homework alone', 1000, (q) => {
  const stop: Order = { id: 'stop', by: 'Sam', at: q.now, what: { kind: 'stop-fun', from: q.now, to: plus(q.now, HOUR) } };
  const v = decide({ ...q, orders: [...q.orders, stop] });
  expect(v.uses).not.toBe('fun');
  const homework = { ...q, url: urls.school };
  expect(steady(decide({ ...homework, orders: [...q.orders, stop] }))).toEqual(steady(decide(homework)));
});

always('an order heard twice counts once, their order in the list does not matter, and nothing given is changed', 1000, (q) => {
  const before = JSON.stringify(q);
  const answer = decide(q);
  expect(decide({ ...q, orders: [...q.orders, ...q.orders] })).toEqual(answer);
  const apart = new Set(q.orders.map((o) => ms(o.at))).size === q.orders.length;
  if (apart) expect(decide({ ...q, orders: q.orders.toReversed() })).toEqual(answer);
  expect(JSON.stringify(q)).toBe(before);
});

always('pages that 0.1 will not picture never count', 500, (q) => {
  for (const url of [urls.bank, urls.odd, 'https://games.example/login', 'https://docs.google.com/login']) expect(decide({ ...q, url }).uses).toBeNull();
});

always('a button is offered on a shut page only if it opens it', 1000, (q) => {
  const v = decide(q);
  if (!v.shut) return;
  const claim = { id: 'n', from: q.now, to: plus(q.now, 1000), pressedAt: q.now, finishedAt: null, words: null, page: v.site === 'play' ? { url: 'https://www.youtube.com/watch', title: '' } : null };
  for (const button of ['for-school', 'finding-out'] as const) {
    const pressed = decide({ ...q, claim: { ...claim, button } });
    expect(v.buttons.includes(button), button).toBe(pressed.shut === null);
  }
});

always('opensAt is the first moment a shut page opens by itself', 300, (q) => {
  if (decide(q).shut === null) { expect(opensAt(q)).toBeNull(); return; }
  const opens = opensAt(q);
  if (opens !== null) {
    expect(decide({ ...q, now: opens }).shut).toBeNull();
    expect(decide({ ...q, now: plus(opens, -1) }).shut).not.toBeNull();
  }
  const until = Math.min(opens ? ms(opens) : Infinity, ms(q.now) + 36 * HOUR);
  for (let at = ms(q.now); at < until; at += 7 * 60_000) expect(decide({ ...q, now: new Date(at).toISOString() }).shut, new Date(at).toISOString()).not.toBeNull();
});

always('room for fun is what a walk finds', 200, (q) => {
  const rules = { ...q.rules, days: Object.fromEntries(Object.entries(q.rules.days).map(([k, d]) => [k, { ...d, funMinutes: 1440 }])) as typeof q.rules.days };
  const orders = q.orders.filter((o) => o.what.kind !== 'open-site' && o.what.kind !== 'correct');
  let open = 0;
  for (let now = q.now; playDay(now, rules.timeZone) === today(q);) {
    const v = decide({ ...q, rules, orders, used: null, claim: null, url: urls.game, now });
    if (v.shut === null) open += ms(v.askAgainAt!) - ms(now);
    now = v.askAgainAt!;
  }
  expect(roomForFun({ rules, orders, now: q.now })).toBe(Math.floor(open / 1000));
});

test('works with no internet: the source reads no clock, network, storage or browser', () => {
  const dir = new URL('../src/', import.meta.url);
  for (const name of readdirSync(dir)) {
    expect(readFileSync(new URL(name, dir), 'utf8'), name).not.toMatch(/Date\.now|new Date\(\)|fetch\(|chrome\.|localStorage|indexedDB|Math\.random|process\.|performance\.now\(\)\s*[;)]/);
  }
});
