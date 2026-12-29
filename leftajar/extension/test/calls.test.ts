import type { CallRules } from '@leftajar/contract';
import { expect, it } from 'vitest';
import { help, homework, Laptop, moment } from './laptop.ts';

const meet = 'https://meet.google.com/abc-defg-hij';
const shut = 'chrome-extension://fake/no-calls.html';
const told = (l: Laptop): string[] => [...l.server.calls.values()].map((c) => `${c.service} ${c.from.slice(11, 16)}-${c.to.slice(11, 16)}`);
const settled = async (l: Laptop): Promise<void> => { await moment(); await l.worker.settled(); };
const only = (change: Partial<CallRules>): CallRules => ({ allowed: ['meet', 'teams', 'zoom', 'other'], weekdays: 'any', weekend: 'any', ...change });

it('tells home of a call at once, with the service and the time and nothing else, and takes no picture of it', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  await l.pass(1);
  const pictures = l.chrome.captures.length;
  l.chrome.go(tab, meet);
  tab.title = 'Meet with Sam';
  await settled(l);
  expect(told(l)).toEqual(['meet 17:01-17:01']);
  tab.page.live = true;
  await l.pass(5, { kill: true });
  expect(told(l)).toEqual(['meet 17:01-17:06']);
  expect(l.chrome.captures).toHaveLength(pictures);
  expect(JSON.stringify([l.server.sent, l.chrome.local.kept, l.chrome.session.kept, l.chrome.title])).not.toMatch(/abc-defg|Meet with Sam|meet\.google/);
  expect(l.gaps.join()).toMatch(/not-pictured/);
  expect(l.gaps.join()).not.toMatch(/failed/);
});

it('counts a page loaded again as the same call, and a later one as another', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  l.chrome.go(tab, meet);
  await settled(l);
  l.chrome.go(tab, meet);
  await settled(l);
  await l.pass(2);
  l.chrome.go(tab, homework);
  await l.pass(20);
  l.chrome.go(tab, meet);
  await settled(l);
  expect(l.server.calls.size).toBe(2);
});

it('stops the clock when the call ends with its page left open, and does not call that page a new call', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  l.chrome.go(tab, meet);
  tab.page.live = true;
  await l.pass(5);
  tab.page.live = false;
  await l.pass(60);
  expect(l.server.calls.size).toBe(1);
  expect(told(l)[0]).toMatch(/-17:0[4-6]$/);
});

it.each([['https://web.whatsapp.com/', 'whatsapp'], ['https://discord.com/channels/@me', 'discord'], ['https://teams.microsoft.com/v2/', 'teams']])('%s is a call only with a live camera or voice', async (url, service) => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(url);
  await l.pass(3);
  expect(l.server.calls.size).toBe(0);
  tab.page.live = true;
  const pictures = l.chrome.captures.length;
  await l.pass(2);
  expect([...l.server.calls.values()].map((c) => c.service)).toEqual([service]);
  expect(l.chrome.captures).toHaveLength(pictures);
});

it('says nothing of a live picture on a help site or on a site it does not know, and pictures neither', async () => {
  for (const [url, page] of [[help, { live: true }], ['https://counsellor.example/room', { live: true }], [meet, { frames: [help], live: true }]] as const) {
    const l = await new Laptop().joined();
    l.chrome.open(url, { ...page, frames: [...('frames' in page ? page.frames : [])] });
    await l.pass(3);
    expect([l.server.calls.size, l.chrome.captures.length, l.saved.calls], url).toEqual([0, 0, []]);
    expect(l.gaps.join(), url).toMatch(/not-pictured/);
    expect(JSON.stringify([l.server.sent, l.chrome.local.kept])).not.toMatch(/counsellor|childline/);
  }
});

it('never runs in a help page to look for a call', async () => {
  const l = await new Laptop().joined();
  l.chrome.open(help, { live: true });
  await l.pass(3);
  expect(l.chrome.looked).toEqual([]);
});

it('nor in a sign-in page of a call service, nor in a sign-in or a bank inside a call', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open('https://us02web.zoom.us/signin', { live: true });
  await l.pass(2);
  expect(l.chrome.looked).toEqual([]);
  tab.page.frames = ['https://accounts.google.com/x', 'https://www.barclays.co.uk/x', 'https://room.meet.google.com/x'];
  l.chrome.go(tab, meet);
  await l.pass(2);
  expect(new Set(l.chrome.looked)).toEqual(new Set([meet, 'https://room.meet.google.com/x']));
});

it('sending word of a call never holds up the pictures', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(homework);
  const { fetch } = l.server;
  Object.assign(l.server, { fetch: async (request: Request) => (/sendCalls|tell/.test(request.url) ? new Response('<h1>Bad gateway</h1>', { status: 502 }) : fetch(request)) });
  l.chrome.go(l.chrome.behind(tab, homework), meet);
  void l.chrome.tell();
  await l.pass(4);
  expect(l.server.minutes.length).toBeGreaterThanOrEqual(4);
  expect(l.saved.tells).toHaveLength(1);
});

