import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test, vi } from 'vitest';
import { mustStillJoin } from '../../src/address.ts';
import { whoOpenedThis } from '../../src/enforce/look.ts';
import { draftOf, openHome } from './home.ts';
import { hamsters, homework, juniper, Laptop, leaving, cloudgame, rowan, said, told, video } from './laptop.ts';

// What people who tried to break it found. Each failed before it was mended.
const hour = 3_600_000;
const childline = 'https://www.childline.org.uk/';
const bitesize = 'https://www.bbc.co.uk/bitesize/x';
const viaGoogle = (to: string): string => 'https://www.google.com/url?q=' + encodeURIComponent(to) + '&sa=D&source=editors';
const real = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
async function online(set: (l: Laptop) => void = () => undefined, draft: object = draftOf(exampleRules.juniper), options: { old?: boolean } = {}) {
  const l = new Laptop({});
  const home = await openHome(() => l.time, options);
  onTestFinished(() => home.close());
  const alex = await home.parent();
  if (!options.old) await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draft as never });
  const place = await home.join();
  l.line = async () => place;
  set(l);
  await l.boot();
  return { l, home, alex, place, control: async () => (await alex('control', {})).children[0]! };
}

test.each([['finding-out', juniper], ['for-school', { ...juniper, schoolPastTrust: 'uses-fun' as const }]] as const)('%s and then Finished, over and over with no fun left, buys nothing', async (button, rules) => {
  const l = new Laptop({ rules: [rules], used: leaving(0) });
  const tab = l.chrome.open(hamsters);
  l.chrome.slip(tab, hamsters);
  await l.boot();
  let open = 0;
  for (const began = l.time; l.time - began < hour;) {
    await l.act({ what: 'press', button }, tab);
    await l.pass(1);
    await l.act({ what: 'finish' }, tab);
    for (let s = 0; s < 125; s += 5) { await l.pass(5); if (told(tab)?.cover === null) open += 5; }
  }
  expect(open).toBe(0);
});
test('a play page that moves on after the #, or by itself, is not one page for school', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = l.chrome.open(homework);
  await l.boot();
  const at = async (url: string) => { l.chrome.slip(tab, url); await l.look(); return told(tab)?.cover?.buttons ?? 'open'; };
  for (const url of ['https://www.youtube.com/tv#/watch?v=abc', 'https://www.youtube.com/embed/videoseries?list=UUgaming', 'https://www.youtube.com/embed/abc?list=PL1', 'https://www.youtube.com/', 'https://www.youtube.com/playlist?list=PL1', 'https://www.youtube.com/feed/trending']) expect(await at(url), url).toEqual([]);
  expect(await at(video)).toEqual(['for-school']);
  await l.act({ what: 'press', button: 'for-school' }, tab);
  expect(await at('https://www.youtube-nocookie.com/embed/abc')).toBe('open'); // the same video
  expect(await at('https://www.youtube-nocookie.com/embed/other')).toEqual(['for-school']);
  l.chrome.local.kept['enforce.rules'] = [{ ...juniper, sites: [{ domain: 'levels.example', path: null, kind: 'play' }] }];
  l.chrome.killWorker();
  await l.boot();
  await at('https://levels.example/#sums');
  await l.act({ what: 'press', button: 'for-school' }, tab);
  expect(await at('https://levels.example/#sums')).toBe('open');
  expect(await at('https://levels.example/#karts')).toEqual(['for-school']);
});
test('a saved game or another extension is not one of our own pages; a saved worksheet costs nothing', async () => {
  const after = async (url: string, frames: string[] = []) => {
    const l = new Laptop();
    l.chrome.open(url, { frames, canHold: false });
    await l.boot();
    await l.pass(600);
    return l.counted;
  };
  expect(await after('file:///home/chronos/karts.html')).toEqual({ fun: 600 });
  expect(await after('file:///home/chronos/x.html', ['https://games.example/'])).toEqual({ fun: 600 });
  expect(await after('chrome-extension://abcdefghijklmnop/game.html')).toEqual({ fun: 600 });
  // The other endings Chrome opens as a page, an ending in code, and another extension's blob.
  for (const end of ['htm', 'shtml', 'shtm', 'ehtml', 'xhtml', 'xhtm', 'xht', 'svg', 'svgz', 'mht', 'mhtml', 'eml', 'xml', 'rss', 'xsl', 'xslt', 'xbl', 'HTML', 'htm%6C', 'html?a#b']) expect.soft(await after('file:///home/chronos/karts.' + end), end).toEqual({ fun: 600 });
  expect.soft(await after('file:///home/chronos/karts%2Ehtml'), 'dot').toEqual({ fun: 600 });
  expect.soft(await after('blob:chrome-extension://abcdefghijklmnop/1b2c'), 'blob').toEqual({ fun: 600 });
  for (const url of ['blob:chrome-extension://fake/1b2c', 'file:///home/chronos/worksheet.pdf', 'file:///home/chronos/worksheet.pdf#a.html', 'file:///home/chronos/50%25%E9.pdf', 'file:///home/chronos/scan.png', 'chrome-extension://fake/day.html', 'chrome://settings/']) expect.soft(await after(url), url).toEqual({});
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = l.chrome.open('file:///home/chronos/x.html', { frames: ['https://www.youtube.com/shorts/a'], canHold: false });
  await l.boot();
  expect(tab.url).toContain('chrome-extension://fake/not-open.html#');
});
test('a blank tab opened from a blank tab belongs to whoever filled the first', () => {
  vi.stubGlobal('self', { origin: 'https://games.example' });
  for (const href of ['about:blank', 'about:srcdoc', '']) { vi.stubGlobal('opener', { location: { href } }); expect(whoOpenedThis()).toBe('https://games.example/'); }
  vi.stubGlobal('opener', { location: { href: 'https://games.example/play' } });
  expect(whoOpenedThis()).toBe('https://games.example/play');
  vi.unstubAllGlobals();
});
test('a blank tab with a game written into it is shut with the rest', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = l.chrome.open('about:blank', { opener: 'https://games.example/play' });
  await l.boot();
  expect(told(tab)?.cover).toBeTruthy();
});
test('a game site a parent opened as homework is covered at the end, never left, and says why it ends', async () => {
  const draft = draftOf(exampleRules.juniper);
  const { l, alex } = await online(undefined, { ...draft, sites: [...draft.sites, { domain: 'scratch.example', path: null, kind: 'just-play' }], days: { ...draft.days, school: { ...draft.days.school, funMinutes: 0 } } });
  await alex('press', { childId: 'child-1', id: 'o', press: { kind: 'open-site', site: { domain: 'scratch.example', path: null }, as: 'school', to: '2026-12-08T17:20:00Z' } });
  await l.pass(30);
  const tab = l.chrome.open('https://scratch.example/projects/7/editor');
  await l.look();
  await l.pass(12 * 60);
  l.chrome.killWorker();
  await l.boot(); // it must not be forgotten with the worker
  await l.pass(8 * 60);
  expect(told(tab)).toMatchObject({ cover: expect.anything(), game: false });
  expect(said(tab).join(' ')).toContain('homework');
});
test('homework with ";" in its address carries on with our worker dead, and only there', async () => {
  const l = new Laptop({ rules: [{ ...juniper, sites: [...juniper.sites, { domain: 'sums.example', path: null, kind: 'school' }, { domain: 'mixed.example', path: null, kind: 'school' }, { domain: 'mixed.example', path: '/games', kind: 'closed' }] }] });
  await l.boot();
  const whole = l.chrome.marks.find((m) => m.js?.includes('whole.js'));
  expect(whole?.matches).toEqual(expect.arrayContaining(['*://*.sums.example/*', '*://*.classroom.google.com/*']));
  for (const domain of ['mixed.example', 'docs.google.com', 'bbc.co.uk']) expect(whole?.matches?.some((m) => m.includes(domain)), domain).toBe(false);
});
test('Childline is never silent in a tab we had made silent', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  await l.boot();
  const tab = l.chrome.open(cloudgame);
  l.chrome.slip(tab, cloudgame);
  await l.look();
  expect(tab.mutedInfo.muted).toBe(true);
  const message = vi.spyOn(l.chrome.api.tabs, 'sendMessage');
  const script = vi.spyOn(l.chrome.api.scripting, 'executeScript');
  l.chrome.go(tab, childline);
  await l.look();
  expect(tab.mutedInfo.muted).toBe(false);
  // Only Chrome was spoken to, never the page.
  expect(message).not.toHaveBeenCalled();
  expect(script).not.toHaveBeenCalled();
});
test.each([['the game', cloudgame], ['Childline', childline]])('the laptop becomes another child\'s: a tab we made silent, now on %s, is heard again, and one the child had silenced is not', async (_, url) => {
  const l = new Laptop({ deviceId: 'laptop-1', rules: [juniper], used: leaving(0) });
  await l.boot();
  const tab = l.chrome.open(cloudgame);
  l.chrome.slip(tab, cloudgame);
  const quiet = l.chrome.tab(video);
  l.chrome.slip(quiet, video);
  quiet.mutedInfo.muted = true;
  await l.look();
  expect([tab.mutedInfo.muted, quiet.mutedInfo.muted]).toEqual([true, true]);
  // The join comes first in the queue, before any look at the new page.
  const joined = l.enforcer.becomes('laptop-2');
  l.chrome.go(tab, url);
  await joined;
  await l.enforcer.settled();
  expect(l.saved.deviceId).toBe('laptop-2');
  expect([tab.mutedInfo.muted, quiet.mutedInfo.muted]).toEqual([false, true]);
  expect(l.saved.muted).toEqual([]);
});
test('our own fault does not shut what a parent opened as homework', async () => {
  const l = new Laptop({ rules: [juniper], orders: [{ id: 'o', by: 'Alex', at: '2026-12-08T16:59:00Z', what: { kind: 'open-site', site: { domain: 'hamsters.example', path: null }, as: 'school', from: '2026-12-08T16:59:00Z', to: '2026-12-08T20:00:00Z' } }] as never });
  const tab = l.chrome.open(hamsters);
  await l.boot();
  l.decide = () => { throw new Error('x'); };
  await l.pass(60);
  expect(told(tab)?.cover ?? null).toBeNull();
});

