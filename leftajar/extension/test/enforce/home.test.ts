import { ApiError, type Order } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test, vi } from 'vitest';
import { draftOf, openHome } from './home.ts';
import { freshNews, news, newsNow } from '../../src/enforce/words.ts';
import { hamsters, homework, Laptop, cloudgame, said, told } from './laptop.ts';

const juniper = draftOf(exampleRules.juniper);
async function joined(options: { old?: boolean } = {}) {
  const laptop = new Laptop({});
  const home = await openHome(() => laptop.time, options);
  onTestFinished(async () => { await home.close(); expect(home.problems).toEqual([]); });
  const place = await home.join();
  laptop.line = async () => place;
  const alex = await home.parent();
  const control = async () => (await alex('control', {})).children[0]!;
  return { laptop, home, alex, place, control };
}

test('rules arrive, minutes go home once, and a lost reply costs nothing', async () => {
  const { laptop, home, alex, control } = await joined();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  expect(laptop.chrome.floor).toEqual([]);
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  await laptop.pass(30);
  expect(laptop.saved.rules[0]?.version).toBe(1);
  expect(told(tab)?.strip?.time).toBe('1 hr of fun left');
  await laptop.pass(300);
  expect((await control()).used.funSeconds).toBeGreaterThan(200);
  home.net.loseNextReply = 'sendCounted';
  await laptop.pass(300);
  const { used } = await control();
  const here = laptop.saved.used.at(-1)!.funSeconds + (laptop.counted['fun'] ?? 0);
  expect(here).toBe(600);
  expect(used.funSeconds).toBeLessThanOrEqual(600);
  expect(used.funSeconds).toBeGreaterThan(530);
});
test('away from home it carries on alone, and tells all when it is back', async () => {
  const { laptop, home, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  home.net.online = false;
  await laptop.pass(61 * 60);
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
  home.net.online = true;
  await laptop.pass(90);
  expect((await control()).used.funSeconds).toBeGreaterThan(3590);
  expect(laptop.saved.unsent).toEqual([]);
});
test('a parent calls a shut hour school: the cover lifts by the next word from home, with no order at all', async () => {
  const { laptop, alex, place } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(63 * 60);
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
  await alex('answer', { id: 'yes', childId: 'child-1', deviceId: place.deviceId, from: '2026-12-08T17:00:00.000Z', to: '2026-12-08T17:30:00.000Z', says: 'school' });
  await laptop.pass(60);
  expect([told(tab)?.cover, laptop.saved.orders]).toEqual([null, []]);
  expect(told(tab)?.strip?.time).toMatch(/^(29|30) min of fun left$/);
});
test('Alex gives 20 back: the child is told once, by name, and a second parent or a second check-in says nothing more', async () => {
  const { laptop, home, alex, place, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, unlistedAfter: 'uses-fun', trustMinutes: 0 } });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.pass(30 * 60);
  const used = async (): Promise<number> => { const c = await control(); return c.used.funSeconds + c.used.trustSeconds; };
  const before = await used();
  // One tap on a row of two stretches is two answers.
  const give = async (call: typeof alex, who: string): Promise<void> => {
    for (const [i, from, to] of [[1, '17:05', '17:15'], [2, '17:15', '17:25']] as const) await call('answer', { id: who + i, childId: 'child-1', deviceId: place.deviceId, from: `2026-12-08T${from}:00Z`, to: `2026-12-08T${to}:00Z`, says: 'school' });
  };
  await give(alex, 'alex');
  await laptop.pass(60);
  const told = (): string[] => laptop.saved.news.map((n) => n.text);
  expect(told()).toEqual(['Alex gave you 20 minutes back, for today.']);
  expect(said(tab)).toContain('Alex gave you 20 minutes back, for today.');
  expect(before - await used()).toBeGreaterThan(20 * 60 - 90); // less the minute that has passed
  await give(await home.parent('Sam'), 'sam');
  await laptop.pass(180);
  expect(told()).toHaveLength(1);
  // What was said is known even when the line itself has gone.
  expect(laptop.saved.gaveBack).toEqual(['alex1']);
});
test('a parent gives, stops and takes back; the child is told by name, and each order is answered', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await alex('press', { childId: 'child-1', id: 'give', press: { kind: 'give', minutes: 15 } });
  await alex('press', { childId: 'child-1', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
  await laptop.pass(60);
  expect(told(tab)?.cover?.title).toContain('stopped fun');
  expect(said(tab)).toEqual(expect.arrayContaining(['Alex gave you 15 more minutes of fun.', 'Alex has stopped fun until 17:30.']));
  expect((await control()).orders.map((o) => o.laptops[0]?.arrival)).toEqual(['done', 'done']);
  await alex('takeBack', { childId: 'child-1', orderId: 'stop' });
  await laptop.pass(60);
  expect(told(tab)?.cover).toBeNull();
});
test('the child asks, a parent answers, and the page opens', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, unlisted: 'ask' } });
  await laptop.boot();
  const tab = laptop.chrome.open(hamsters);
  await laptop.look();
  expect(tab.url).toBe('chrome-extension://fake/not-open.html#' + hamsters);
  const view = async (): Promise<unknown> => { const r = await laptop.chrome.send({ kind: 'leftajar-ours', url: hamsters, do: { what: 'view' } }); return r !== 'ignored' && r.value; };
  expect(await view()).toMatchObject({ cover: { title: 'This site needs a yes first', ask: 'site' }, waiting: false });
  const ask = (): Promise<unknown> => laptop.chrome.send({ kind: 'leftajar-ours', url: hamsters + '?secret=1', do: { what: 'ask', for: 'site', words: 'for my hamster' } });
  await ask();
  await laptop.enforcer.settled();
  expect(await ask()).toMatchObject({ ok: false, message: 'You have asked already. It is waiting for an answer.' });
  // Said where the button was, and only for the site that was asked for.
  expect(await view()).toMatchObject({ waiting: true });
  const other = await laptop.chrome.send({ kind: 'leftajar-ours', url: 'https://gerbils.example/', do: { what: 'view' } });
  expect(other).toMatchObject({ value: { cover: { ask: 'site' }, waiting: false } });
  const heard = (await control()).asks[0]!.ask;
  expect(heard).toMatchObject({ url: hamsters, words: 'for my hamster' });
  await alex('answerAsk', { askId: heard.id, says: 'yes', note: 'Have fun', minutes: null, open: { site: { domain: 'hamsters.example', path: null }, as: 'neutral', until: '2026-12-08T20:00:00Z' } });
  await laptop.pass(60);
  expect(await view()).toMatchObject({ cover: null, waiting: false, asks: [{ answer: 'Alex said yes. Have fun' }] });
  laptop.chrome.go(tab, hamsters);
  expect(tab.url).toBe(hamsters);
});
test('one decision is one note, and news of fun waits for the homework to end', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const game = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.act({ what: 'ask', for: 'time', words: null }, game);
  await alex('answerAsk', { askId: (await control()).asks[0]!.ask.id, says: 'yes', note: null, minutes: 15, open: null });
  await laptop.pass(60);
  expect(said(game)).toEqual(['Alex gave you 15 more minutes of fun.']);
  const doc = laptop.chrome.open(homework);
  await alex('press', { childId: 'child-1', id: 'stop', press: { kind: 'stop-fun', inMinutes: 5, forMinutes: 30 } });
  await alex('press', { childId: 'child-1', id: 'five', press: { kind: 'give', minutes: 5 } });
  await laptop.pass(60);
  expect(said(doc)).toEqual(['Alex gave you 5 more minutes of fun.']);
  laptop.chrome.go(doc, cloudgame);
  await laptop.look();
  expect(said(doc)).toEqual(['Alex gave you 5 more minutes of fun.', 'Alex will stop fun at 17:06. Save before then.']);
});
test('a site made fun for today is told as that, by name, and does not come up over homework', async () => {
  const { laptop, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, unlistedAfter: 'uses-fun', trustMinutes: 45 } });
  const tab = laptop.chrome.open(homework);
  await laptop.boot();
  await alex('press', { childId: 'child-1', id: 'fun', press: { kind: 'open-site', site: { domain: 'hamsters.example', path: null }, as: 'just-play', to: '2026-12-09T04:00:00.000Z' } });
  await laptop.pass(60);
  expect(laptop.saved.news.at(-1)).toMatchObject({ text: 'hamsters.example uses fun time from now. Alex decided.', said: false });
  laptop.chrome.go(tab, hamsters);
  await laptop.pass(60);
  expect(laptop.saved.news.at(-1)?.said).toBe(true);
});
test('a homework site made fun is told as a change, and not as good news', () => {
  const what = { kind: 'open-site', site: { domain: 'sums.example', path: null }, as: 'just-play', to: '2026-12-08T18:00:00.000Z' } as const;
  const told = (kind: 'school' | 'neutral' | 'closed'): string => news({ id: 'o', by: 'Alex', at: '2026-12-08T17:00:00.000Z', what } as Parameters<typeof news>[0], '2026-12-08T17:00:00.000Z', 'Europe/London', { rules: [{ ...juniper, childId: 'child-1', version: 1, startsOn: '2026-12-01', savedBy: 'Alex', savedAt: '2026-12-01T09:00:00.000Z', sites: [{ domain: 'sums.example', path: null, kind }] }], asks: [] });
  expect([told('school'), told('neutral'), told('closed')]).toEqual([
    'sums.example uses fun time from now until 18:00. Alex decided.', 'sums.example uses fun time from now until 18:00. Alex decided.', 'Alex opened sums.example until 18:00. It uses fun time.',
  ]);
});
test('a site that was shut and is opened as fun is told as opened, and over homework', async () => {
  const { laptop, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, sites: [...juniper.sites, { domain: 'shut.example', path: null, kind: 'closed' }] } });
  const doc = laptop.chrome.open(homework);
  await laptop.boot();
  await alex('press', { childId: 'child-1', id: 'open', press: { kind: 'open-site', site: { domain: 'shut.example', path: null }, as: 'just-play', to: '2026-12-08T18:00:00Z' } });
  await laptop.pass(60);
  expect(said(doc)).toEqual(['Alex opened shut.example until 18:00. It uses fun time.']);
});
test('a yes to a site is one note, also when it is opened for good', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  await laptop.boot();
  const heard: string[][] = [];
  for (const [domain, until] of [['hamsters.example', '2026-12-08T20:00:00Z'], ['badgers.example', null]] as const) {
    const tab = laptop.chrome.open(`https://${domain}/care`);
    await laptop.act({ what: 'ask', for: 'site', words: null }, tab);
    const { ask } = (await control()).asks.find((a) => a.answer === null)!;
    await alex('answerAsk', { askId: ask.id, says: 'yes', note: null, minutes: null, open: { site: { domain, path: null }, as: 'neutral', until } });
    await laptop.pass(60);
    heard.push(said(tab));
  }
  expect(heard).toEqual([['Alex opened hamsters.example until 20:00.'], ['badgers.example: Alex said yes.']]);
});
test("yesterday's answer about time is not said today", async () => {
  const { laptop, home, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.act({ what: 'ask', for: 'time', words: null }, tab);
  home.net.online = false;
  await alex('answerAsk', { askId: (await control()).asks[0]!.ask.id, says: 'no', note: null, minutes: null, open: null });
  await laptop.sleep(24 * 60);
  home.net.online = true;
  await laptop.pass(90);
  expect(laptop.saved.asks[0]?.answer?.says).toBe('no');
  expect(said(tab).filter((s) => s.includes('Alex said'))).toEqual([]);
});
test('somebody back at the laptop: it asks home at once, not at the next tick', async () => {
  const { laptop, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  laptop.chrome.idle = 'idle';
  await alex('press', { childId: 'child-1', id: 'give', press: { kind: 'give', minutes: 15 } });
  laptop.chrome.idle = 'active';
  laptop.chrome.events.onStateChanged.emit('active');
  await laptop.enforcer.settled();
  await vi.waitFor(() => expect(said(tab)).toContain('Alex gave you 15 more minutes of fun.'), { timeout: 2000 });
});
test('a yes about time is not said the next day; a yes about a site is', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, unlisted: 'ask' } });
  await laptop.boot();
  const tab = laptop.chrome.open(hamsters);
  await laptop.look();
  const ask = async (what: object): Promise<void> => { await laptop.chrome.send({ kind: 'leftajar-ours', url: hamsters, do: { what: 'ask', ...what } }); await laptop.enforcer.settled(); };
  await ask({ for: 'site', words: null });
  await ask({ for: 'time', words: null });
  for (const { ask: a } of (await control()).asks) {
    await alex('answerAsk', { askId: a.id, says: 'yes', note: a.kind, minutes: a.kind === 'time' ? 15 : null, open: a.kind === 'time' ? null : { site: { domain: 'hamsters.example', path: null }, as: 'neutral', until: null } });
  }
  await laptop.sleep(24 * 60);
  await laptop.pass(60);
  const news = laptop.saved.news.map((n) => n.text);
  expect(news).toContainEqual(expect.stringContaining(': Alex said yes. site'));
  expect(news).not.toContainEqual(expect.stringContaining('Alex said yes. time'));
});
test('what was said about homework reaches home, and grows there', async () => {
  const { laptop, alex, place } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  await laptop.pass(300);
  const [claim] = (await place.call('myNotes', { localDate: null })).claims;
  expect(claim).toMatchObject({ button: 'for-school', finishedAt: null, deviceId: place.deviceId });
  expect(Date.parse(claim!.to) - Date.parse(claim!.from)).toBeGreaterThan(200_000);
});
test('homework that home would not take: a note says so after that talk, while away too, until a talk goes well', async () => {
  const { laptop, home, alex, place } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  let refusing = true;
  laptop.line = async () => ({ ...place, call: (async (name: string, ...rest: unknown[]) => {
    if (name === 'sendClaims' && refusing) throw new ApiError('bad-request', 'No.');
    return (place.call as (...all: unknown[]) => Promise<unknown>)(name, ...rest);
  }) as never });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  const before = home.sent.length;
  await laptop.pass(30);
  expect(home.sent.slice(before).map((s) => s.name)).toContain('checkIn'); // the talk went on to its end
  expect(laptop.saved.claims[0]?.unsent).toBe(false);
  const note = 'The server would not take what was said about homework.';
  expect(laptop.saved.trouble).toBe(note);
  home.net.online = false;
  await laptop.pass(60);
  expect(laptop.saved.trouble).toBe(note);
  home.net.online = true;
  refusing = false;
  await laptop.pass(120);
  expect(laptop.saved.trouble).toBeNull();
});
test('a server from before 0.2: nothing changes, and it is not pestered', async () => {
  const { laptop, home } = await joined({ old: true });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(500);
  expect([tab.page.heard, laptop.chrome.floor, home.sent.filter((s) => s.name === 'checkIn').length]).toEqual([[], [], 1]);
});
test('rules that cannot be right are refused, said so, and the old ones kept', async () => {
  const { laptop, place } = await joined();
  laptop.chrome.local.kept['enforce.rules'] = [exampleRules.juniper];
  const bad = { ...exampleRules.juniper, version: 5, sites: [{ domain: 'childline.org.uk', path: null, kind: 'closed' }] };
  const said_: unknown[] = [];
  let fetched = 0;
  laptop.line = async () => ({ deviceId: place.deviceId, call: (async (name: string, input: unknown) => {
    if (name === 'myRules') { fetched += 1; return { rules: [bad] }; }
    if (name === 'checkIn') { said_.push(input); return { serverTime: new Date(laptop.time).toISOString(), rulesVersion: 5, orders: [{ id: 'odd', by: null, at: null, what: null }], used: [], askAnswers: [] }; }
    return { used: [] };
  }) as never });
  laptop.chrome.open(homework);
  await laptop.boot();
  await laptop.pass(120);
  expect(laptop.saved.rules[0]?.version).toBe(1);
  expect(fetched).toBe(1);
  expect(said_.at(-1)).toMatchObject({ rulesVersion: 1, rulesRefused: expect.stringContaining('help site') });
  // An order from the future is answered, and spoils nothing.
  expect(said_.flatMap((s) => (s as { done: { id: string; result: string }[] }).done)).toEqual([expect.objectContaining({ id: 'odd', result: 'cannot' })]);
});
test('a laptop that was away while home was put back from an old copy takes the rules saved since', async () => {
  const { laptop, alex, place } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: { ...juniper, trustMinutes: 5 } });
  await laptop.chrome.api.storage.local.set({ 'enforce.deviceId': place.deviceId, 'enforce.rules': [{ ...exampleRules.juniper, childId: 'child-1', version: 9, trustMinutes: 30 }] });
  await laptop.boot();
  await laptop.pass(60);
  expect(laptop.saved.rules.map((r) => [r.version, r.trustMinutes])).toEqual([[1, 5]]);
  await alex('saveRules', { childId: 'child-1', basedOn: 1, from: 'today', draft: { ...juniper, trustMinutes: 6 } });
  await laptop.pass(60);
  expect(laptop.saved.rules.map((r) => r.trustMinutes)).toEqual([6]);
});
test('rules this version could not read are fetched once more by the next version, and not again until there is another', async () => {
  const { laptop, place } = await joined();
  laptop.chrome.local.kept['enforce.rules'] = [exampleRules.juniper];
  let fetched = 0;
  const told_: unknown[] = [];
  laptop.line = async () => ({ deviceId: place.deviceId, call: (async (name: string, input: unknown) => {
    if (name === 'myRules') { fetched += 1; if (laptop.chrome.version !== '0.4.0') throw new Error('Unreadable'); return { rules: [{ ...exampleRules.juniper, version: 7 }] }; }
    if (name === 'checkIn') { told_.push(input); return { serverTime: new Date(laptop.time).toISOString(), rulesVersion: 7, orders: [], used: [], askAnswers: [] }; }
    return { used: [] };
  }) as never });
  const startAgain = async (version: string): Promise<void> => { laptop.chrome.killWorker(); laptop.chrome.version = version; await laptop.boot(); await laptop.pass(180); };
  laptop.chrome.open(homework);
  await laptop.boot();
  await laptop.pass(180);
  await startAgain('0.2.0');
  expect([fetched, laptop.saved.rules[0]?.version]).toEqual([1, 1]);
  await startAgain('0.3.0'); // An update that does not help.
  expect([fetched, laptop.saved.rules[0]?.version]).toEqual([2, 1]);
  await startAgain('0.4.0');
  expect([fetched, laptop.saved.rules[0]?.version]).toEqual([3, 7]);
  expect(told_.at(-1)).toMatchObject({ rulesVersion: 7, rulesRefused: null });
});
test('joining for another child takes everything of the last child with it, out of Chrome too', async () => {
  const { laptop, home, alex, place } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  home.net.online = false;
  await laptop.act({ what: 'ask', for: 'time', words: null }, tab);
  await laptop.pass(61 * 60);
  expect(told(tab)?.cover).not.toBeNull();
  home.net.online = true;
  const next = await home.join('child-2', place.installId);
  home.sent.length = 0;
  laptop.line = async () => next;
  await laptop.pass(30);
  expect(laptop.saved).toMatchObject({ deviceId: next.deviceId, rules: [], unsent: [], notes: [], claims: [], asks: [], orders: [] });
  expect([laptop.chrome.floor, laptop.chrome.now, laptop.chrome.marks]).toEqual([[], [], []]);
  expect(told(tab)?.cover).toBeNull();
  expect(home.sent.filter((s) => s.name !== 'checkIn')).toEqual([]);
});
/** Asked for, or said afterwards, on a page of ours. Kept at once, and sent without waiting. */
const keep = (laptop: Laptop, what: 'keep-ask' | 'keep-claim', id: string): Promise<unknown> => laptop.chrome.send({
  kind: 'leftajar-ours', url: null, do: what === 'keep-ask'
    ? { what, ask: { kind: 'site', id, at: '2026-12-08T17:00:00Z', url: `https://${id}.example/`, title: id, words: null } }
    : { what, claim: { id, button: 'for-school', from: '2026-12-08T16:00:00Z', to: '2026-12-08T16:10:00Z', pressedAt: '2026-12-08T17:00:00Z', finishedAt: '2026-12-08T16:10:00Z', words: null, page: null } },
});
test.each(['keep-ask', 'keep-claim'] as const)('%s: what one child left unsent never goes as the next one\'s, even before it is cleared away', async (what) => {
  const { laptop, home, place } = await joined();
  await laptop.boot();
  home.net.online = false;
  expect(await keep(laptop, what, 'first')).toMatchObject({ ok: true });
  await laptop.enforcer.settled();
  home.net.online = true;
  const next = await home.join('child-2', place.installId);
  // Joined for child-2, and clearing the last limits failed: see join() in ../../src/worker.ts.
  laptop.line = async () => next;
  expect(await keep(laptop, what, 'second')).toMatchObject({ ok: true });
  await laptop.enforcer.settled();
  await laptop.pass(30);
  expect(home.sent.filter((s) => s.body.includes('"first"'))).toEqual([]);
});
test.each(['keep-ask', 'keep-claim'] as const)('%s: nor does the next one\'s go as the last one\'s, when the way home was slow to find', async (what) => {
  const { laptop, home, place } = await joined();
  await laptop.boot();
  const next = await home.join('child-2', place.installId);
  let found = (): void => undefined;
  laptop.line = () => new Promise((done) => { found = () => { done(place); }; });
  await keep(laptop, what, 'first');
  await laptop.enforcer.becomes(next.deviceId);
  laptop.line = async () => { throw new TypeError('Failed to fetch'); };
  await keep(laptop, what, 'second');
  found();
  await laptop.enforcer.settled();
  const second = () => home.sent.filter((s) => s.body.includes('"second"'));
  expect(second()).toEqual([]);
  // Held, not lost.
  laptop.line = async () => next;
  await laptop.pass(30);
  expect(second()).toHaveLength(1);
});
/** The child's two pages, as they speak to the worker. */
function childPages(laptop: Laptop) {
  const send = async (what: object): Promise<{ ok: boolean; value?: unknown; message?: string }> => {
    const reply = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: what } as never);
    await laptop.enforcer.settled();
    return reply as { ok: boolean; value?: unknown; message?: string };
  };
  const ask = (id: string, url?: string) => send({ what: 'keep-ask', ask: { id, at: new Date(laptop.time).toISOString(), words: null, ...(url ? { kind: 'site', url, title: '' } : { kind: 'time', minutes: 15 }) } });
  return {
    ask,
    myTime: async () => ((await send({ what: 'my-time' })).value as { asks: { ask: { id: string }; lapsed: boolean; answer: object | null }[] }).asks,
    myAnswers: async () => ((await send({ what: 'view' })).value as { asks: { answer: string | null }[] }).asks.map((a) => a.answer),
  };
}
const day = 24 * 60;
const nobody = 'nobody answered, and nobody said no. You can ask again, or go and find them.';
test('nobody answers: the next day the child may ask again, and reads that nobody answered', async () => {
  const { laptop, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  await laptop.boot();
  const { ask, myTime, myAnswers } = childPages(laptop);
  expect((await ask('monday')).ok).toBe(true);
  expect(await myAnswers()).toEqual([null]);
  await laptop.sleep(day);
  expect((await ask('tuesday')).ok).toBe(true);
  expect(await myTime()).toMatchObject([{ ask: { id: 'monday' }, lapsed: true, answer: null }, { ask: { id: 'tuesday' }, lapsed: false }]);
  expect(await myAnswers()).toEqual([nobody, null]);
  await laptop.sleep(2 * day); // not for ever: it would only say again and again that nobody came
  expect((await myTime()).map((a) => a.ask.id)).toEqual(['tuesday']);
});
test('an ask that never left the laptop does not say that nobody answered it', async () => {
  const { laptop, home, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  await laptop.boot();
  const { ask, myAnswers } = childPages(laptop);
  home.net.online = false;
  await ask('away');
  await laptop.sleep(day);
  expect((await ask('again')).ok).toBe(true);
  expect(await myAnswers()).toEqual(['it did not reach your grown-ups in time. You can ask again, or go and find them.', null]);
});
test('the day turns at 04:00, so asking again after midnight is still the same ask', async () => {
  const { laptop, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  laptop.time = Date.parse('2026-12-08T23:50:00Z');
  await laptop.boot();
  const { ask } = childPages(laptop);
  await ask('late');
  await laptop.sleep(20);
  expect(await ask('later')).toMatchObject({ ok: false, message: 'You have asked already. It is waiting for an answer.' });
  await laptop.sleep(4 * 60);
  expect((await ask('morning')).ok).toBe(true);
});
test('sites wait a week, five at a time, and never stop the child asking for more time', async () => {
  const { laptop, home, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  await laptop.boot();
  const { ask, myTime } = childPages(laptop);
  const site = (n: number): string => `https://site${n}.example/`;
  for (let n = 1; n <= 5; n += 1) expect((await ask('site' + n, site(n))).ok).toBe(true);
  expect(await ask('time0')).toMatchObject({ ok: true });
  expect((await myTime()).map((a) => a.ask.id)).toEqual(['site1', 'site2', 'site3', 'site4', 'site5', 'time0']);
  await laptop.sleep(6 * day);
  expect(await ask('site6', site(6))).toMatchObject({ ok: false, message: 'A lot of questions are waiting already.' });
  expect(await ask('same', site(1))).toMatchObject({ ok: false, message: 'You have asked already. It is waiting for an answer.' });
  expect((await ask('time6')).ok).toBe(true);
  await laptop.sleep(2 * day);
  await home.family.cleanUp();
  expect((await ask('site8', site(6))).ok).toBe(true);
  expect((await ask('same8', site(1))).ok).toBe(true);
  expect((await ask('time8')).ok).toBe(true);
  // What has lapsed never pushes out what is still waiting.
  expect((await myTime()).filter((a) => !a.lapsed).map((a) => a.ask.id)).toEqual(['site8', 'same8', 'time8']);
  expect((await myTime()).filter((a) => a.lapsed).map((a) => a.ask.id)).toEqual(expect.arrayContaining(['site5', 'time6']));
});
test('a yes that comes after the ask has lapsed is still said, and shown', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const { ask, myAnswers } = childPages(laptop);
  await ask('monday');
  expect((await control()).asks[0]?.ask.id).toBe('monday');
  await laptop.sleep(day);
  expect(await myAnswers()).toEqual([nobody]);
  await alex('answerAsk', { askId: 'monday', says: 'yes', note: 'Sorry, I was out', minutes: 15, open: null });
  await laptop.pass(60);
  expect(said(tab)).toContainEqual(expect.stringContaining(': Alex said yes. Sorry, I was out'));
  expect(await myAnswers()).toEqual(['Alex said yes. Sorry, I was out']);
});
test('an answer waits on the page for a child who has gone to look for somebody, but not over a film', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const waits: unknown[] = [];
  for (const [idle, playing] of [['active', false], ['idle', false], ['idle', true], ['locked', true]] as const) {
    laptop.chrome.idle = idle;
    tab.page.playing = playing;
    await laptop.act({ what: 'ask', for: 'time', words: null }, tab);
    const { ask } = (await control()).asks.find((a) => a.answer === null)!;
    await alex('answerAsk', { askId: ask.id, says: 'no', note: 'Tea is ready', minutes: null, open: null });
    await laptop.pass(60);
    waits.push(tab.page.heard.flatMap((h) => h.say ?? []).find((s) => s.id === 'ask-' + ask.id)?.wait);
  }
  expect(waits).toEqual([undefined, true, undefined, true]);
});
test('minutes given and a site opened are waited for too, and news of what was taken is not', async () => {
  const { laptop, alex } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  laptop.chrome.idle = 'idle';
  await alex('press', { childId: 'child-1', id: 'give', press: { kind: 'give', minutes: 15 } });
  await alex('press', { childId: 'child-1', id: 'stop', press: { kind: 'stop-fun', inMinutes: 30, forMinutes: 30 } });
  await laptop.pass(60);
  const heard = tab.page.heard.flatMap((h) => h.say ?? []);
  expect(['order-give', 'order-stop'].map((id) => heard.find((s) => s.id === id)?.wait)).toEqual([true, undefined]);
});
test('a gift taken back is said once; a stop taken back, and a gift whose day is over, say nothing', async () => {
  const { laptop, alex, control } = await joined();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: juniper });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  const lines = (): string[] => laptop.saved.news.map((n) => n.text).filter((t) => t.includes('taken back'));
  await alex('press', { childId: 'child-1', id: 'give', press: { kind: 'give', minutes: 15 } });
  await alex('press', { childId: 'child-1', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 30 } });
  await laptop.pass(60);
  await alex('takeBack', { childId: 'child-1', orderId: 'stop' });
  await laptop.pass(60);
  expect(lines()).toEqual([]);
  await alex('takeBack', { childId: 'child-1', orderId: 'give' });
  await laptop.pass(120);
  const line = '15 minutes of fun you were given have been taken back. Go and ask why.';
  expect(lines()).toEqual([line]);
  expect(said(tab).filter((t) => t === line)).toEqual([line]);
  // The next day the line goes, and yesterday's gift leaving is not a taking back.
  await alex('press', { childId: 'child-1', id: 'second', press: { kind: 'give', minutes: 20 } });
});
test('minutes for a later day say which, and that it was late', () => {
  const order = { id: 'o', by: 'Alex', at: '2026-12-08T18:50:00Z', what: { kind: 'correct' as const, day: '2026-12-09', minutes: 20, correctionId: 'c' } };
  expect(news(order, '2026-12-08T18:50:00Z', 'Europe/London')).toBe('Alex gave you 20 minutes back, for tomorrow. Sorry it was late.');
  expect(news(order, '2026-12-09T16:00:00Z', 'Europe/London')).toBe('Alex gave you 20 minutes back, for today. Sorry it was late.');
});
test('a line for today that waited overnight is not said', () => {
  const at = Date.parse('2026-12-08T20:00:00Z');
  const data = { news: [{ id: 'gave-1', at, text: 'Alex gave you 20 minutes back, for today.', said: false }], orders: [], given: [], asks: [], rules: [] };
  expect([freshNews(data, at + 60_000, 'Europe/London').length, freshNews(data, at + 20 * 3_600_000, 'Europe/London').length]).toEqual([1, 0]);
});

