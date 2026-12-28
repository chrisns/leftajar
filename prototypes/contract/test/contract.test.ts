import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { expect, test, vi } from 'vitest';
import {
  ActivitySpan, ApiError, createClient, createFetchHandler, DecisionInput, Domain, exampleHousehold, Grant, localNow, mayCapture,
  PolicyDraft, Policy, bestMatch, reportableUrl, siteMatches, Tab, type Caller, type Handlers,
} from '../src/index.ts';

const policy = exampleHousehold.policies[0]!;
const { childId: _c, childName: _n, version: _v, issuedAt: _i, ...draft } = policy;
const refuses = (change: object, message: RegExp): void => {
  const result = PolicyDraft.safeParse({ ...draft, ...change });
  expect(result.success).toBe(false);
  expect(result.error!.message).toMatch(message);
};

test('policy survives JSON and rejects unknown keys', () => {
  expect(Policy.parse(JSON.parse(JSON.stringify(policy)))).toEqual(policy);
  refuses({ colour: 'red' }, /unrecognized/i);
});
test('policy refuses what an engine could not resolve', () => {
  refuses({ week: { ...draft.week, mon: 'nope' } }, /No plan called/);
  refuses({ week: { ...draft.week, mon: 'constructor' } }, /No plan called/);
  refuses({ calendar: [draft.calendar[0], { label: 'Clash', from: '2027-01-04', to: '2027-01-06', plan: 'school' }] }, /Overlaps/);
  refuses({ rules: [...draft.rules, { ...draft.rules[0], id: 'again' }] }, /Duplicate/);
  refuses({ timeZone: 'Mars/Base' }, /Unknown time zone/);
  refuses({ plans: { ...draft.plans, school: { ...draft.plans['school'], leisureWindows: [{ from: '20:00', to: '07:00' }] } } }, /end after/);
});
test('policy cannot drop a help site, and the full Policy keeps that check', () => {
  refuses({ confidential: [] }, /childline/);
  expect(Policy.safeParse({ ...policy, confidential: [] }).success).toBe(false);
});
test('capture rules', () => {
  expect(mayCapture(policy, 'https://scratch.mit.edu/')).toBe(true);
  expect(mayCapture(policy, 'https://mail.google.com/mail')).toBe(false);
  expect(mayCapture(policy, 'https://www.childline.org.uk/')).toBe(false);
  expect(mayCapture(exampleHousehold.policies[1]!, 'https://scratch.mit.edu/')).toBe(false);
});

test('addresses', () => {
  const games = { domain: 'games.example', path: null };
  for (const url of ['http://games.example:8080/x', 'https://GAMES.example./', 'https://a.b.games.example/', 'blob:https://games.example/1']) {
    expect(siteMatches(games, url), url).toBe(true);
  }
  for (const url of ['https://notgames.example/', 'https://games.example.evil.example/', 'https://games.example@evil.example/', 'nonsense']) {
    expect(siteMatches(games, url), url).toBe(false);
  }
  for (const bad of ['https://a.example', 'www.a.example', 'A.example', 'com', '10.0.0.1', '*.a.example']) {
    expect(Domain.safeParse(bad).success, bad).toBe(false);
  }
});
test('reported addresses carry no query, fragment or credentials', () => {
  const address = new URL('https://me@a.example/b?q=private#x');
  address.password = crypto.randomUUID();
  expect(reportableUrl(address.href)).toBe('https://a.example/b');
  expect(reportableUrl('chrome://settings')).toBeNull();
  expect(Tab.safeParse({ tabId: 1, title: '', url: 'https://a.example/b?q=private' }).success).toBe(false);
});

test('a reported address is always one the messages accept, wherever a long one is cut', () => {
  const start = 'https://a.example/';
  for (const awkward of ['/.hidden', '/..hidden', '/%2e%2e/x', '/%2Ehidden', '%41%zz', '/a/../../b', '/é/.x', '//./.x']) {
    for (let length = 1980; length < 2010; length += 1) {
      const url = reportableUrl(start.padEnd(length, 'a') + awkward)!;
      expect(url.length).toBeLessThanOrEqual(2000);
      expect(Tab.safeParse({ tabId: 1, title: '', url }).success, awkward + ' at ' + length).toBe(true);
    }
  }
});

