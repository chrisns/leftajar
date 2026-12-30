import { helpSites, type Order } from '@leftajar/contract';
import { decide } from '@leftajar/rules';
import { expect, test } from 'vitest';
import type { State } from '../../src/enforce/state.ts';
import { viewOf } from '../../src/enforce/view.ts';
import { matches } from './fake-chrome.ts';
import { hamsters, help, homework, juniper, Laptop, leaving, cloudgame, rowan, said, start, told, video } from './laptop.ts';

const notOpen = (url: string): string => 'chrome-extension://fake/not-open.html#' + url;
const drive = 'https://drive.google.com/drive/my-drive';

test('fun runs out: the page is told beforehand, then shut, and only fun', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(12) });
  const doc = laptop.chrome.open(homework);
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  // It holds its own deadline, so it stops with our worker dead.
  expect(told(tab)?.stop?.inMs).toBe(12 * 60_000);
  await laptop.pass(11.5 * 60);
  expect(said(tab)).toEqual(['About 10 min of fun left today. Find a place to stop.', 'About 3 min of fun left today. Save now.']);
  await laptop.pass(31);
  expect(told(tab)).toMatchObject({ cover: { title: "Today's fun time is used up", ask: 'time' }, game: true });
  expect(tab.mutedInfo.muted).toBe(true);
  expect(doc.page.heard.some((h) => h.cover ?? h.stop)).toBe(false);
  for (const url of [homework, drive, 'https://www.bbc.co.uk/bitesize/x', 'https://www.google.com/search?q=a', ...helpSites.map((d) => `https://${d}/`)]) expect(laptop.chrome.routed(url), url).toBe(url);
  for (const url of [cloudgame, video, 'https://games.example/']) expect(laptop.chrome.routed(url), url).toBe(notOpen(url));
});
test('over a page nobody has judged, no words say that homework still works: it may be homework that was shut', async () => {
  const stop: Order = { id: 's', by: 'Alex', at: '2026-12-08T16:59:00Z', what: { kind: 'stop-fun', from: '2026-12-08T16:59:00Z', to: '2026-12-08T18:00:00Z' } };
  const [usedUp, ended] = ["Today's fun time is used up", 'Fun time has ended'];
  for (const [saved, late, title] of [[{ used: leaving(0) }, 0, usedUp], [{ orders: [stop] }, 0, ended], [{}, 3 * 3600, ended]] as [object, number, string][]) {
    const laptop = new Laptop({ rules: [juniper], ...saved });
    laptop.time += late * 1000;
    const [unlisted, game] = [laptop.chrome.open(hamsters), laptop.chrome.open(cloudgame)];
    await laptop.boot();
    await laptop.pass(180); // what was open has its two minutes
    expect(told(unlisted)?.cover).toMatchObject({ title, body: 'What you were doing is kept here.' });
    expect(told(game)?.cover).toMatchObject({ body: expect.stringContaining('Homework sites still work') });
    // Not opened at all, so nothing of it is kept.
    const view = viewOf({ data: laptop.saved } as State, laptop.time, decide, hamsters);
    expect(view.cover).toMatchObject({ title, body: 'That is why this page is not open. It is on no list yet.' });
  }
});
test('a paused little box behind homework is warned, shut and put away as fun ends', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(12) });
  const box = laptop.chrome.open(video, { boxed: true });
  laptop.chrome.tab(homework);
  await laptop.boot();
  await laptop.pass(11.5 * 60);
  expect(said(box)).toEqual(['About 10 min of fun left today. Find a place to stop.', 'About 3 min of fun left today. Save now.']);
  await laptop.pass(31);
  expect([told(box)?.cover?.title, box.mutedInfo.muted, box.page.boxed]).toEqual(["Today's fun time is used up", true, false]);
});
test('a paused little box whose fun is ended from afar gets the same two minutes as a page on show', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(12) });
  const box = laptop.chrome.open(video, { boxed: true });
  laptop.chrome.tab(homework);
  await laptop.boot();
  await laptop.pass(60);
  laptop.decide = (question) => decide({ ...question, used: leaving(0)[0]! }); // another laptop used the rest
  await laptop.look();
  expect([told(box)?.cover ?? null, told(box)?.stop?.inMs]).toEqual([null, 120_000]);
});
test('more time: the curtain lifts and the sound comes back, but not to a tab the child had silenced', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  await laptop.boot();
  const tab = laptop.chrome.open(cloudgame);
  laptop.chrome.slip(tab, cloudgame);
  const quiet = laptop.chrome.tab(video);
  laptop.chrome.slip(quiet, video);
  quiet.mutedInfo.muted = true;
  await laptop.look();
  expect([told(tab)?.cover, tab.mutedInfo.muted]).toEqual([expect.anything(), true]);
  laptop.chrome.killWorker();
  laptop.chrome.local.kept['enforce.orders'] = [{ id: 'o', by: 'Alex', at: '2026-12-08T17:00:00Z', what: { kind: 'give', day: '2026-12-08', minutes: 15 } }];
  await laptop.boot();
  expect([told(tab)?.cover, tab.mutedInfo.muted, quiet.mutedInfo.muted]).toEqual([null, false, true]);
});
test('homework covered because the laptop is closed: a child unmutes it, it is silent again at the next look, and is heard once it opens', async () => {
  const early = { funCloses: '16:00', laptopCloses: '16:30' };
  const laptop = new Laptop({ rules: [{ ...juniper, nights: { beforeSchool: early, other: early } }] });
  const tab = laptop.chrome.open(homework);
  await laptop.boot();
  await laptop.look();
  expect([told(tab)?.cover?.title, tab.mutedInfo.muted]).toEqual([expect.any(String), true]);
  const heard = tab.page.heard.length;
  tab.mutedInfo.muted = false; // from the tab's own menu
  tab.audible = tab.page.playing = true;
  await laptop.look();
  // Nothing new was said: that is why it used to be left alone.
  expect([tab.mutedInfo.muted, tab.page.playing, tab.page.heard.length - heard]).toEqual([true, false, 0]);
  laptop.chrome.killWorker();
  laptop.chrome.local.kept['enforce.rules'] = [structuredClone(juniper)];
  await laptop.boot();
  expect([told(tab)?.cover, tab.mutedInfo.muted]).toEqual([null, false]);
});
test('a fault of ours does not mute a tab at every look: the page may still be inside its time', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  laptop.decide = () => { throw new Error('broken'); };
  await laptop.look();
  expect(told(tab)?.cover?.fault).toBe(true);
  tab.mutedInfo.muted = false;
  await laptop.look();
  expect(tab.mutedInfo.muted).toBe(false);
});
test('fun closes for the night, and homework has no closing time', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(hamsters);
  laptop.time = Date.parse('2026-12-08T18:55:00Z');
  await laptop.boot();
  expect(said(tab)).toEqual(['About 5 min until fun closes. Save now.']);
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  expect(told(tab)).toMatchObject({ cover: null, stop: null });
  await laptop.pass(600);
  expect(told(tab)?.cover).toBeNull();
  await laptop.act({ what: 'finish' }, tab);
  // Not a game on the parents' list: it may hold a drawing, so it is covered and never left.
  expect(told(tab)).toMatchObject({ cover: { title: 'Fun time has ended', buttons: ['for-school'] }, game: false });
});
test('near bedtime the sign on homework says when the laptop closes, not how much fun is left', async () => {
  const night = { funCloses: '17:05', laptopCloses: '17:08' };
  const laptop = new Laptop({ rules: [{ ...juniper, nights: { beforeSchool: night, other: night } }] });
  const doc = laptop.chrome.open(homework);
  await laptop.boot();
  expect(told(doc)?.strip).toMatchObject({ counts: 'homework', time: '8 min until the laptop closes' });
});
test('a warning that no page could show is said at the next look, and once', async () => {
  const night = { funCloses: '17:05', laptopCloses: '17:08' };
  const laptop = new Laptop({ rules: [{ ...juniper, nights: { beforeSchool: night, other: night } }] });
  const doc = laptop.chrome.open(homework, { canHold: false });
  await laptop.boot();
  expect(said(doc)).toEqual([]);
  doc.page.canHold = true;
  await laptop.look();
  expect(said(doc)).toEqual(['About 8 min until the laptop closes. Finish what you are writing.']);
  await laptop.look();
  expect(doc.page.heard.filter((h) => h.say?.length)).toHaveLength(1);
});
test('a hidden tab with music on hearing the warning does not use it up', async () => {
  const night = { funCloses: '17:05', laptopCloses: '17:08' };
  const laptop = new Laptop({ rules: [{ ...juniper, nights: { beforeSchool: night, other: night } }] });
  const music = laptop.chrome.open(homework);
  music.audible = true;
  const doc = laptop.chrome.tab(homework, { canHold: false });
  await laptop.boot();
  expect([said(music).length, said(doc)]).toEqual([1, []]);
  doc.page.canHold = true;
  await laptop.look();
  expect(said(doc)).toEqual(['About 8 min until the laptop closes. Finish what you are writing.']);
});
test('a covered tab the child had muted is still not thrown away, and stays muted', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = laptop.chrome.open(video);
  tab.mutedInfo.muted = true;
  await laptop.boot();
  expect(told(tab)?.cover).toBeTruthy();
  expect([tab.autoDiscardable, tab.mutedInfo.muted]).toEqual([false, true]);
});
test('the strip and My time count down to whatever comes first', async () => {
  const laptop = new Laptop();
  laptop.time = Date.parse('2026-12-08T18:55:00Z');
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  expect(told(tab)?.strip?.time).toBe('5 min until fun closes');
  const view = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'view' } });
  expect(view).toMatchObject({ value: { fun: '5 min', trust: '5 min' } });
});
test('free time for finding out counts to closing time too, and ordinary minutes read as before', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'finding-out' }, tab);
  expect(told(tab)?.strip?.time).toBe('30 min free left');
  await laptop.act({ what: 'finish' }, tab);
  laptop.time = Date.parse('2026-12-08T18:55:00Z');
  await laptop.act({ what: 'press', button: 'finding-out' }, tab);
  expect(told(tab)?.strip?.time).toBe('5 min until fun closes');
});
test('a stop in five minutes shows on the strip, and the minutes are kept', async () => {
  const laptop = new Laptop({ rules: [juniper], orders: [{ id: 'o', by: 'Alex', at: '2026-12-08T17:00:00Z', what: { kind: 'stop-fun', from: '2026-12-08T17:05:00Z', to: '2026-12-08T18:00:00Z' } }] });
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  expect(told(tab)?.strip?.time).toBe('5 min until fun closes');
  const view = await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'view' } });
  expect(view).toMatchObject({ value: { fun: '1 hr' } });
});
test('a site opened for a while says when it closes', async () => {
  const site = { domain: 'race.example', path: null };
  const laptop = new Laptop({ rules: [{ ...juniper, unlisted: 'ask' }], orders: [{ id: 'o', by: 'Alex', at: '2026-12-08T16:58:00Z', what: { kind: 'open-site', site, as: 'just-play', from: '2026-12-08T16:58:00Z', to: '2026-12-08T17:08:00Z' } }] });
  const tab = laptop.chrome.open('https://race.example/');
  await laptop.boot();
  expect(told(tab)?.strip?.time).toBe('8 min until this site closes');
});
test('what the network rules cannot see is still shut', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open('https://www.youtube.com/');
  await laptop.boot();
  laptop.chrome.go(tab, 'https://www.youtube.com/%73horts/abc');
  expect(tab.url).toContain('%73horts'); // it slipped past Chrome's own rules
  await laptop.look();
  expect(told(tab)?.cover?.title).toBe('This site is closed');
  laptop.chrome.slip(tab, 'https://www.youtube.com/shorts/abc'); // a move inside the page
  await laptop.look();
  expect(told(tab)?.cover?.title).toBe('This site is closed');
  laptop.chrome.slip(tab, 'https://www.youtube.com/');
  await laptop.look();
  expect(told(tab)?.cover).toBeNull();
});
test('a page open since before we were installed is given our script; one that cannot hold it is moved off', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = laptop.chrome.open(cloudgame, { script: false });
  const odd = laptop.chrome.tab('data:text/html,game', { canHold: false });
  await laptop.boot();
  expect(told(tab)?.cover).toBeTruthy();
  expect(odd.url).toBe(notOpen('data:text/html,game'));
});
test('NR4: a typed data: page is moved off while there is still fun left', async () => {
  const laptop = new Laptop();
  laptop.chrome.open(homework);
  await laptop.boot();
  const odd = laptop.chrome.tab('data:text/html,<iframe src="https://games.example/"></iframe>', { canHold: false });
  await laptop.look();
  expect(odd.url).toBe(notOpen('data:text/html,<iframe src="https://games.example/"></iframe>'));
  // Chrome refuses an address over 2 MB, and then the page would stay.
  const long = laptop.chrome.tab('data:text/html,' + ' '.repeat(2_000_000), { canHold: false });
  await laptop.look();
  expect([long.url.startsWith(notOpen('data:')), long.url.length < 200_000]).toEqual([true, true]);
});
test('the browser restarts and our worker never does: fun is shut, homework is not', async () => {
  const laptop = new Laptop();
  laptop.chrome.open(cloudgame);
  await laptop.boot();
  expect(laptop.chrome.routed(cloudgame)).toBe(cloudgame);
  laptop.chrome.closeBrowser();
  for (const url of [cloudgame, hamsters, video, 'https://docs.google.com/document/d/e/2PACX/pub']) expect(laptop.chrome.routed(url), url).toBe(notOpen(url));
  for (const url of [homework, drive, help, 'https://sums.example/7', 'https://accounts.google.com/signin']) expect(laptop.chrome.routed(url), url).toBe(url);
});
test('an ordinary morning: the browser starts again, our worker with it, and fun opens at once with the count kept', async () => {
  const laptop = new Laptop();
  laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(300);
  laptop.chrome.closeBrowser();
  await laptop.boot();
  expect(laptop.chrome.routed(cloudgame)).toBe(cloudgame);
  const tab = laptop.chrome.open(cloudgame);
  await laptop.look();
  expect([laptop.counted, told(tab)?.strip?.time, told(tab)?.cover]).toEqual([{ fun: 300 }, '55 min of fun left', null]);
});
test('pages that are not homework carry a mark, and homework and help never do', async () => {
  const laptop = new Laptop();
  await laptop.boot();
  const marked = (url: string): boolean => laptop.chrome.marks.some((m) => m.js!.includes('mark.js') && m.matches!.some((p) => matches(p, url)) && !(m.excludeMatches ?? []).some((p) => matches(p, url)));
  for (const url of [cloudgame, hamsters, 'https://docs.google.com/document/d/e/2PACX/pub', 'https://docs.google.com/a/school.example/document/d/e/2PACX/pub', 'https://photos.google.com/search/x', 'https://www.youtube-nocookie.com/embed/x', 'https://www.bbc.co.uk/bitesizegames']) expect(marked(url), url).toBe(true);
  for (const url of [homework, drive, help, 'https://docs.google.com/', 'https://docs.google.com/u/0/', 'https://docs.google.com/a/school.example/document/d/1/edit', 'https://www.google.com/', 'https://www.google.com/url?q=x', 'https://forms.gle/x', 'https://www.bbc.co.uk/bitesize/x', 'https://www.bbc.co.uk/bitesize']) expect(marked(url), url).toBe(false);
});
test('the rules engine breaks: homework and help carry on, an open game keeps its deadline, no new fun opens', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame);
  const doc = laptop.chrome.open(homework);
  await laptop.boot();
  laptop.decide = () => { throw new Error('broken at https://cloudgame.example/secret'); };
  await laptop.pass(60);
  expect(told(tab)?.cover?.fault).toBe(true); // the page itself ignores this while it still has time: see scripts/browser.ts
  expect(told(doc)?.cover ?? null).toBeNull();
  expect([laptop.chrome.routed(hamsters), laptop.chrome.routed(homework), laptop.chrome.routed('https://sums.example/'), laptop.chrome.routed(help)]).toEqual([notOpen(hamsters), homework, 'https://sums.example/', help]);
  expect(laptop.saved.trouble).toContain('(address)');
});
test('the rules engine breaks: an open game keeps its sound until its own deadline, and is silenced then', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(50) });
  const tab = laptop.chrome.open(cloudgame, { playing: true });
  await laptop.boot();
  laptop.decide = () => { throw new Error('broken'); };
  const state = (): unknown => [tab.mutedInfo.muted, tab.page.playing];
  for (let minutes = 7; minutes < 50; minutes += 7) { await laptop.pass(7 * 60); expect(state(), minutes + ' min').toEqual([false, true]); }
  await laptop.pass(2 * 60);
  expect(state()).toEqual([true, false]);
});
test('news is kept while a page ignores our fault, and is not taken for said', async () => {
  const laptop = new Laptop({ rules: [juniper], news: [{ id: 'n', at: start, text: 'Alex said yes', said: false }] });
  laptop.chrome.open(cloudgame).page.until = start + 60_000;
  laptop.decide = () => { throw new Error('broken'); };
  await laptop.boot();
  expect(laptop.saved.news[0]?.said).toBe(false);
  await laptop.pass(90);
  expect(laptop.saved.news[0]?.said).toBe(true);
});
test('a page that answers nothing is silenced when its time is up, and not for a fault of ours', async () => {
  for (const [fault, muted] of [[true, false], [false, true]] as const) {
    const laptop = new Laptop();
    const tab = laptop.chrome.open(cloudgame, { playing: true });
    await laptop.boot();
    tab.page.stuck = true;
    if (fault) { laptop.decide = () => { throw new Error('broken'); }; await laptop.look(); }
    else { laptop.chrome.killWorker(); laptop.chrome.local.kept['enforce.used'] = leaving(0); await laptop.boot(); }
    expect([tab.mutedInfo.muted, tab.page.playing], fault ? 'a fault' : 'no time left').toEqual([muted, !muted]);
  }
}, 40_000);
test('a game moves to Childline while we are speaking to it: no script of ours goes in, no cover, and its sound comes back', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  await laptop.boot();
  const tab = laptop.chrome.open(cloudgame, { script: false });
  laptop.chrome.slip(tab, cloudgame);
  const { sendMessage } = laptop.chrome.api.tabs;
  const spokenTo: string[] = [];
  laptop.chrome.api.tabs.sendMessage = async (id, message) => {
    spokenTo.push(tab.url);
    if (tab.url === cloudgame) laptop.chrome.go(tab, help);
    return sendMessage(id, message);
  };
  await laptop.look();
  expect({ at: tab.url, spokenTo, script: tab.page.script, covers: tab.page.heard.map((h) => h.cover?.title), muted: tab.mutedInfo.muted }).toEqual({ at: help, spokenTo: [cloudgame], script: false, covers: [], muted: false });
});
test('a playing game moves to Childline just after we looked: nothing of ours runs there, and it is never silenced', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  await laptop.boot();
  const tab = laptop.chrome.open(cloudgame, { script: false });
  laptop.chrome.slip(tab, cloudgame);
  tab.audible = true;
  const { scripting, tabs, storage } = laptop.chrome.api;
  const { executeScript } = scripting;
  const { update } = tabs;
  const { set } = storage.local;
  const ran: string[] = [];
  const silenced: string[] = [];
  let looked = false;
  scripting.executeScript = async (what) => { ran.push(tab.url); looked = true; return executeScript(what); };
  tabs.update = async (id, change) => { if (change.muted) silenced.push(tab.url); return update(id, change); };
  // The count is saved between the look and the orders.
  storage.local.set = async (values) => { await set(values); if (looked && tab.url === cloudgame) laptop.chrome.go(tab, help); };
  await laptop.look();
  expect(tab.url).toBe(help);
  expect([ran.filter((url) => url === help), silenced]).toEqual([[], []]);
});
test('a game cannot dodge the cover by changing the end of its own address', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  await laptop.boot();
  const tab = laptop.chrome.open(cloudgame, { script: false });
  laptop.chrome.slip(tab, cloudgame);
  const { sendMessage } = laptop.chrome.api.tabs;
  let moves = 0;
  laptop.chrome.api.tabs.sendMessage = async (id, message) => { if (moves < 5) laptop.chrome.slip(tab, cloudgame + '#' + String(moves += 1)); return sendMessage(id, message); };
  await laptop.look();
  expect([tab.page.script, told(tab)?.cover?.title, tab.mutedInfo.muted]).toEqual([true, expect.any(String), true]);
});
test('saved rules that cannot be read are not the same as none', async () => {
  const laptop = new Laptop({ rules: [{ ...juniper, trustMinutes: 'lots' } as never] });
  const doc = laptop.chrome.open('https://sums.example/7');
  await laptop.boot();
  expect(laptop.chrome.routed(cloudgame)).toBe(notOpen(cloudgame));
  expect(laptop.chrome.routed('https://sums.example/7')).toBe('https://sums.example/7'); // the family's own list is saved from them
  expect(told(doc)?.cover ?? null).toBeNull();
  expect(laptop.saved.rules).toHaveLength(1); // and they are left for a later version to read
});
test('one video for school opens, and only that one', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  await laptop.boot();
  await laptop.chrome.send({ kind: 'leftajar-ours', url: video, do: { what: 'press', button: 'for-school' } });
  await laptop.enforcer.settled();
  expect(laptop.chrome.routed(video)).toBe(video);
  expect(laptop.chrome.routed('https://m.youtube.com/watch?t=4&v=abc')).toBe('https://m.youtube.com/watch?t=4&v=abc');
  for (const url of ['https://www.youtube.com/watch?v=abcd', 'https://www.youtube.com/watch?v=x&w=abc', 'https://www.youtube.com/', 'https://evil.example/watch?v=abc']) expect(laptop.chrome.routed(url), url).toBe(notOpen(url));
});
test.each(['first on the list', 'opened for a while by a parent'])('the front page of a play site for school opens that page and no other play: a site %s', async (how) => {
  const site = { domain: 'levels.example', path: null };
  const page = 'https://levels.example/';
  const span = { from: '2026-12-08T16:00:00Z', to: '2026-12-08T18:00:00Z' };
  const laptop = new Laptop({ used: leaving(0), ...(how === 'first on the list' ? { rules: [{ ...juniper, sites: [{ ...site, kind: 'play' }, ...juniper.sites] }] }
    : { rules: [juniper], orders: [{ id: 'o', by: 'Alex', at: span.from, what: { kind: 'open-site', site, as: 'play', ...span } }] }) });
  await laptop.boot();
  const press = async (url: string): Promise<void> => {
    await laptop.chrome.send({ kind: 'leftajar-ours', url, do: { what: 'press', button: 'for-school' } });
    await laptop.enforcer.settled();
  };
  const others = ['https://www.youtube.com/', video, page + 'other', page + '?a'];
  await press(page);
  expect(laptop.chrome.routed(page)).toBe(page);
  for (const url of others) expect.soft(laptop.chrome.routed(url), url).toBe(notOpen(url));
  // What is said of a page that could be either is for all of those, and still opens them.
  await press(hamsters);
  expect(laptop.chrome.routed('https://vikings.example/')).toBe('https://vikings.example/');
  for (const url of [...others, cloudgame]) expect.soft(laptop.chrome.routed(url), url).toBe(notOpen(url));
});
test('another laptop used it all: two minutes to finish, once, and they are not charged', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(60);
  const spent = async (): Promise<void> => { const { enforcer } = laptop; await enforcer.settled(); };
  laptop.line = async () => ({ deviceId: 'one', call: (async (name: string) => (name === 'sendCounted' ? { used: leaving(0) } : { serverTime: new Date(laptop.time).toISOString(), rulesVersion: 1, orders: [], used: leaving(0), askAnswers: [] })) as never });
  await laptop.pass(30);
  await spent();
  expect(told(tab)?.cover).toBeNull();
  expect(said(tab).at(-1)).toBe('About 2 min until fun closes. Save now.');
  expect(laptop.chrome.routed('https://games.example/')).toBe(notOpen('https://games.example/')); // nothing new opens
  await laptop.pass(130);
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
});
test('no restart under a running game or half-typed work', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame, { playing: true });
  await laptop.boot();
  expect(await laptop.enforcer.quiet()).toBe(false);
  laptop.chrome.go(tab, homework);
  expect(await laptop.enforcer.quiet()).toBe(true);
  tab.page.typed = true;
  expect(await laptop.enforcer.quiet()).toBe(false);
});
test('the two minutes to finish are not charged, and are not given again', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(60);
  let sent = 0; // dropped here once home has it
  laptop.line = async () => ({ deviceId: 'one', call: (async (_: string, { minutes = [] }: { minutes?: { seconds: number }[] }) => {
    for (const m of minutes) sent += m.seconds;
    return { serverTime: new Date(laptop.time).toISOString(), rulesVersion: 1, orders: [], used: leaving(0), askAnswers: [] };
  }) as never });
  const seen = () => ({ covered: Boolean(told(tab)?.cover), notices: said(tab).length, seconds: Object.values(laptop.counted).reduce((sum, n) => sum + n, sent) });
  await laptop.pass(30);
  expect(said(tab).at(-1)).toContain('About 2 min');
  expect(seen()).toEqual({ covered: false, notices: 1, seconds: 90 });
  await laptop.pass(130);
  for (let minute = 0; minute <= 5; minute++) {
    expect(seen(), minute + ' min after').toEqual({ covered: true, notices: 1, seconds: 90 });
    await laptop.pass(60);
  }
});
test('a web page cannot speak as our own page, nor another extension as us', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  expect(await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'view' } }, tab)).toBe('ignored');
  expect(await laptop.chrome.send({ kind: 'join' })).toBe('ignored'); // 0.1's own, for its own listener
  // Another extension: everything else about the message is right, so only its id can stop it.
  expect(await laptop.chrome.send({ kind: 'leftajar-ours', url: null, do: { what: 'view' } }, undefined, 'another')).toBe('ignored');
  expect(await laptop.chrome.send({ kind: 'leftajar-page', do: { what: 'here' } }, tab, 'another')).toBe('ignored');
  expect(await laptop.chrome.send({ kind: 'leftajar-page', do: { what: 'here' } }, tab)).toMatchObject({ ok: true }); // the same from us is heard
});
const stopped: Order = { id: 'stop', by: 'Alex', at: '2026-12-08T16:59:00Z', what: { kind: 'stop-fun', from: '2026-12-08T16:59:00Z', to: '2026-12-08T19:00:00Z' } };
test('a game in a blank tab: counted, then shut, and it stays shut when the page asks for itself', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(1) });
  const tab = laptop.chrome.open('about:blank', { opener: 'https://games.example/play', frames: ['https://games.example/race'] });
  const empty = laptop.chrome.open('about:blank', {}, { left: 0, width: 200, height: 200 });
  await laptop.boot();
  expect(told(tab)?.stop?.inMs).toBe(60_000);
  await laptop.pass(61);
  expect(laptop.counted).toEqual({ fun: 60 });
  expect(told(tab)).toMatchObject({ cover: expect.anything(), game: true, inside: expect.stringContaining('https://games.example/') });
  expect(tab.mutedInfo.muted).toBe(true);
  // Our script asks as it goes in, and again at the deadline. A softer answer than the worker's would lift the cover.
  for (const what of ['hello', 'here']) expect.soft(await laptop.act({ what }, tab), what).toMatchObject({ cover: { title: "Today's fun time is used up" } });
  expect([empty.url, told(empty)?.cover ?? null, (await laptop.act({ what: 'hello' }, empty) as { cover: unknown }).cover]).toEqual(['about:blank', null, null]);
});
test('a blank tab that cannot hold our script is moved off, and one a help site opened is left alone', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  const tab = laptop.chrome.open('about:blank', { frames: ['https://games.example/race'], canHold: false });
  const chat = laptop.chrome.open('about:blank', { opener: help, frames: ['https://games.example/race'] });
  await laptop.boot();
  expect(tab.url).toBe(notOpen('https://games.example/race'));
  expect(await laptop.act({ what: 'hello' }, chat)).toBeNull();
  expect([chat.url, chat.page.heard]).toEqual(['about:blank', []]);
});
test('the buttons on a covered blank tab speak of the site inside it', async () => {
  const laptop = new Laptop({ rules: [rowan] });
  const tab = laptop.chrome.open('about:blank', { opener: 'https://new.example/x' });
  await laptop.boot();
  expect(told(tab)?.cover?.ask).toBe('site');
  expect(await laptop.act({ what: 'ask', for: 'site', words: null }, tab)).toContain('Saved for your grown-ups');
  expect(laptop.saved.asks[0]?.ask).toMatchObject({ kind: 'site', url: 'https://new.example/x' });
  expect(await laptop.act({ what: 'ask', for: 'site', words: null }, laptop.chrome.open('file:///home/chronos/karts.html'))).toContain('cannot be asked for');
});
test("a question about a site carries the tab's title only where a picture could have been taken", async () => {
  const titleSent = async (url: string, title: string) => {
    const laptop = new Laptop({ rules: [rowan] });
    const tab = laptop.chrome.open(url);
    tab.title = title;
    await laptop.boot();
    expect(await laptop.act({ what: 'ask', for: 'site', words: null }, tab)).toContain('Saved for your grown-ups');
    const asked = laptop.saved.asks[0]!.ask;
    return asked.kind === 'site' ? asked.title : null;
  };
  expect(await titleSent('https://new.example/x', 'Hedgehogs')).toBe('Hedgehogs');
  expect(await titleSent('https://meet.google.com/abc-defg-hij', 'Meet: Sam and Priya')).toBe('');
  expect(await titleSent('https://www.google.com/search?q=childline+number', 'childline number - Google Search')).toBe('');
});
test('"For school" does not reach into a blank tab, which nobody can look at later', async () => {
  const laptop = new Laptop({ rules: [juniper], orders: [stopped] });
  const page = laptop.chrome.open(hamsters);
  laptop.chrome.slip(page, hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, page);
  const blank = laptop.chrome.open('about:blank', { opener: hamsters });
  const sheet = laptop.chrome.open('about:blank', { opener: homework });
  const framed = laptop.chrome.open('about:blank', { opener: homework, frames: ['https://games.example/race'] });
  await laptop.look();
  expect([page, blank, sheet, framed].map((t) => Boolean(told(t)?.cover))).toEqual([false, true, false, true]);
  expect(told(blank)?.cover?.buttons).toEqual([]);
  expect(await laptop.act({ what: 'press', button: 'for-school' }, blank)).toContain('does not go with this page');
  // Written into with document.write(), it says hello with its opener's address.
  const hello = new Promise((reply) => { laptop.chrome.events.onMessage.emit({ kind: 'leftajar-page', do: { what: 'hello' } }, { id: 'fake', url: hamsters, tab: blank }, reply); });
  expect(await hello).toMatchObject({ value: { cover: { buttons: [] } } });
});
test.each([
  ['a blank tab it opened', 'about:blank', { opener: hamsters }],
  ['a page saved from it', 'file:///home/chronos/karts.html', {}],
  ['a page another extension made', 'chrome-extension://abcdefghijklmnop/game.html', {}],
  ['a saved page with a site framed in it', 'file:///home/chronos/x.html', { frames: ['https://karts.example/race'] }],
])('"For school" on a page does not reach %s, which nobody can look at later', async (_name, url, page) => {
  const laptop = new Laptop();
  const own = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, own);
  const tab = laptop.chrome.open(url, { ...page, playing: true, canHold: url === 'about:blank' });
  await laptop.look();
  await laptop.pass(300);
  expect(laptop.counted).toEqual({ fun: 300 });
  expect(await laptop.enforcer.quiet()).toBe(false); // a running game, so no restart under it
  laptop.chrome.killWorker();
  laptop.chrome.local.kept['enforce.orders'] = [{ id: 'stop', by: 'Alex', at: new Date(laptop.time).toISOString(), what: { kind: 'stop-fun', from: new Date(laptop.time).toISOString(), to: '2026-12-08T19:00:00Z' } }];
  await laptop.boot();
  if (url === 'about:blank') expect(told(tab)?.cover).toMatchObject({ title: 'Fun time has ended', buttons: [] });
  else expect(tab.url).toContain('/not-open.html#');
  // The page itself is pictured, so a grown-up can judge it. What was said there stands.
  expect(told(own)?.cover ?? null).toBeNull();
});
test('a blank tab from a homework site is homework, unless a game is framed in it, whatever was said elsewhere', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  const own = laptop.chrome.open(hamsters);
  laptop.chrome.slip(own, hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, own);
  const sheet = laptop.chrome.open('about:blank', { opener: homework });
  const framed = laptop.chrome.open('about:blank', { opener: homework, frames: ['https://karts.example/race'] }); // on no list
  await laptop.look();
  expect([own, sheet, framed].map((t) => Boolean(told(t)?.cover))).toEqual([false, false, true]);
});
test('a page reached by a link through Google keeps its buttons', async () => {
  const laptop = new Laptop();
  const via = 'https://www.google.com/url?q=' + encodeURIComponent(hamsters);
  const tab = laptop.chrome.open(hamsters);
  laptop.chrome.slip(tab, via);
  await laptop.boot();
  expect(await laptop.act({ what: 'press', button: 'for-school' }, tab)).toContain('OK.');
});