test("four clock jumps away from home do not make today's fun start again", { timeout: 60_000 }, async () => {
  const { l, home } = await online();
  l.chrome.open(cloudgame);
  await l.pass(50 * 60);
  const jump = async (to: number) => { l.wrongBy = to; for (const a of l.chrome.alarms.values()) a.scheduledTime = l.now(); await l.pass(0); };
  for (let d = 1; d <= 4; d += 1) { home.net.online = false; await jump(d * 24 * hour); await l.pass(130); home.net.online = true; await l.pass(60); await jump(0); await l.pass(60); }
  expect(l.saved.used.find((u) => u.day === '2026-12-08')?.funSeconds ?? 0).toBeGreaterThan(49 * 60);
});
test('minutes played with the clock an hour fast, away from home, count today', async () => {
  const { l, home, control } = await online();
  l.chrome.open(cloudgame);
  await l.look();
  home.net.online = false;
  l.wrongBy = hour;
  await l.pass(30 * 60);
  home.net.online = true;
  await l.pass(3 * 60);
  expect((await control()).used.funSeconds).toBeGreaterThan(30 * 60);
});
test.each([['an hour', hour], ['a day', 24 * hour]])('started away from home with the clock put on by %s: an hour of fun counts today, at home and here', { timeout: 60_000 }, async (_, by) => {
  const { l, home, control } = await online();
  l.chrome.open(cloudgame);
  await l.look();
  home.net.online = false;
  l.chrome.killWorker();
  l.wrongBy = by;
  for (const a of l.chrome.alarms.values()) a.scheduledTime = l.now();
  await l.boot();
  await l.pass(60 * 60);
  home.net.online = true;
  await l.pass(60);
  const { day, funSeconds } = (await control()).used;
  expect(day).toBe('2026-12-08');
  expect(funSeconds).toBeGreaterThanOrEqual(59 * 60);
  // An hour and a minute were played, and one minute is charged for the jump. More than that would be counting twice.
  expect(funSeconds).toBeLessThanOrEqual(62 * 60);
  expect(l.saved.unsent).toEqual([]);
  expect(l.saved.used.map((u) => [u.day, u.funSeconds]).filter(([, s]) => s !== 0)).toEqual([[day, funSeconds]]);
});
test('what was said about homework with the clock an hour fast reaches home', async () => {
  const { l, home, alex } = await online();
  const tab = l.chrome.open(hamsters);
  await l.look();
  home.net.online = false;
  l.wrongBy = hour;
  await l.pass(60);
  await l.act({ what: 'press', button: 'for-school' }, tab);
  await l.act({ what: 'words', words: 'hamster project' }, tab);
  await l.pass(10 * 60);
  await l.act({ what: 'finish' }, tab);
  home.net.online = true;
  await l.pass(5 * 60);
  const { claims } = await alex('notes', { childId: 'child-1', localDate: null });
  expect(claims).toMatchObject([{ words: 'hamster project' }]);
  expect(Date.parse(claims[0]!.finishedAt!)).toBeLessThanOrEqual(l.time);
  expect(Date.parse(claims[0]!.to) - Date.parse(claims[0]!.from)).toBeGreaterThan(9 * 60_000);
});
test('an older server never sees more calls for it', async () => {
  const { l, home } = await online(undefined, undefined, { old: true });
  l.chrome.open(cloudgame);
  await l.pass(500);
  expect(home.sent.filter((s) => s.name === 'checkIn')).toHaveLength(1);
});
test('the clock put back while in use, then one failed call: a stop still arrives', { timeout: 40_000 }, async () => {
  const { l, home, alex, control } = await online((one) => { one.hold = 1; });
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.look();
  l.wrongBy = -3 * hour; // from here no alarm fires, as on a real Chromebook
  const ping = async () => { l.time += 20_000; return l.chrome.send({ kind: 'leftajar-page', do: { what: 'here' } }, tab); };
  await ping();
  home.net.online = false;
  await real(2500);
  home.net.online = true;
  await alex('press', { childId: 'child-1', id: 'stop-1', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: 60 } });
  for (let i = 0; i < 6; i += 1) { await ping(); await real(700); }
  expect((await control()).orders[0]?.laptops[0]?.arrival).toBe('done');
  l.chrome.killWorker();
  l.line = async () => null;
});
test('one page showing an alert does not hold up the rest while an update waits', { timeout: 30_000 }, async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(1) });
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.boot();
  const stuck = l.chrome.tab(homework);
  await l.look();
  const { sendMessage } = l.chrome.api.tabs;
  let asked = false;
  l.chrome.api.tabs.sendMessage = async (id, m) => { if (id !== stuck.id) return sendMessage(id, m); asked ||= m.kind === 'leftajar-typed'; return new Promise<never>(() => undefined); };
  const quiet = l.enforcer.quiet();
  await real(50);
  expect(asked).toBe(true);
  l.chrome.show(tab);
  await real(50); // seen in front first, or the time that passes below is counted as homework
  l.time += 120_000;
  l.chrome.events.onAlarm.emit({ name: 'enforce' });
  await real(6000);
  expect(told(tab)?.cover).toBeTruthy();
  expect(await quiet).toBe(false); // it could not say whether it holds words, so it is taken to
});
test('the worker killed while it silences a game: the sound still comes back', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(1) });
  const tab = l.chrome.open(hamsters, { playing: true });
  tab.audible = true;
  await l.boot();
  const { sendMessage } = l.chrome.api.tabs;
  const covering = new Promise<void>((done) => {
    l.chrome.api.tabs.sendMessage = async (id, m) => { if (m.cover) { done(); return new Promise<never>(() => undefined); } return sendMessage(id, m); };
  });
  l.time += 61_000;
  l.chrome.events.onAlarm.emit({ name: 'enforce' });
  await covering;
  l.chrome.killWorker();
  l.chrome.api.tabs.sendMessage = sendMessage;
  l.chrome.local.kept['enforce.used'] = leaving(30);
  await l.boot();
  expect([told(tab)?.cover ?? null, tab.mutedInfo.muted]).toEqual([null, false]);
});
test.each([true, false])('a clock that jumps forward while in use: home is asked before a game is shut (home there: %s)', { timeout: 40_000 }, async (there) => {
  const { l, home } = await online();
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.pass(120);
  l.wrongBy = 3 * hour;
  const { line } = l;
  l.line = async () => { await real(200); return line(); };
  home.net.online = there;
  const order = await l.act({ what: 'here' }, tab) as { cover: object | null };
  expect(order.cover ?? null).toBeNull();
  l.line = line;
  await l.pass(60);
  if (there) expect(told(tab)?.cover ?? null).toBeNull(); else expect(told(tab)?.cover).toBeTruthy();
});
test('a slow clock put right while in use, home away: home time is not left ahead (NR5)', { timeout: 40_000 }, async () => {
  const { l, home } = await online((one) => { one.wrongBy = -3 * hour; });
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.pass(120);
  home.net.online = false;
  l.wrongBy = 0;
  await l.look();
  await l.pass(60);
  expect(told(tab)?.cover ?? null).toBeNull();
});
test('the two minutes to finish outlive the worker', async () => {
  const { l, home } = await online();
  const other = await home.join();
  const tab = l.chrome.open(cloudgame, { playing: true });
  await l.pass(60);
  await other.call('sendCounted', { minutes: Array.from({ length: 60 }, (_, i) => ({ at: new Date(Date.parse('2026-12-08T16:00:00Z') - i * 60_000).toISOString(), as: 'fun' as const, seconds: 60, claimId: null })) });
  await l.pass(35);
  expect(told(tab)?.stop?.inMs).toBeGreaterThan(0);
  l.chrome.killWorker();
  await l.boot();
  expect(await l.act({ what: 'here' }, tab)).toMatchObject({ cover: null });
  await l.pass(130);
  expect(told(tab)?.cover).toBeTruthy();
});
test('the lid shut on a page for school: what was said ends when the page was left', async () => {
  const l = new Laptop();
  const tab = l.chrome.open(hamsters);
  await l.boot();
  await l.act({ what: 'press', button: 'for-school' }, tab);
  await l.pass(5 * 60);
  await l.sleep(90);
  await l.pass(120);
  const { claim } = l.saved.claims[0]!;
  expect(claim.finishedAt).not.toBeNull();
  expect(Date.parse(claim.to)).toBeLessThan(Date.parse('2026-12-08T17:08:00Z'));
});
test('a question nobody answered does not stop the child asking next week', async () => {
  const { l, home } = await online();
  const tab = l.chrome.open(cloudgame);
  await l.look();
  const ask = () => l.act({ what: 'ask', for: 'time', words: null }, tab);
  expect(await ask()).toContain('Saved for your grown-ups');
  expect(await ask()).toContain('already');
  await l.sleep(8 * 24 * 60);
  await l.pass(60);
  await home.family.cleanUp();
  expect(await ask()).toContain('Saved for your grown-ups');
});
test.each([['ask', false], ['ask', true], ['press', false], ['press', true]] as const)('a crafted address in one %s does not keep a stop away (worker killed: %s)', async (how, kill) => {
  const { l, alex, control } = await online(undefined, { ...draftOf(exampleRules.juniper), unlisted: 'ask' });
  const game = l.chrome.open(cloudgame);
  await l.pass(60);
  const long = (base: string) => base + 'a'.repeat(2000 - base.length - 2) + '/.x';
  if (how === 'ask') await l.chrome.send({ kind: 'leftajar-ours', url: long('https://long.example/'), do: { what: 'ask', for: 'site', words: null } });
  else { const tab = l.chrome.open(long('https://www.youtube.com/')); await l.look(); await l.act({ what: 'press', button: 'for-school' }, tab); }
  await l.enforcer.settled();
  await alex('press', { childId: 'child-1', id: 'stop', press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  await l.pass(120, { kill });
  expect(told(game)?.cover?.title).toContain('stopped fun');
  if (how === 'ask') expect((await control()).asks).toHaveLength(1);
});
test('a kept thing the contract will not take costs only itself', async () => {
  const { l, home, control } = await online();
  const good = { kind: 'time', id: 'good', at: '2026-12-08T17:00:00Z', minutes: 15, words: null };
  await l.enforcer.settled();
  home.net.online = false;
  await l.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'keep-ask', ask: { ...good } } });
  await l.enforcer.settled();
  const { line } = l;
  l.line = async () => { const place = await line(); return place && { ...place, call: (async (name: string, input: { id?: string }, signal: AbortSignal) => {
    if (name === 'ask' && input.id === 'good' && home.sent.filter((s) => s.name === 'nothing').length === 0) { home.sent.push({ name: 'nothing', body: '' }); throw Object.assign(new Error('not valid'), { name: 'ZodError' }); }
    return (place.call as unknown as (...a: unknown[]) => Promise<unknown>)(name, input, signal);
  }) as never }; };
  home.net.online = true;
  home.sent.length = 0;
  await l.pass(60);
  expect(home.sent.some((s) => s.name === 'checkIn')).toBe(true);
  expect(l.saved.asks.every((a) => !a.unsent)).toBe(true);
  expect((await control()).asks).toEqual([]);
});