test("our own page puts old news right once its time has come, and leaves the rest as it was said", () => {
  const sent = { by: 'Alex', at: '2026-12-07T16:55:00.000Z' };
  const orders = [
    { ...sent, id: 'stop', what: { kind: 'stop-fun', from: '2026-12-07T17:00:00.000Z', to: '2026-12-07T18:00:00.000Z' } },
    { ...sent, id: 'back', what: { kind: 'correct', day: '2026-12-08', minutes: 7 } },
  ] as unknown as Order[];
  const now = (id: string, at: string): string | null => newsNow({ id, text: 'as it was' }, { orders, given: [] }, at, 'Europe/London');
  expect([now('order-stop', '2026-12-07T16:56:00.000Z'), now('order-stop', '2026-12-07T17:01:00.000Z')]).toEqual(['Alex will stop fun at 17:00. Save before then.', 'Alex has stopped fun until 18:00.']);
  expect([now('order-back', '2026-12-07T17:01:00.000Z'), now('order-back', '2026-12-08T08:00:00.000Z')]).toEqual(['Alex gave you 7 minutes back, for tomorrow. Sorry it was late.', 'Alex gave you 7 minutes back, for today. Sorry it was late.']);
  expect(now('order-gone', '2026-12-08T08:00:00.000Z')).toBe('as it was');
});

