import { expect, test, vi } from 'vitest';
import { hamsters, help, homework, juniper, Laptop, leaving, cloudgame, said, told, video } from './laptop.ts';

const left = { width: 683 };
const right = { left: 683, width: 683 };
const minutes = async (set: (l: Laptop) => void, seconds = 600, before?: (l: Laptop) => void): Promise<Record<string, number>> => {
  const laptop = new Laptop();
  before?.(laptop);
  set(laptop);
  await laptop.boot();
  await laptop.pass(seconds);
  return laptop.counted;
};

test('Cloudgame with a controller: Chrome says idle, the clock says playing', async () => {
  expect(await minutes((l) => { l.chrome.idle = 'idle'; l.chrome.open(cloudgame, { playing: true }).audible = true; })).toEqual({ fun: 600 });
  // Muted, and nothing but the moving picture.
  expect(await minutes((l) => { l.chrome.idle = 'idle'; l.chrome.open(cloudgame, { playing: true }); })).toEqual({ fun: 600 });
  // A silent game that draws no video: only the controller tells.
  expect(await minutes((l) => { l.chrome.idle = 'idle'; l.chrome.open(cloudgame, { touched: true }); })).toEqual({ fun: 600 });
});
test('nobody there: a still game costs nothing', async () => {
  expect(await minutes((l) => { l.chrome.idle = 'idle'; l.chrome.open(cloudgame); })).toEqual({});
  expect(await minutes((l) => { l.chrome.idle = 'locked'; l.chrome.open(cloudgame, { playing: true }).audible = true; })).toEqual({});
});
test('a video in a hidden tab costs only if it is heard or floats', async () => {
  const behind = (set: (l: Laptop) => void) => (l: Laptop): void => { l.chrome.open(video); set(l); l.chrome.tab(homework); };
  expect(await minutes(behind((l) => { l.chrome.tabs[0]!.page.playing = true; }))).toEqual({ school: 600 });
  expect(await minutes(behind((l) => { l.chrome.tabs[0]!.audible = true; }))).toEqual({ fun: 600 });
  expect(await minutes(behind((l) => { l.chrome.tabs[0]!.audible = true; l.chrome.tabs[0]!.mutedInfo.muted = true; }))).toEqual({ fun: 600 });
  expect(await minutes(behind((l) => { l.chrome.tabs[0]!.page.floating = true; }))).toEqual({ fun: 600 });
});
test('a paused video in its little box costs like a still page: only while somebody is there', async () => {
  const paused = (idle: boolean) => (l: Laptop): void => { if (idle) l.chrome.idle = 'idle'; l.chrome.open(video, { boxed: true }); l.chrome.tab(homework); };
  expect(await minutes(paused(false))).toEqual({ fun: 600 });
  expect(await minutes(paused(true))).toEqual({});
});
test('two windows: a muted video beside homework is fun, once', async () => {
  expect(await minutes((l) => { l.chrome.open(video, { playing: true }, left); l.chrome.open(homework, {}, right); })).toEqual({ fun: 600 });
  expect(await minutes((l) => { l.chrome.open(video, {}, left); l.chrome.open(cloudgame, {}, right); })).toEqual({ fun: 600 });
  // Wholly covered by the document in front.
  expect(await minutes((l) => { l.chrome.open(video, { playing: true }); l.chrome.open(homework); })).toEqual({ school: 600 });
  // Half of a split window.
  expect(await minutes((l) => { l.chrome.open(video); l.chrome.tab(homework); l.chrome.tabs.forEach((t) => { t.splitViewId = 4; t.page.hidden = false; }); })).toEqual({ fun: 600 });
});
test('homework, help, search and banks', async () => {
  expect(await minutes((l) => { l.chrome.open(homework); })).toEqual({ school: 600 });
  for (const url of [help, 'https://www.google.com/search?q=hamsters', 'https://www.monzo.com/', 'https://games.example/login', 'chrome://settings/']) expect(await minutes((l) => { l.chrome.open(url); }), url).toEqual({});
});
test('a help page is never spoken to, looked into or saved', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(help);
  const looked: number[] = [];
  const { executeScript } = laptop.chrome.api.scripting;
  laptop.chrome.api.scripting.executeScript = async (what) => { looked.push(what.target.tabId); return executeScript(what); };
  await laptop.boot();
  await laptop.pass(120);
  expect(await laptop.act({ what: 'hello' }, tab)).toBeNull();
  expect([looked, tab.page.heard]).toEqual([[], []]);
  expect(JSON.stringify([laptop.chrome.local.kept, laptop.chrome.session.kept])).not.toContain('childline');
});
test('a lesson beside its call is homework only when both sites are listed, whichever window was used last', async () => {
  const lesson = async (listed: string[], callInFront: boolean, beside = 'https://call.example/room/1'): Promise<Record<string, number>> => {
    const sites = [...juniper.sites, ...listed.map((name) => ({ domain: name + '.example', path: null, kind: 'school' as const }))];
    const laptop = new Laptop({ rules: [{ ...juniper, sites }] });
    const open = [() => laptop.chrome.open('https://lesson.example/room', {}, left), () => laptop.chrome.open(beside, { playing: true }, right)];
    for (const one of callInFront ? open : open.reverse()) one();
    await laptop.boot();
    await laptop.pass(45 * 60);
    return laptop.counted;
  };
  for (const callInFront of [true, false]) {
    expect(await lesson(['lesson', 'call'], callInFront)).toEqual({ school: 2700 });
    expect(await lesson(['lesson'], callInFront)).toEqual({ fun: 2700 }); // why INSTALL.md says to list both
    expect((await lesson(['lesson', 'call'], callInFront, cloudgame))['fun']).toBe(2700);
  }
});
test('a help site framed in another page is never looked into, nor is what is framed in it, and the rest is', async () => {
  const [game, chat] = ['https://games.example/play', 'https://chat.example/room'];
  const laptop = new Laptop({ rules: [juniper], used: leaving(1) });
  const tab = laptop.chrome.open(video, { playing: true, frames: [help, game, chat] });
  const plain = laptop.chrome.open(cloudgame, { playing: true, frames: [game] }, right);
  const { webNavigation } = laptop.chrome.api;
  const { getAllFrames } = webNavigation;
  webNavigation.getAllFrames = async (what) => (await getAllFrames(what)).map((f) => (f.url === chat ? { ...f, parentFrameId: 1 } : f));
  await laptop.boot();
  expect([new Set(tab.page.entered), new Set(plain.page.entered)]).toEqual([new Set([video, game]), new Set([cloudgame, game])]);
  // Fun runs out, and what is under the cover is stopped too, in the same frames.
  const { scripting } = laptop.chrome.api;
  const { executeScript } = scripting;
  const stopped = new Set<number | undefined>();
  scripting.executeScript = async (what) => { if (what.func?.name === 'hold' && what.target.tabId === tab.id) (what.target.frameIds ?? [undefined]).forEach((id) => stopped.add(id)); return executeScript(what); };
  await laptop.pass(120);
  expect([told(tab)?.cover === null, tab.page.playing, stopped]).toEqual([false, false, new Set([0, 2])]);
});
test('when Chrome cannot list the frames, only the page itself is looked into', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(video, { playing: true, frames: [help] });
  laptop.chrome.api.webNavigation.getAllFrames = async () => { throw new Error('No tab'); };
  await laptop.boot();
  expect(new Set(tab.page.entered)).toEqual(new Set([video]));
});
test('when Chrome cannot list the frames, an ask goes home without the title', async () => {
  const titleAsked = async (stuck: boolean): Promise<unknown> => {
    const laptop = new Laptop();
    const tab = laptop.chrome.open(video);
    await laptop.boot();
    if (stuck) laptop.chrome.api.webNavigation.getAllFrames = async () => { throw new Error('No tab'); };
    await laptop.act({ what: 'ask', for: 'site', words: null }, tab);
    return laptop.saved.asks[0]!.ask;
  };
  expect(await titleAsked(false)).toMatchObject({ title: 'A page' });
  expect(await titleAsked(true)).toMatchObject({ title: '' });
});
test('For school works on a page that frames a help site, and does not name the page', async () => {
  const claimOn = async (frames: string[], stuck = false) => {
    const laptop = new Laptop();
    const tab = laptop.chrome.open(video, { playing: true, frames });
    if (stuck) laptop.chrome.api.webNavigation.getAllFrames = async () => { throw new Error('No tab'); };
    await laptop.boot();
    expect(await laptop.act({ what: 'press', button: 'for-school' }, tab)).toBe('OK. A grown-up can look at the pictures later.');
    expect(told(tab)?.strip).toMatchObject({ buttons: [], claim: { button: 'for-school' } });
    await laptop.pass(120);
    expect(laptop.counted).toEqual({ trust: 120 });
    // It is still for that one video.
    laptop.chrome.slip(tab, 'https://www.youtube.com/watch?v=next');
    await laptop.look();
    await laptop.pass(60);
    expect(laptop.counted['fun']).toBeGreaterThan(50);
    return laptop.saved.claims[0]!.claim.page;
  };
  expect(await claimOn(['https://games.example/play'])).toEqual({ url: 'https://www.youtube.com/watch', title: 'A page' });
  expect(await claimOn([help])).toBeNull();
  expect(await claimOn([], true)).toBeNull();
});
test('For school pressed on our own page, before the page itself has opened, does not name it: nobody can say what it frames', async () => {
  const laptop = await new Laptop({ rules: [juniper], used: leaving(0) }).boot();
  await laptop.chrome.send({ kind: 'leftajar-ours', url: video, do: { what: 'press', button: 'for-school' } });
  expect(laptop.saved.claims[0]!.claim).toMatchObject({ button: 'for-school', page: null });
  // The video opens, and spends free time.
  const tab = laptop.chrome.open(video, { playing: true, frames: [help] });
  await laptop.look();
  await laptop.pass(60);
  expect([tab.url, laptop.counted]).toEqual([video, { trust: 60 }]);
});
test('a blank tab with a game written into it is as fun as whoever wrote it', async () => {
  const blank = (opener: string, frames: string[] = []) => minutes((l) => { l.chrome.open('about:blank', { opener, frames }); });
  expect(await blank('https://games.example/play')).toEqual({ fun: 600 });
  expect(await blank(homework, ['https://games.example/play'])).toEqual({ fun: 600 });
  expect(await blank('null/')).toEqual({});
  expect(await blank(help, ['https://games.example/play'])).toEqual({});
});
test('the lid shut overnight costs at most a minute, on the day before', async () => {
  const laptop = new Laptop();
  laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(60);
  await laptop.sleep(12 * 60);
  expect(laptop.counted).toEqual({ fun: 120 });
  expect(laptop.saved.unsent.every((m) => m.at < '2026-12-08T17:03')).toBe(true);
});
test('a worker killed at every tick loses and doubles nothing', async () => {
  const laptop = new Laptop();
  laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(1200, { kill: true });
  expect(laptop.counted).toEqual({ fun: 1200 });
});
test('the clock put back an hour gains nothing, with only the page in use left to wake us', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(cloudgame);
  await laptop.boot();
  await laptop.pass(600);
  laptop.wrongBy = -3_600_000;
  const alarmIn = () => laptop.chrome.alarms.get('enforce')!.scheduledTime - laptop.now();
  expect(alarmIn()).toBeGreaterThan(59 * 60_000);
  // No alarm fires from here on, and nothing else happens: on a real Chromebook even a new alarm may never come.
  const here = async () => { laptop.time += 20_000; await laptop.act({ what: 'here' }, tab); };
  await here();
  expect.soft(alarmIn()).toBeGreaterThan(0);
  expect.soft(alarmIn()).toBeLessThanOrEqual(60_000);
  for (let i = 1; i < 30; i += 1) await here();
  expect(laptop.counted).toEqual({ fun: 1200 });
  expect(new Date(laptop.saved.clock!.wall + laptop.saved.clock!.offsetMs).toISOString()).toBe('2026-12-08T17:20:00.000Z');
});
test.each([['right', 0], ['five days fast', 5], ['five days slow', -5]])('days still to come never push today out (its own clock %s)', async (_how, days) => {
  const used = (day: string, minutes: number) => ({ day, funSeconds: minutes * 60, trustSeconds: 0 });
  const later = ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'].map((day) => used(day, 1));
  const laptop = new Laptop({ rules: [juniper], used: later }); // kept by a version from before this was mended
  laptop.wrongBy = days * 86_400_000;
  let today = [used('2026-12-07', 20), used('2026-12-08', 40)];
  let sent = 0;
  laptop.line = async () => ({ deviceId: 'one', call: (async (name: string) => {
    if (name === 'sendCounted') { sent += 1; return { used: later }; }
    return { serverTime: new Date(laptop.time).toISOString(), rulesVersion: 1, orders: [], used: today, askAnswers: [] };
  }) as never });
  const tab = laptop.chrome.open(cloudgame, { playing: true });
  await laptop.boot();
  await laptop.pass(180);
  expect(sent).toBeGreaterThan(0);
  expect(laptop.saved.used).toEqual(today);
  today = [used('2026-12-07', 20), used('2026-12-08', 60)];
  await laptop.pass(240); // with the two minutes to finish
  expect(laptop.saved.used).toEqual(today);
  expect(told(tab)?.cover?.title).toBe("Today's fun time is used up");
  // At 04:00 the new day is let in, and not a minute before.
  today = [used('2026-12-08', 61), used('2026-12-09', 1)];
  await laptop.sleep((Date.parse('2026-12-09T03:58:00Z') - laptop.time) / 60_000);
  expect(laptop.saved.used).toEqual([used('2026-12-07', 20), used('2026-12-08', 61)]);
  today = [used('2026-12-08', 60), used('2026-12-09', 5)];
  await laptop.sleep(3);
  expect(laptop.saved.used.at(-1)).toEqual(used('2026-12-09', 5));
});
test('before any rules, nothing is counted, said or stopped', async () => {
  const laptop = new Laptop({});
  const tab = laptop.chrome.open(cloudgame, { playing: true });
  await laptop.boot();
  await laptop.pass(600);
  expect([laptop.counted, tab.page.heard, laptop.chrome.floor, laptop.chrome.now, laptop.chrome.marks]).toEqual([{}, [], [], [], []]);
});