it('leaves out a call on show in another page, but not a document with a hidden one, nor a streamed game', async () => {
  for (const [url, page, pictured] of [
    ['https://school.example/lesson', { frames: [meet], inFrames: { [meet]: { onShow: true } } }, false],
    ['https://school.example/lesson', { frames: ['https://x.example/'], inFrames: { 'https://x.example/': { live: true } } }, false],
    [homework, { frames: [meet] }, true], ['https://www.xbox.com/en-GB/play/launch/x', { live: true }, true],
  ] as const) {
    const l = await new Laptop().joined();
    l.chrome.open(url, structuredClone(page) as object);
    await l.pass(2);
    expect(l.server.minutes.length > 0, url + JSON.stringify(page)).toBe(pictured);
  }
});

it('closes a call that is not allowed, and tells nobody of one', async () => {
  const l = await new Laptop().joined();
  l.server.callRules = only({ allowed: ['meet'] });
  const tab = l.chrome.open(homework);
  await l.pass(1);
  l.chrome.go(tab, 'https://us02web.zoom.us/j/123');
  await settled(l);
  expect(tab.url).toBe(shut);
  expect(l.server.calls.size).toBe(0);
  l.chrome.go(tab, meet);
  await settled(l);
  expect(tab.url).toBe(meet);
});

it('opens calls at the time set, lets one going say goodbye for ten minutes, and keeps to it with home away', async () => {
  const l = await new Laptop().joined();
  l.server.callRules = only({ weekdays: { from: '17:05', to: '17:30' } });
  const tab = l.chrome.open(homework);
  await l.pass(1);
  l.online = false;
  l.chrome.go(tab, meet);
  await settled(l);
  expect(tab.url).toBe(shut);
  await l.pass(6);
  l.chrome.go(tab, meet);
  tab.page.live = true;
  await l.pass(30); // to 17:37
  expect(tab.url).toBe(meet);
  await l.pass(6);
  expect(tab.url).toBe(shut);
  l.online = true;
  await l.pass(2);
  expect(l.server.calls.size).toBe(1);
});

it('a new limit from home closes a call that is open', async () => {
  const l = await new Laptop().joined();
  const tab = l.chrome.open(meet, { live: true });
  await l.pass(2);
  expect(tab.url).toBe(meet);
  l.server.callRules = only({ allowed: [] });
  await l.pass(1);
  expect(tab.url).toBe(shut);
});

it('goes by the time at home, not by a clock the child has changed', async () => {
  const l = new Laptop();
  l.wrongBy = -3 * 3_600_000;
  await l.joined();
  l.server.callRules = only({ weekdays: { from: '14:00', to: '14:30' } });
  const tab = l.chrome.open(homework);
  await l.pass(1);
  l.chrome.go(tab, meet);
  await settled(l);
  expect(tab.url).toBe(shut);
});

it('tells home that a call upset the child, once for two presses', async () => {
  const l = await new Laptop().joined();
  expect(await l.chrome.tell()).toEqual({ ok: true, reached: 'home' });
  expect(await l.chrome.tell('https://evil.example/')).toBe('ignored');
  expect([...l.server.tells.values()]).toMatchObject([{ deviceId: 'laptop-1' }]);
  expect(l.server.sent.at(-1)).toMatch(/^\{"id":"[^"]+","at":"[^"]+"\}$/);
});

it('says so when it is only saved, and sends it later, after a restart too', async () => {
  const l = await new Laptop().joined();
  l.online = false;
  expect(await l.chrome.tell()).toEqual({ ok: true, reached: 'waiting' });
  await l.chrome.tell();
  l.chrome.restartBrowser();
  l.boot();
  l.online = true;
  await l.pass(3);
  expect(l.server.tells.size).toBe(1);
  expect(l.saved.tells).toEqual([]);
});

it('a laptop that is not joined does not pretend', async () => {
  const l = new Laptop();
  l.boot();
  expect(await l.chrome.tell()).toEqual({ ok: false });
});

it('with a server from before this, pictures go on and what the child said waits', async () => {
  const l = await new Laptop().joined();
  l.server.callRules = undefined;
  const tab = l.chrome.open(homework);
  expect(await l.chrome.tell()).toEqual({ ok: true, reached: 'waiting' });
  l.chrome.go(l.chrome.behind(tab, homework), meet);
  await l.pass(5);
  expect(l.server.minutes.length).toBeGreaterThan(3);
  expect(l.saved.problems).toEqual([]);
  l.server.callRules = null;
  await l.pass(2);
  expect([l.server.tells.size, l.server.calls.size]).toEqual([1, 1]);
});

it('never gives one child\'s calls, words or limits to another', async () => {
  const l = await new Laptop().joined();
  l.server.callRules = only({});
  const tab = l.chrome.open(homework);
  await l.pass(1);
  l.server.callRules = undefined; // takes neither, so both wait
  l.chrome.go(tab, meet);
  await settled(l);
  await l.chrome.tell();
  l.chrome.go(tab, homework);
  expect([l.saved.calls.length, l.saved.tells.length, l.saved.callRules !== null]).toEqual([1, 1, true]);
  l.server.places = [{ installId: 'another', childId: 'x', deviceId: 'gone', token: 'x' }]; // home was rebuilt, and has forgotten this laptop
  await l.pass(1);
  expect(await l.chrome.join({ code: 'WXYZ-6789' })).toEqual({ ok: true });
  expect([l.saved.calls, l.saved.tells, l.saved.callRules]).toEqual([[], [], null]);
  l.server.callRules = null;
  await l.pass(3);
  expect([l.server.tells.size, l.server.calls.size]).toEqual([0, 0]);
});