const doors = [viaGoogle(childline), viaGoogle(bitesize), 'https://docs.google.com/', 'https://www.google.com/', 'https://www.google.co.uk/', 'https://forms.gle/AbCd', 'https://docs.google.com/a/school.example/document/d/1/edit', 'https://docs.google.com/open?id=1', 'https://slides.google.com/'];
test.each([['no fun left', juniper, 0, 17], ['unlisted sites need a yes', rowan, null, 17], ['fun hours over', juniper, null, 19.5]] as const)('Google and homework open by their front doors: %s', async (_name, rules, left, at) => {
  const l = new Laptop({ rules: [rules], used: left === null ? [] : leaving(left) });
  l.time = Date.parse('2026-12-08T00:00:00Z') + at * hour;
  await l.boot();
  for (const url of doors) {
    expect.soft(l.chrome.routed(url), url).toBe(url);
    const tab = l.chrome.open(url);
    await l.look();
    expect.soft(told(tab)?.cover ?? null, url).toBeNull();
  }
  await l.pass(300);
  expect(l.counted['fun'] ?? 0).toBe(0);
  for (const url of ['https://docs.google.com/a/school.example/document/d/e/2PACX/pub', 'https://photos.google.com/search/_tv_Videos']) if (rules === juniper) expect.soft(l.chrome.routed(url), url).not.toBe(url);
  expect(JSON.stringify(l.chrome.local.kept)).not.toContain('childline');
});
// A finished minute waiting to go and one still being noted, after the clock was put right: they must not share a minute.
test.each([['both dated wrong', '17:59'], ['only the note dated wrong', '16:59']])('one unsent minute and one note, %s: both reach home', async (_, unsentAt) => {
  const { l, home, control } = await online();
  home.net.online = false;
  l.chrome.killWorker();
  l.chrome.local.kept['enforce.unsent'] = [{ at: '2026-12-08T' + unsentAt + ':00.000Z', as: 'fun', seconds: 60, claimId: null }];
  l.chrome.local.kept['enforce.notes'] = [{ at: '2026-12-08T18:00:00.000Z', as: 'fun', ms: 60_000, claimId: null }];
  l.chrome.local.kept['enforce.clock'] = { wall: l.time, steady: 0, run: 'before', offsetMs: hour }; // the laptop was an hour ahead, until home says
  home.net.online = true;
  await l.boot();
  await l.pass(120);
  expect((await control()).used.funSeconds).toBe(120);
  expect([l.saved.unsent, l.saved.notes]).toEqual([[], []]);
});
test('a link to a help site can be neither asked about nor called school, and one to a game opens no game', async () => {
  const l = new Laptop({ rules: [juniper], used: leaving(0) });
  await l.boot();
  const url = viaGoogle(childline);
  await l.chrome.send({ kind: 'leftajar-ours', url, do: { what: 'press', button: 'for-school' } });
  await l.chrome.send({ kind: 'leftajar-ours', url, do: { what: 'ask', for: 'site', words: null } });
  await l.enforcer.settled();
  expect([l.saved.claims ?? [], l.saved.asks ?? []]).toEqual([[], []]);
  const tab = l.chrome.open(viaGoogle(cloudgame));
  l.chrome.slip(tab, viaGoogle(cloudgame));
  await l.look();
  expect(told(tab)?.cover).toBeTruthy();
});
test('a site with a tilde in its address opens in Chrome too, however it is written', async () => {
  for (const path of ['/%7Esmith', '/~smith']) {
    const l = new Laptop({ rules: [{ ...juniper, sites: [{ domain: 'school.example', path, kind: 'school' }] }], used: leaving(0) });
    await l.boot();
    for (const url of ['https://school.example/%7Esmith/sums', 'https://school.example/~smith/sums']) expect(l.chrome.routed(url), path + ' ' + url).toBe(url);
  }
});
test('a closed path with @ in it is shut in Chrome too, however it is written, and an open one opens', async () => {
  for (const path of ['/@name', '/%40name', '/(caf%C3%A9)']) {
    const other = path.includes('caf') ? '/%28caf%c3%a9%29' : path === '/@name' ? '/%40name' : '/@name';
    for (const kind of ['closed', 'school'] as const) {
      // With no fun left a closed page only shows as closed inside a site that is otherwise open.
      const rest = kind === 'closed' ? [{ domain: 'video.example', path: null, kind: 'school' as const }] : [];
      const l = new Laptop({ rules: [{ ...juniper, sites: [...rest, { domain: 'video.example', path, kind }] }], used: leaving(0) });
      await l.boot();
      if (kind === 'closed') expect(l.chrome.routed('https://video.example/other')).toBe('https://video.example/other');
      for (const url of ['https://video.example' + path, 'https://video.example' + other + '/more']) {
        if (kind === 'school') expect(l.chrome.routed(url), path + ' ' + url).toBe(url);
        else expect(l.chrome.routed(url), path + ' ' + url).not.toBe(url);
      }
    }
  }
});
test('a sign in a long path does not make the pattern too large for Chrome, and a star in code is not any page', async () => {
  const long = '/(sums),' + 'b'.repeat(72);
  const l = new Laptop({ rules: [{ ...juniper, sites: [{ domain: 'school.example', path: long, kind: 'school' }, { domain: 'star.example', path: '/%2A', kind: 'school' }] }], used: leaving(0) });
  await l.boot();
  expect(l.chrome.routed('https://school.example' + long)).toBe('https://school.example' + long);
  // Chromium 151 took 89 letters, and a sign that may be in code is as large as five.
  expect(l.chrome.now.map((r) => r.condition.regexFilter ?? '').filter((p) => p.includes('sums') && p.includes('%28'))).toEqual([]);
  expect(l.chrome.routed('https://star.example/game')).not.toBe('https://star.example/game');
  expect(JSON.stringify(l.chrome.marks)).not.toContain('star.example');
});
test('what the first check-in brings is acted on at once, not when the held one after it ends', { timeout: 20_000 }, async () => {
  const { l, place } = await online((one) => { one.hold = 6; one.line = async () => null; });
  const tab = l.chrome.open(hamsters);
  await l.look();
  l.line = async () => place; // it joins
  l.chrome.events.onAlarm.emit({ name: 'enforce' });
  await real(2000);
  expect(told(tab)?.strip).toBeTruthy();
  l.line = async () => null;
  await l.enforcer.settled();
});
test('a video for school that moves on by itself buys no minutes for the next one', async () => {
  const l = new Laptop({ rules: [{ ...juniper, schoolPastTrust: 'uses-fun' }], used: leaving(0) });
  const tab = l.chrome.open(video);
  l.chrome.slip(tab, video);
  await l.boot();
  await l.act({ what: 'press', button: 'for-school' }, tab);
  expect(told(tab)?.cover).toBeNull();
  await l.pass(60);
  l.chrome.slip(tab, 'https://www.youtube.com/watch?v=next');
  await l.look();
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
});