test('the buttons: free time first, then fun, and a video is claimed alone', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  expect(told(tab)?.strip).toEqual({ counts: 'fun', time: '1 hr of fun left', buttons: ['for-school', 'finding-out'], claim: null });
  await laptop.act({ what: 'press', button: 'finding-out' }, tab);
  expect(told(tab)?.strip).toEqual({ counts: 'free', time: '30 min free left', buttons: [], claim: { button: 'finding-out', words: null } });
  await laptop.pass(35 * 60);
  expect(laptop.counted).toEqual({ trust: 1800, fun: 300 });
  expect(laptop.saved.unsent.at(-1)?.claimId).toBe(laptop.saved.claims[0]?.claim.id);

  laptop.chrome.go(tab, video);
  await laptop.look();
  expect(told(tab)?.strip).toMatchObject({ buttons: ['for-school'], claim: null });
  expect(await laptop.act({ what: 'press', button: 'finding-out' }, tab)).toContain('Error');
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  await laptop.act({ what: 'words', words: ' volcano poster ' }, tab);
  const claim = laptop.saved.claims.at(-1)!;
  expect(claim.claim).toMatchObject({ button: 'for-school', words: 'volcano poster', page: { url: 'https://www.youtube.com/watch' } });
  await laptop.pass(120);
  const before = laptop.counted['fun']!;
  expect(laptop.counted['school']).toBeGreaterThan(110); // trust time has gone, and For school stays free
  // Autoplay moves on by itself. The page's own rules never see that.
  laptop.chrome.slip(tab, 'https://www.youtube.com/watch?v=next');
  await laptop.look();
  await laptop.pass(120);
  expect(laptop.counted['fun']).toBeGreaterThan(before + 110);
});
test('a claim reaches back only as far as the page, and ends when it is left', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(homework);
  await laptop.boot();
  await laptop.pass(60);
  laptop.chrome.go(tab, hamsters);
  await laptop.look();
  await laptop.pass(120);
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  const [claimed] = laptop.saved.claims;
  expect([claimed!.claim.from, claimed!.claim.pressedAt]).toEqual(['2026-12-08T17:01:00.000Z', '2026-12-08T17:03:00.000Z']);
  expect(laptop.counted).toMatchObject({ fun: 120 }); // a late press changes no count
  laptop.chrome.go(tab, homework);
  await laptop.look();
  await laptop.pass(11 * 60);
  expect(laptop.saved.claims[0]!.claim.finishedAt).toBe('2026-12-08T17:03:00.000Z');
});
test('YouTube does not keep alive what was said of another page, and a video for school still speaks for itself', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  await laptop.pass(5 * 60);
  laptop.chrome.go(tab, video);
  await laptop.look();
  await laptop.pass(20 * 60);
  const [hamster] = laptop.saved.claims;
  const spent = laptop.saved.unsent.filter((m) => m.as === 'fun');
  expect.soft(hamster!.claim.finishedAt).toBe('2026-12-08T17:05:00.000Z'); // when it was left
  expect.soft(spent.length).toBeGreaterThan(18);
  expect.soft(spent.filter((m) => m.claimId !== null)).toEqual([]);

  // A second claim on hamsters is still running when the video is claimed by itself.
  laptop.chrome.go(tab, hamsters);
  await laptop.look();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  await laptop.pass(60);
  laptop.chrome.go(tab, video);
  await laptop.look();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  await laptop.pass(20 * 60);
  const [, again, own] = laptop.saved.claims;
  expect(again!.claim.finishedAt).toBe('2026-12-08T17:26:00.000Z');
  expect(own!.claim).toMatchObject({ finishedAt: null, page: { url: 'https://www.youtube.com/watch' } });
  expect(own!.claim.to > '2026-12-08T17:45').toBe(true); // it moves along once a minute
  expect(laptop.saved.unsent.at(-1)?.claimId).toBe(own!.claim.id);
  expect(laptop.saved.unsent.filter((m) => m.as === 'fun')).toHaveLength(spent.length);
});
test('free time running out is said before it becomes fun time', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'finding-out' }, tab);
  await laptop.pass(21 * 60);
  expect(said(tab)).toEqual(['About 10 min of free time left. After that this page uses fun time.']);
});
test('"For school" speaks for the page it is on, never for a document or an unmarked video beside it', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  await laptop.pass(35 * 60);
  const { id } = laptop.saved.claims[0]!.claim;
  const last = () => { const { as, claimId } = laptop.saved.unsent.at(-1)!; return { as, claimId }; };
  expect(last()).toEqual({ as: 'school', claimId: id }); // past the free minutes, and only the child has called it school
  laptop.chrome.go(tab, homework);
  await laptop.look();
  await laptop.pass(5 * 60);
  expect(last()).toEqual({ as: 'school', claimId: null });
  laptop.chrome.go(tab, video);
  await laptop.look();
  await laptop.pass(3 * 60);
  expect(last()).toEqual({ as: 'fun', claimId: null });
});