test('local time over the clock change', () => {
  expect(localNow('2027-03-28T00:59:00Z', 'Europe/London')).toEqual({ localDate: '2027-03-28', weekday: 'sun', time: '00:59' });
  expect(localNow('2027-03-28T01:00:00Z', 'Europe/London').time).toBe('02:00');
  expect(localNow('0012-01-01T12:00:00Z', 'UTC').localDate).toBe('0012-01-01'); // or nothing could read it as a date again
  expect(localNow('2027-06-07T23:00:00Z', 'Europe/London')).toEqual({ localDate: '2027-06-08', weekday: 'tue', time: '00:00' });
});

test('messages refuse contradictions', () => {
  const span = {
    id: 's', tab: { tabId: 1, url: 'https://a.example/', title: 'A' }, category: 'leisure', localDate: '2026-12-08',
    startedAt: '2026-12-08T17:00:00Z', endedAt: '2026-12-08T17:01:00Z', activeSeconds: 60,
  };
  expect(ActivitySpan.safeParse(span).success).toBe(true);
  expect(ActivitySpan.safeParse({ ...span, activeSeconds: 90 }).success).toBe(false);
  expect(DecisionInput.safeParse({ requestId: 'r', outcome: 'approved', note: null, grants: [], addRule: null }).success).toBe(false);
  expect(Grant.safeParse({ id: 'g', issuedAt: span.startedAt, kind: 'hours', from: span.endedAt, until: span.startedAt }).success).toBe(false);
});

// ---------- The in-process server ----------

const callers: Record<string, Caller> = {
  'device-token': { kind: 'device', deviceId: 'laptop', childId: policy.childId },
  'parent-token': { kind: 'parent', name: 'Alex' },
};
function setUp(some: Partial<Handlers>) {
  const missing = async (): Promise<never> => { throw new Error('Handler not written'); };
  const handlers = new Proxy(some, { get: (target, name) => target[name as keyof Handlers] ?? missing }) as Handlers;
  const onInternalError = vi.fn();
  const fetch = createFetchHandler({ handlers, identify: async (token) => callers[token] ?? null, onInternalError });
  return { fetch, onInternalError, as: (token: string | null) => createClient({ origin: 'http://test.invalid', token, fetch }) };
}
const code = (expected: string) => expect.objectContaining({ code: expected });