test('messages turned on: said once over homework to a child who is there, counted as told only then, and said again after being off', async () => {
  const words = 'Your grown-ups can now read and search the comments in your Google documents.';
  const laptop = new Laptop();
  const doc = laptop.chrome.open(homework);
  laptop.messagesOn = async () => true;
  laptop.chrome.idle = 'idle';
  await laptop.boot();
  await laptop.pass(60);
  expect([said(doc), await laptop.enforcer.toldOfMessages()]).toEqual([[], false]);
  laptop.chrome.idle = 'active';
  await laptop.pass(60);
  expect([said(doc), await laptop.enforcer.toldOfMessages()]).toEqual([[words], true]);
  laptop.messagesOn = async () => { throw new Error('no disk'); };
  await laptop.pass(60);
  expect(await laptop.enforcer.toldOfMessages()).toBe(true);
  laptop.messagesOn = async () => false;
  await laptop.pass(60);
  expect([await laptop.enforcer.toldOfMessages(), laptop.saved.news]).toEqual([false, []]);
  laptop.messagesOn = async () => true;
  await laptop.pass(60);
  // The page is the same one, and shows no id twice, so the second time needs an id of its own.
  const ids = new Set(doc.page.heard.flatMap((h) => h.say ?? []).filter((s) => s.text === words).map((s) => s.id));
  expect([await laptop.enforcer.toldOfMessages(), ids.size]).toEqual([true, 2]);
});
test('with no limits nobody can be told, so messages stay uncopied', async () => {
  const laptop = new Laptop({ rules: [] });
  laptop.chrome.open(homework);
  laptop.messagesOn = async () => true;
  await laptop.boot();
  await laptop.pass(120);
  expect(await laptop.enforcer.toldOfMessages()).toBe(false);
});
test('words in pictures: a line of their own, and home is told when it was said, and only then', async () => {
  const laptop = new Laptop();
  const doc = laptop.chrome.open(homework);
  [laptop.messagesOn, laptop.readingOn] = [async () => true, async () => true];
  laptop.chrome.idle = 'idle';
  await laptop.boot();
  await laptop.pass(60);
  expect([said(doc), laptop.saved.readingTold ?? null]).toEqual([[], null]);
  laptop.chrome.idle = 'active';
  await laptop.pass(60);
  expect(said(doc)).toEqual(['Your grown-ups can now read and search the comments in your Google documents.', 'A computer at home now reads the words in your pictures. Your grown-ups can search them.']);
  const first = laptop.saved.readingTold!;
  expect(Math.abs(first - laptop.time)).toBeLessThanOrEqual(60_000);
  await laptop.pass(300);
  expect(laptop.saved.readingTold).toBe(first);
  laptop.readingOn = async () => false;
  await laptop.pass(60);
  expect([laptop.saved.readingTold, await laptop.enforcer.toldOfMessages()]).toEqual([null, true]);
  laptop.readingOn = async () => true;
  await laptop.pass(60);
  expect(laptop.saved.readingTold).toBeGreaterThan(first);
});