test('a stop that a code has taken the place of is not spoken of; one that outlasts the code is', () => {
  const at = '2026-12-07T16:55:00.000Z';
  const stop = { id: 'stop', by: 'Alex', at, what: { kind: 'stop-fun', from: '2026-12-07T17:00:00.000Z', to: '2026-12-07T17:30:00.000Z' } };
  const code = (from: string, to: string): Order => ({ id: 'code', by: 'A code', at: from, what: { kind: 'code', from, to, gives: [{ day: '2026-12-07', minutes: 60 }] } }) as unknown as Order;
  const said = (typed: Order): [string | null, number] => {
    const [orders, news] = [[stop as unknown as Order], [{ id: 'order-stop', at: Date.parse(at), text: 'as it was', said: false }]];
    const given = [{ order: typed }] as never;
    return [newsNow(news[0]!, { orders, given }, '2026-12-07T16:57:00.000Z', 'Europe/London'), freshNews({ news, orders, given, asks: [], rules: [] }, Date.parse('2026-12-07T16:57:00Z'), 'Europe/London').length];
  };
  expect(said(code('2026-12-07T16:56:00.000Z', '2026-12-07T17:56:00.000Z'))).toEqual([null, 0]);
  const words = 'Alex will stop fun at 17:00. Save before then.';
  expect(said(code('2026-12-07T16:56:00.000Z', '2026-12-07T17:20:00.000Z'))).toEqual([words, 1]);
  expect(said(code('2026-12-07T16:50:00.000Z', '2026-12-07T17:50:00.000Z'))).toEqual([words, 1]); // typed before the stop was pressed
  const later = { ...stop, id: 'later', at: '2026-12-07T16:56:30.000Z', what: { ...stop.what, from: '2026-12-07T16:56:30.000Z', to: '2026-12-07T17:05:00.000Z' } } as unknown as Order;
  // The code was stopped itself, so the first stop is felt again once the second is over.
  expect(newsNow({ id: 'order-stop', text: '' }, { orders: [stop as unknown as Order, later], given: [{ order: code('2026-12-07T16:56:00.000Z', '2026-12-07T17:56:00.000Z') }] as never }, '2026-12-07T17:10:00.000Z', 'Europe/London')).toBe('Alex has stopped fun until 17:30.');
});