test('a typed call goes through with no port', async () => {
  const { as } = setUp({ getPolicy: async ({ childId }, { caller }) => {
    expect([childId, caller.name]).toEqual([policy.childId, 'Alex']);
    return policy;
  } });
  expect(await as('parent-token')('getPolicy', { childId: policy.childId })).toEqual(policy);
});
test('a child\'s laptop cannot act as a parent, nor a stranger as anyone', async () => {
  const { as } = setUp({ getPolicy: async () => policy });
  await expect(as('device-token')('getPolicy', { childId: policy.childId })).rejects.toEqual(code('forbidden'));
  await expect(as('wrong')('getPolicy', { childId: policy.childId })).rejects.toEqual(code('unauthorised'));
  await expect(as(null)('getPolicy', { childId: policy.childId })).rejects.toEqual(code('unauthorised'));
});
test('bad input is refused without repeating it', async () => {
  const { fetch } = setUp({});
  const post = (name: string, body: string, method = 'POST') => fetch(new Request('http://test.invalid/api/' + name, {
    method, headers: { authorization: 'Bearer parent-token' }, ...(method === 'POST' ? { body } : {}),
  }));
  const reply = await post('getPolicy', '{"childId":"private words"}');
  expect(reply.status).toBe(400);
  expect(await reply.text()).not.toContain('private words');
  expect((await post('getPolicy', 'not json')).status).toBe(400);
  expect((await post('getPolicy', '', 'GET')).status).toBe(400);
  expect((await post('toString', '{}')).status).toBe(404);
});
test('a missing handler or an invalid answer fails loudly', async () => {
  const { as, onInternalError } = setUp({ getPolicy: async () => ({ ...policy, confidential: [] }) });
  await expect(as('parent-token')('getPolicy', { childId: policy.childId })).rejects.toEqual(code('internal'));
  await expect(as('parent-token')('overview', {})).rejects.toEqual(code('internal'));
  expect(onInternalError).toHaveBeenCalledTimes(2);
});
test('a caller giving up is noticed even after a garbage collection', async () => {
  setFlagsFromString('--expose_gc');
  const collect = runInNewContext('gc') as () => void;
  let gaveUp = false;
  const { as } = setUp({
    overview: (_input, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => { gaveUp = true; reject(new ApiError('internal', 'gone')); });
    }),
  });
  const abort = new AbortController();
  const held = as('parent-token')('overview', {}, abort.signal).catch(() => 'gone');
  await new Promise((r) => { setTimeout(r, 20); });
  collect();
  await new Promise((r) => { setTimeout(r, 20); });
  abort.abort();
  expect(await held).toBe('gone');
  expect(gaveUp).toBe(true);
});
test('a handler can answer with a conflict, and sees the caller give up', async () => {
  let gaveUp = false;
  const { as } = setUp({
    savePolicy: async () => { throw new ApiError('conflict', 'Sam saved first'); },
    overview: (_input, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => { gaveUp = true; reject(new ApiError('internal', 'gone')); });
    }),
  });
  await expect(as('parent-token')('savePolicy', { childId: policy.childId, baseVersion: 1, draft })).rejects.toEqual(code('conflict'));
  const abort = new AbortController();
  const held = as('parent-token')('overview', {}, abort.signal);
  setTimeout(() => abort.abort(), 10);
  await expect(held).rejects.toThrow();
  expect(gaveUp).toBe(true);
});

test('one page has many spellings, and a rule for it holds for all of them', () => {
  const same: [rule: string, ...addresses: string[]][] = [
    ['/@x', '/%40x', '/@x', '/%40x/videos'],
    ['/%40x', '/@x', '/%40x'],
    ['/caf%C3%A9', '/caf%c3%a9', '/café', '/caf%C3%a9/menu'],
    ['/caf%c3%a9', '/caf%C3%A9'],
    ['/café', '/caf%C3%A9'],
    ['/a+b(1)', '/a%2Bb%281%29', '/a+b(1)'],
    ['/x|y"z', '/x%7Cy%22z', '/x|y"z'],
    ['/half%zz%C3', '/half%zz%C3', '/half%zz%c3'],
  ];
  for (const [path, ...addresses] of same) {
    for (const address of addresses) expect(siteMatches({ domain: 'video.example', path }, 'https://video.example' + address), path + ' and ' + address).toBe(true);
  }
  // These mean something else to a server, or do to some.
  for (const [path, address] of [['/a/b', '/a%2Fb'], ['/a', '/a%3Fb'], ['/a%25b', '/a%b'], ['/%40x', '/%2540x']] as const) {
    expect(siteMatches({ domain: 'video.example', path }, 'https://video.example' + address), path + ' and ' + address).toBe(false);
  }
  const loneSurrogate = String.fromCharCode(0xd800);
  for (const odd of ['/%', '/%4', '/%zz', '/' + loneSurrogate, '/%C3']) expect(() => siteMatches({ domain: 'video.example', path: odd }, 'https://video.example' + odd)).not.toThrow();
});
test('of two rules for one page, spelt differently, the later one counts', () => {
  const rules = [{ match: { domain: 'video.example', path: '/%40x' }, says: 'old' }, { match: { domain: 'video.example', path: '/@x' }, says: 'new' }];
  expect(bestMatch(rules, 'https://video.example/@x')?.says).toBe('new');
  expect(bestMatch(rules.toReversed(), 'https://video.example/%40x')?.says).toBe('old');
});