// The account taken off the laptop and added again: a fresh copy, with no rules and nobody joined.
const fresh = async (mustJoin: boolean | null, saved: ConstructorParameters<typeof Laptop>[0] = {}): Promise<Laptop> => { const l = new Laptop(saved); l.mustJoin = async () => mustJoin; return l; };
const shutPage = (url: string): string => 'chrome-extension://fake/not-open.html#' + url;
test('taken off and added again, where a laptop must join: fun is shut, homework and help are not, and nothing is called a fault', async () => {
  const l = await fresh(true);
  const [game, doc, help] = [cloudgame, homework, childline].map((url) => l.chrome.open(url));
  await l.boot();
  expect(told(game!)?.cover).toMatchObject({ title: 'This laptop is not set up yet', buttons: [], ask: null, fault: false });
  expect([told(doc!)?.cover ?? null, help!.page.heard]).toEqual([null, []]);
  for (const url of [cloudgame, video, hamsters, bitesize + '/..%2Fgames']) expect(l.chrome.routed(url), url).toBe(shutPage(url));
  for (const url of [homework, childline, 'https://www.google.com/search?q=a', 'https://accounts.google.com/signin']) expect(l.chrome.routed(url), url).toBe(url);
  expect(await l.act({ what: 'here' }, game)).toMatchObject({ cover: { title: 'This laptop is not set up yet' } });
  await l.pass(120);
  expect([l.saved.trouble ?? null, l.counted]).toEqual([null, {}]);
  // Its own page knows why, with our worker awake or not.
  const mine = await l.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'view' } });
  expect(mine).toMatchObject({ ok: true, value: { cover: { title: 'This laptop is not set up yet' }, trouble: null } });
  // A grown-up joins it. Nobody has set limits yet, so nothing is stopped.
  l.mustJoin = async () => false;
  await l.pass(30);
  expect([told(game!)?.cover, l.chrome.routed(cloudgame), l.chrome.floor]).toEqual([null, cloudgame, []]);
});
test('a slow start locks nobody out, and Chrome falling silent later opens nothing', async () => {
  const l = await fresh(null);
  const tab = l.chrome.open(cloudgame);
  await l.boot();
  expect([tab.page.heard, l.chrome.routed(cloudgame)]).toEqual([[], cloudgame]);
  l.mustJoin = async () => true;
  await l.pass(30);
  expect(told(tab)?.cover?.title).toBe('This laptop is not set up yet');
  l.mustJoin = async () => null;
  await l.pass(60);
  expect(l.chrome.routed(cloudgame)).toBe(shutPage(cloudgame));
});
test('rules are what count once there are any, whatever Google says about joining', async () => {
  const l = await fresh(true, { rules: [juniper] });
  const tab = l.chrome.open(cloudgame);
  await l.boot();
  expect([told(tab)?.cover, told(tab)?.strip?.time]).toEqual([null, '1 hr of fun left']);
});
test('who must join: only a laptop that has not, only where Google says so, and nobody is asked for one that has', async () => {
  const asks = (get: () => Promise<object>) => { vi.stubGlobal('chrome', { storage: { managed: { get } } }); return get; };
  onTestFinished(() => { vi.unstubAllGlobals(); });
  asks(async () => ({ mustJoin: true }));
  expect(await mustStillJoin({ joined: null })).toBe(true);
  for (const answer of [{}, { mustJoin: false }, { mustJoin: 'true' }]) { asks(async () => answer); expect(await mustStillJoin({ joined: null })).toBe(false); }
  const asked = vi.fn(asks(async () => ({ mustJoin: true })));
  asks(asked);
  expect(await mustStillJoin({ joined: { deviceId: 'one', token: 'x'.repeat(32), childName: 'Juniper', typedOrigin: null } })).toBe(false);
  expect(asked).not.toHaveBeenCalled();
  vi.useFakeTimers();
  onTestFinished(() => { vi.useRealTimers(); });
  asks(() => new Promise(() => undefined));
  const slow = mustStillJoin({ joined: null });
  await vi.advanceTimersByTimeAsync(3100);
  expect(await slow).toBeNull();
});