const chosen = { ...juniper, trustMinutes: 45, unlistedAfter: 'uses-fun' as const };
const spent = (fun: number, trust: number) => [{ day: '2026-12-08', funSeconds: fun * 60, trustSeconds: trust * 60 }];
test('the strip is on homework too, and says that nothing is being used', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(homework);
  await laptop.boot();
  expect(told(tab)?.strip).toEqual({ counts: 'homework', time: 'Not using fun time (1 hr left)', buttons: [], claim: null });
  // With fun over for the day it promises no more of it.
  const over = new Laptop({ rules: [juniper], used: leaving(0) });
  const late = over.chrome.open(homework);
  await over.boot();
  expect(told(late)?.strip?.time).toBe('Not using fun time');
});
test('a game heard behind homework: the homework page says that something else is using fun time', async () => {
  const laptop = new Laptop();
  laptop.chrome.open(cloudgame).audible = true;
  const tab = laptop.chrome.tab(homework);
  await laptop.boot();
  expect(told(tab)?.strip).toMatchObject({ counts: 'fun', time: 'Something else open is using fun time: 1 hr left' });
  laptop.chrome.close(laptop.chrome.tabs[0]!);
  await laptop.look();
  expect(told(tab)?.strip?.counts).toBe('homework');
});
test('a help site has no strip', async () => {
  const laptop = new Laptop();
  const tab = laptop.chrome.open(help);
  await laptop.boot();
  expect(tab.page.heard).toEqual([]);
});
test('a site on no list: free minutes, then fun time, and the button only when it is needed', async () => {
  const laptop = new Laptop({ rules: [chosen], used: spent(0, 43) });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  expect(told(tab)?.strip).toEqual({ counts: 'free', time: '2 min free left, then it uses fun time', buttons: [], still: true, claim: null });
  await laptop.pass(150);
  expect(told(tab)?.strip).toMatchObject({ counts: 'fun', time: '59 min of fun left' });
  await laptop.pass(10 * 60);
  expect(told(tab)?.strip).toMatchObject({ counts: 'fun', time: '49 min of fun left', buttons: [] });
  await laptop.pass(47 * 60);
  expect(told(tab)?.strip).toMatchObject({ counts: 'fun', buttons: ['for-school'], still: true });
  expect(said(tab)).toContain('About 10 min of fun left today. Find a place to stop. 50 min went on sites that are on no list. You can go and ask for that back.');
});
test('a site that the parents left free stays free, and says so', async () => {
  const laptop = new Laptop({ rules: [{ ...chosen, unlistedAfter: 'stays-free' }], used: spent(0, 50) });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  expect(told(tab)?.strip).toMatchObject({ counts: 'free', time: '2 hr until fun closes', buttons: [] });
});
test('fun has gone: one press opens that one site and costs nothing, and no other site', async () => {
  const laptop = new Laptop({ rules: [chosen], used: spent(60, 45) });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  expect(told(tab)?.cover).toMatchObject({ title: "Today's fun time is used up", body: 'Do you still need this page? What you were doing is kept here.', buttons: ['for-school'], still: true });
  expect(await laptop.act({ what: 'press', button: 'for-school' }, tab)).toBe('Carrying on. Your grown-ups can see this.');
  expect([told(tab)?.cover, told(tab)?.strip?.time]).toEqual([null, 'Not using fun time']);
  // Home hears that it was pressed, and not on which site.
  expect(laptop.saved.claims.map((c) => c.claim.page)).toEqual([null]);
  laptop.chrome.go(tab, 'https://www.hamsters.example/food');
  await laptop.look();
  expect([tab.url, told(tab)?.cover]).toEqual(['https://www.hamsters.example/food', null]);
  for (const shut of ['https://maps.example/', 'https://sub.hamsters.example/', cloudgame]) expect(laptop.chrome.routed(shut), shut).not.toBe(shut);
  const other = laptop.chrome.tab(homework);
  laptop.chrome.slip(other, 'https://maps.example/');
  await laptop.look();
  expect(told(other)?.cover).toMatchObject({ buttons: ['for-school'] });
  await laptop.act({ what: 'press', button: 'for-school' }, other);
  expect([told(tab)?.cover, told(other)?.cover]).toEqual([null, null]);
  await laptop.pass(60);
  expect(Object.keys(laptop.counted)).toEqual(['school']);
  // Ten minutes away from the first ends it, while the second goes on.
  await laptop.pass(11 * 60);
  expect([told(tab)?.cover === null, told(other)?.cover === null]).toEqual([false, true]);
});
test('one press covers one YouTube video, and never a game on the same site', async () => {
  const sites = [...chosen.sites.filter((s) => s.domain !== 'youtube.com'), { domain: 'youtube.com', path: null, kind: 'either' as const }, { domain: 'hamsters.example', path: '/races', kind: 'play' as const }];
  const laptop = new Laptop({ rules: [{ ...chosen, sites }], used: spent(60, 45) });
  const tab = laptop.chrome.open(video);
  await laptop.boot();
  await laptop.act({ what: 'press', button: 'for-school' }, tab);
  expect(told(tab)?.cover).toBeNull();
  laptop.chrome.slip(tab, 'https://www.youtube.com/watch?v=next');
  await laptop.look();
  expect(told(tab)?.cover).toMatchObject({ buttons: ['for-school'] });
  const site = laptop.chrome.tab(homework);
  laptop.chrome.slip(site, hamsters);
  await laptop.look();
  await laptop.act({ what: 'press', button: 'for-school' }, site);
  expect(laptop.chrome.routed('https://hamsters.example/races')).not.toBe('https://hamsters.example/races');
  laptop.chrome.slip(site, 'https://hamsters.example/races');
  await laptop.look();
  expect(told(site)?.cover).not.toBeNull();
});
test('a whole page is searched for a hidden video only in front, silent, and with nobody touching the laptop', async () => {
  const laptop = new Laptop();
  const { chrome } = laptop;
  const behind = chrome.open(video);
  const inFront = chrome.tab(cloudgame);
  const moving = { paused: false, ended: false, readyState: 4, muted: true, loop: false };
  let plain: object[] = [];
  let asked: number[] = [];
  let searched: number[] = [];
  // The stand-in Chrome only repeats what it is told about a page, so here the extension's own lookInside runs, against a page
  // with one element, and a silent video moving in the closed part of it.
  class Part {}
  Object.assign(chrome.api, { dom: { openOrClosedShadowRoot: () => ({ querySelectorAll: (what: string) => (what === 'video' ? [moving] : []) }) } });
  const { executeScript } = chrome.api.scripting;
  chrome.api.scripting.executeScript = async (what) => {
    if (what.func?.name !== 'lookInside') return executeScript(what);
    const { func, args = [], target: { tabId } } = what as unknown as { func: (...args: unknown[]) => never; args?: unknown[]; target: { tabId: number } };
    asked.push(tabId);
    vi.stubGlobal('HTMLElement', Part);
    vi.stubGlobal('document', { visibilityState: tabId === inFront.id ? 'visible' : 'hidden', pictureInPictureElement: null, querySelectorAll: (which: string) => {
      if (which === 'video') return plain;
      searched.push(tabId);
      return [new Part()];
    } });
    try { return [{ frameId: 0, result: func(...args) }]; } finally { vi.stubGlobal('document', undefined); }
  };
  const tenMinutes = async () => { asked = []; searched = []; await laptop.pass(600); return [new Set(asked), new Set(searched), laptop.counted]; };
  const both = new Set([behind.id, inFront.id]);
  await laptop.boot();
  expect(await tenMinutes()).toEqual([both, new Set(), { fun: 600 }]);
  chrome.idle = 'idle';
  await laptop.look();
  expect(await tenMinutes()).toEqual([both, new Set([inFront.id]), { fun: 1200 }]);
  // The answer is known without searching.
  plain = [moving];
  expect(await tenMinutes()).toEqual([both, new Set(), { fun: 1800 }]);
  plain = [];
  inFront.audible = true;
  expect(await tenMinutes()).toEqual([both, new Set(), { fun: 2400 }]);
});
test('fun has gone and free minutes are left: the warning does not call them fun', async () => {
  const laptop = new Laptop({ rules: [{ ...juniper, trustMinutes: 4, unlistedAfter: 'uses-fun' }], used: leaving(0) });
  const tab = laptop.chrome.open(hamsters);
  await laptop.boot();
  await laptop.pass(150);
  expect(said(tab)).toContain('About 3 min until this page closes. Save now.');
  expect(said(tab).join()).not.toContain('of fun left');
});
test('a call takes from nothing, so no warning over it says that fun is running out', async () => {
  const laptop = new Laptop({ rules: [{ ...juniper, trustMinutes: 2, unlistedAfter: 'uses-fun' }], used: leaving(4) });
  const call = laptop.chrome.open('https://meet.google.com/abc-defg-hij');
  await laptop.boot();
  await laptop.pass(8 * 60);
  expect([said(call), told(call)?.cover]).toEqual([[], null]);
  expect(told(call)?.strip).toMatchObject({ counts: 'nothing', time: 'Not using fun time (4 min left)' });
});
