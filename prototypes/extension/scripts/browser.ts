// Runs the built extension in the cached Chromium against an in-process server. No port, no download, no real network.
// Usage: node scripts/browser.ts <engine package>
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createFetchHandler, exampleHousehold, Policy, type ActivitySpan, type Command, type Handlers, type Input } from '@prototype/contract';
import { chromium, type Page } from 'playwright';
import { buildExtension, pretendSomeoneIsThere } from './build.ts';

const engine = process.argv[2];
if (!engine) throw new Error('Name the engine to build in, for example @prototype/engine-a');

// Open all day and with plenty of time, so the result does not depend on when this is run.
const allDay = [{ from: '00:00', to: '24:00' as const }];
const base = exampleHousehold.policies[0]!;
const plan = (minutes: number) => ({ leisureMinutes: minutes, leisureWindows: allDay, homeworkWindows: allDay });
let policy = Policy.parse({ ...base, plans: Object.fromEntries(Object.keys(base.plans).map((name) => [name, plan(60)])) });
const change = (draft: Partial<Policy>): void => { policy = Policy.parse({ ...policy, ...draft, version: policy.version + 1 }); news(); };

let commands: Command[] = [];
let wake: (() => void)[] = [];
const news = (): void => { wake.forEach((w) => { w(); }); wake = []; };
const seen = { syncs: [] as Input<'sync'>[], spans: [] as ActivitySpan[], blocked: [] as Input<'reportActivity'>['blocked'], asks: [] as Input<'askParent'>[], pictures: [] as Input<'uploadScreenshot'>[], holds: [] as number[], sent: [] as string[] };
const issue = (body: Command['body']): void => {
  commands.push({ id: 'c' + (Math.random() * 1e9).toFixed(0), issuedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 60_000).toISOString(), body });
  news();
};
const token = crypto.randomUUID() + crypto.randomUUID();
const server = createFetchHandler({
  identify: async (given) => (given === token ? { kind: 'device', deviceId: 'laptop', childId: policy.childId } : null),
  onInternalError: (error) => { console.error('server:', error); },
  handlers: {
    enrol: async () => ({ deviceId: 'laptop', token, policy }),
    sync: async (input) => {
      seen.syncs.push(input);
      commands = commands.filter((c) => !input.acks.some((a) => a.commandId === c.id));
      if (input.policyVersion === policy.version && commands.length === 0) {
        const began = Date.now();
        await new Promise<void>((resolve) => { wake.push(resolve); setTimeout(resolve, input.waitSeconds * 1000).unref(); });
        seen.holds.push(Date.now() - began);
      }
      return { serverTime: new Date().toISOString(), policy: input.policyVersion === policy.version ? null : policy, commands, leisureElsewhere: { localDate: input.leisureHere.localDate, seconds: 0 } };
    },
    reportActivity: async ({ spans, blocked }) => { seen.spans.push(...spans); seen.blocked.push(...blocked); return {}; },
    askParent: async (request) => { seen.asks.push(request); return {}; },
    uploadScreenshot: async (picture) => { seen.pictures.push(picture); return {}; },
  } satisfies Partial<Handlers> as unknown as Handlers,
});

let failures = 0;
async function check(name: string, ready: () => unknown, seconds = 15): Promise<void> {
  const until = Date.now() + seconds * 1000;
  let last: unknown;
  while (Date.now() < until) {
    try { last = await ready(); if (last) { console.log('ok    ' + name); return; } } catch (error) { last = error; }
    await new Promise((r) => { setTimeout(r, 100); });
  }
  failures += 1;
  console.log('FAIL  ' + name + ' (' + String(last) + ')');
}

const work = mkdtempSync(join(tmpdir(), 'leftajar-extension-'));
const built = await buildExtension(engine, join(work, 'built'));
pretendSomeoneIsThere(built);
const context = await chromium.launchPersistentContext(join(work, 'profile'), {
  channel: 'chromium', headless: true,
  // The last is only for the update check: it lets a debugger load a newer copy over this one.
  args: ['--disable-extensions-except=' + built, '--load-extension=' + built, '--enable-unsafe-extension-debugging'],
});
try {
  await context.route(/^https?:/, async (route) => {
    const request = route.request();
    if (!request.url().startsWith('https://home.example/')) {
      if (request.url().includes('/slow')) await new Promise((r) => { setTimeout(r, 12_000); });
      return route.fulfill({ contentType: 'text/html', body: '<title>' + new URL(request.url()).hostname + '</title><input id="typing"><dialog open>A page dialogue</dialog><a target="_blank" href="https://docs.google.com/document/slow">essay</a>' }).catch(() => undefined);
    }
    seen.sent.push(request.postData() ?? '');
    const answer = await server(new Request(request.url(), { method: request.method(), headers: request.headers(), body: request.postData() ?? '' }));
    // The worker may have gone while its request was held.
    await route.fulfill({ status: answer.status, contentType: 'application/json', body: await answer.text() }).catch(() => undefined);
  });
  const worker = context.serviceWorkers()[0] ?? await context.waitForEvent('serviceworker', { timeout: 10_000 });
  const errors: string[] = [];
  worker.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const home = worker.url().replace('background.js', '');
  console.log('Chromium ' + (context.browser()?.version() ?? '?') + ' with ' + engine);

  // Chrome turns an unpacked extension off when it starts again, unless developer mode is on. A force-installed one is not affected.
  const settings = await context.newPage();
  await settings.goto('chrome://extensions');
  await settings.evaluate(() => (chrome as unknown as { developerPrivate: { updateProfileConfiguration: (to: object) => Promise<void> } }).developerPrivate.updateProfileConfiguration({ inDeveloperMode: true }));
  await settings.close();

  const popup = await context.newPage();
  popup.on('pageerror', (e) => { errors.push('popup: ' + e.message); });
  await popup.goto(home + 'popup.html');
  await popup.getByLabel('Server address').fill('home.example');
  await popup.getByLabel('Code from the parent page').fill('abcd efgh');
  await popup.getByRole('button', { name: 'Set up' }).click();
  await check('popup sets the laptop up and shows the child their time', () => popup.getByText('free time left today').isVisible());
  await check('Chrome accepts the network rules', async () => (await worker.evaluate(() => chrome.declarativeNetRequest.getDynamicRules())).length > policy.rules.length);

  const page = await context.newPage();
  page.on('pageerror', (e) => { errors.push('page: ' + e.message); });
  const covered = (p: Page): Promise<boolean> => p.evaluate(() => document.querySelector('leftajar-cover')?.matches(':popover-open') ?? false);

  await page.goto('https://chat.example/room?name=private');
  await check('a blocked site shows our page, with the site named', () => page.getByText('chat.example').isVisible());
  await page.getByLabel('Why you are asking').fill('For school');
  await page.getByRole('button', { name: 'Ask for this site' }).click();
  await check('the question reaches the server without its query', () => seen.asks.some((a) => a.kind === 'site' && a.url === 'https://chat.example/room' && a.reason === 'For school'));
  await page.reload();
  await check('the block page survives a reload', () => page.getByText('chat.example').isVisible());
  issue({ type: 'decision', decision: { requestId: seen.asks[0]?.id ?? 'none', outcome: 'approved', note: null, addRule: null, decidedAt: new Date().toISOString(), decidedBy: 'Alex',
    grants: [{ id: 'g-chat', issuedAt: new Date().toISOString(), kind: 'site', match: { domain: 'chat.example', path: null }, category: 'homework', from: new Date(Date.now() - 1000).toISOString(), until: new Date(Date.now() + 3_600_000).toISOString() }] } });
  await check('a yes takes the child to the page by itself', async () => page.url() === 'https://chat.example/room?name=private' && (await page.title()) === 'chat.example');

  await page.goto('https://www.childline.org.uk/get-support/');
  await check('a help site opens', async () => (await page.title()) === 'www.childline.org.uk');

  await page.goto('https://scratch.mit.edu/projects/1?q=private');
  await page.locator('#typing').fill('half-written story');
  issue({ type: 'capture-now' });
  await check('a picture of the page arrives', () => seen.pictures.some((p) => p.tab.url === 'https://scratch.mit.edu/projects/1' && Buffer.from(p.base64, 'base64').subarray(0, 2).toString('hex') === 'ffd8'));

  change({ plans: Object.fromEntries(Object.keys(policy.plans).map((name) => [name, plan(0)])) });
  await check('running out of time covers the open page', () => covered(page));
  await check('typing underneath is stopped', async () => {
    await page.locator('#typing').evaluate((input) => { input.focus(); });
    await page.keyboard.type('x');
    return (await page.locator('#typing').inputValue()) === 'half-written story';
  });
  await page.evaluate(() => { document.querySelector('leftajar-cover')?.remove(); });
  await check('removing the cover from the page puts it back', () => covered(page));
  const solid = (p: Page): Promise<boolean> => p.evaluate(() => {
    const host = document.querySelector('leftajar-cover');
    if (!host?.matches(':popover-open') || !document.body.inert) return false;
    const { display, opacity, visibility } = getComputedStyle(host);
    const { width, height } = host.getBoundingClientRect();
    return display === 'grid' && opacity === '1' && visibility === 'visible' && width === innerWidth && height === innerHeight && document.elementFromPoint(20, 20) === host;
  });
  await page.addStyleTag({ content: 'leftajar-cover { display: none !important; opacity: 0 !important; transform: scale(0) !important }' });
  await check('the page\'s own styles cannot hide it', () => solid(page));
  for (const [name, undo] of [
    ['styling it away', () => { document.querySelector<HTMLElement>('leftajar-cover')!.style.cssText = 'display:none !important'; }],
    ['closing it', () => { document.querySelector<HTMLElement>('leftajar-cover')!.hidePopover(); }],
    ['taking its popover away', () => { document.querySelector<HTMLElement>('leftajar-cover')!.removeAttribute('popover'); }],
    ['letting clicks through underneath', () => { document.body.inert = false; }],
  ] as const) {
    await page.evaluate(undo);
    await check('nor can ' + name, () => solid(page), 3);
  }
  await page.evaluate(() => {
    const fight = new MutationObserver(() => { document.querySelector('leftajar-cover')?.remove(); });
    fight.observe(document.documentElement, { childList: true });
    document.querySelector('leftajar-cover')?.remove();
    setTimeout(() => { fight.disconnect(); }, 1500);
  });
  await check('a page that keeps removing it does not freeze, and loses', async () => { await new Promise((r) => { setTimeout(r, 1600); }); return solid(page); }, 10);
  await page.screenshot({ path: join(process.env['SHOTS'] ?? work, 'cover.png') });
  await popup.bringToFront();
  await popup.screenshot({ path: join(process.env['SHOTS'] ?? work, 'popup.png'), fullPage: true });
  await page.bringToFront();
  const second = await context.newPage();
  await second.goto('https://www.bbc.co.uk/news');
  await check('a new visit is stopped by the network rules', () => second.getByText('Free time is used up for today').isVisible());
  await second.screenshot({ path: join(process.env['SHOTS'] ?? work, 'blocked.png') });
  await second.goto('https://www.bbc.co.uk/bitesize/topics/x');
  await check('homework inside the same site still opens', async () => !(await covered(second)) && second.url().includes('/bitesize/'));
  change({ plans: Object.fromEntries(Object.keys(policy.plans).map((name) => [name, plan(60)])) });
  await check('more time uncovers the page with the work still in it', async () => !(await covered(page)) && (await page.locator('#typing').inputValue()) === 'half-written story' && !(await page.evaluate(() => document.body.inert)));

  await page.goto('https://www.youtube.com/watch');
  await page.evaluate(() => { history.pushState(null, '', '/shorts/abc'); });
  await check('an app moving itself to a blocked address is covered', () => covered(page));
  await second.goto('https://www.youtube.com/%73horts/abc');
  await check('an encoded address is covered', () => covered(second));

  // Blank tabs, which any page can open and fill.
  const opens = async (from: string, html: string): Promise<Page> => {
    await page.goto(from);
    const [made] = await Promise.all([context.waitForEvent('page'), page.evaluate((text) => { const w = window.open('about:blank')!; w.document.write(text); w.document.close(); }, html)]);
    return made;
  };
  const counted = (): Promise<{ tab: { url: string }; charged: boolean } | null> => popup.evaluate(async () => ((await chrome.storage.local.get('sample'))['sample'] as { counting: never }).counting);
  const stopped = async (p: Page): Promise<boolean> => p.url().includes('blocked.html') || covered(p);
  const smuggled = await opens('https://docs.google.com/document/d/1', '<iframe src="https://www.youtube.com/shorts/abc"></iframe>');
  await check('a blocked site framed in a blank tab is stopped', () => stopped(smuggled));
  await smuggled.close();
  const written = await opens('https://scratch.mit.edu/projects/1', '<h1>A game</h1>');
  await check('a blank tab written by a game counts as the game', async () => { const now = await counted(); return now?.charged === true && now.tab.url === 'https://scratch.mit.edu/projects/1'; });
  await written.close();
  const print = await opens('https://docs.google.com/document/d/1', '<h1>My essay</h1>');
  await check('one opened by homework is homework', async () => (await counted())?.tab.url === 'https://docs.google.com/document/d/1' && !(await stopped(print)));
  await print.close();
  const empty = await context.newPage();
  await new Promise((r) => { setTimeout(r, 1000); });
  await check('an empty one is left alone', async () => empty.url() === 'about:blank' && !(await stopped(empty)), 1);
  await empty.close();

  // One page that will not answer must not hold up the others.
  const minutesEach = (n: number) => ({ plans: Object.fromEntries(Object.keys(policy.plans).map((name) => [name, plan(n)])) });
  const answered = (type: string) => () => seen.syncs.some((s) => s.acks.some((a) => a.commandId === issued.get(type) && a.status !== 'expired'));
  const issued = new Map<string, string>();
  const send = (body: Command['body']): void => { issue(body); issued.set(body.type, commands.at(-1)!.id); };
  await page.goto('https://scratch.mit.edu/projects/1');
  await second.goto('https://scratch.mit.edu/projects/2');
  const alerted = page.waitForEvent('dialog');
  await page.evaluate(() => { setTimeout(() => { alert('Your turn!'); }, 0); });
  const dialog = await alerted;
  change(minutesEach(0));
  await check('with alert() open on one page, another is still covered', () => covered(second), 10);
  send({ type: 'message', text: 'Tea' });
  await check('and the server is still heard and answered', answered('message'), 10);
  await dialog.accept();
  await check('the page with the alert is covered once it is closed', () => covered(page), 10);

  change(minutesEach(60));
  await check('and both open again', async () => !(await covered(page)) && !(await covered(second)));
  await page.evaluate(() => { addEventListener('beforeunload', (e) => { e.preventDefault(); }); });
  await page.locator('#typing').click();
  await page.keyboard.type('unsaved');
  const stay = (d: import('playwright').Dialog): void => { void d.dismiss(); };
  page.on('dialog', stay);
  const pageId = await popup.evaluate(async () => (await chrome.tabs.query({})).find((t) => t.url === 'https://scratch.mit.edu/projects/1')!.id!);
  send({ type: 'close-tab', tabId: pageId, url: 'https://scratch.mit.edu/projects/1' });
  await check('a tab the child will not leave is reported as still open', () => seen.syncs.some((s) => s.acks.some((a) => a.commandId === issued.get('close-tab') && a.status === 'failed')) && !page.isClosed(), 15);
  page.off('dialog', stay);

  await second.goto('https://docs.google.com/document/d/1');
  const [slow] = await Promise.all([context.waitForEvent('page'), second.getByText('essay').click({ noWaitAfter: true })]);
  change(minutesEach(0));
  await check('a link still waiting for its site does not hold up a cover', () => covered(page), 6);
  await check('and it opens when it arrives, as homework should', async () => (await slow.title()) === 'docs.google.com' && !(await stopped(slow)), 20);
  await slow.close();
  change(minutesEach(60));
  await check('time is given back', async () => !(await covered(page)));

  // Windows that float above the cover. The video is drawn by the page, so no file is needed.
  const film = `<title>film</title><video id="v" width="300" muted></video><button id="b" style="position:fixed;inset:0 auto auto 0;width:100px;height:60px">float</button><script>
    const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d');
    setInterval(() => { x.fillStyle = '#' + (Math.random() * 4096 | 0).toString(16).padStart(3, '0'); x.fillRect(0, 0, 300, 200); }, 40);
    v.srcObject = c.captureStream(25); v.play(); b.onclick = () => v.requestPictureInPicture();
  </script>`;
  const pages: [string, string][] = [
    ['film', film],
    ['framed', '<title>framed</title><iframe allow="picture-in-picture; autoplay" style="position:fixed;inset:0 auto auto 0;width:500px;height:400px;border:0" src="https://embed.example/film"></iframe>'],
    ['floating', '<title>floating</title><button id="b" style="position:fixed;inset:0 auto auto 0;width:100px;height:60px">float</button><script>b.onclick = () => documentPictureInPicture.requestWindow({ width: 300, height: 200 });</script>'],
  ];
  for (const [path, body] of pages) await context.route((url) => url.pathname === '/' + path, (route) => route.fulfill({ contentType: 'text/html', body }));
  const film1 = await context.newPage();
  const floats = (): Promise<boolean> => (film1.frames().find((f) => f.url().endsWith('/film')) ?? film1.mainFrame()).evaluate(() =>
    document.pictureInPictureElement !== null || Boolean((window as unknown as { documentPictureInPicture?: { window: Window | null } }).documentPictureInPicture?.window));
  const playing = (): Promise<boolean> => film1.frames().find((f) => f.url().endsWith('/film'))!.evaluate(() => !document.querySelector('video')!.paused);
  for (const [path] of pages) {
    await film1.goto('https://scratch.mit.edu/' + path);
    await film1.waitForTimeout(500);
    await film1.mouse.click(30, 30);
    await check('a floating window opens: ' + path, floats, 5);
    change(minutesEach(0));
    await check('and is closed when the page is covered', async () => (await covered(film1)) && !(await floats()) && (path === 'floating' || !(await playing())), 10);
    if (path === 'framed') {
      const frame = film1.frames().find((f) => f.url().endsWith('/film'))!;
      await frame.evaluate(() => { void document.querySelector('video')!.play().catch(() => undefined); });
      await film1.waitForTimeout(500);
      await check('nor can the frame start it again', async () => !(await playing()), 1);
    }
    change(minutesEach(60));
    await check('it is uncovered again', async () => !(await covered(film1)));
    if (path === 'framed') {
      const frame = film1.frames().find((f) => f.url().endsWith('/film'))!;
      await frame.evaluate(() => { void document.querySelector('video')!.play().catch(() => undefined); });
      await film1.waitForTimeout(500);
      await check('and the frame may play', playing, 3);
    }
  }
  await film1.close();

  // The real thing: Chrome stopping the worker, then an ordinary visit waking it.
  await second.goto('https://scratch.mit.edu/projects/1');
  await check('leisure is being counted', () => worker.evaluate(async () => ((await chrome.storage.local.get('sample'))['sample'] as { counting: { charged: boolean } | null } | undefined)?.counting?.charged === true));
  const ledger = (): Promise<number> => popup.evaluate(async () => Object.values((await chrome.storage.local.get('ledger'))['ledger'] as Record<string, number>).reduce((sum, ms) => sum + ms, 0));
  const before = await ledger();
  const cdp = await context.newCDPSession(popup);
  await cdp.send('ServiceWorker.enable');
  await cdp.send('ServiceWorker.stopAllWorkers');
  await check('Chrome has stopped the worker', async () => (await popup.evaluate(() => chrome.runtime.getContexts({ contextTypes: ['BACKGROUND' as chrome.runtime.ContextType] }))).length === 0, 5);
  await new Promise((r) => { setTimeout(r, 4000); });
  await second.bringToFront();
  await second.goto('https://scratch.mit.edu/projects/2');
  await check('the seconds while it was dead are counted when it wakes', async () => { const gained = await ledger() - before; return gained >= 4000 && gained < 20_000; });

  const syncs = seen.syncs.length;
  await check('a held sync comes back near 25 seconds and the worker asks again', () => seen.holds.some((ms) => ms > 24_000) && seen.syncs.length > syncs, 65);
  await check('activity arrived', () => seen.spans.length > 0 && seen.blocked.length > 0, 5);
  await check('nothing private was sent', () => !/childline|private/i.test(seen.sent.join()), 1);
  await check('no script errors' + (errors.length ? ': ' + errors.join(' | ') : ''), () => errors.length === 0, 1);

  // Our own restart. Chrome closes our pages with it, so the block page and the half-written reason must come back.
  const asking = await context.newPage();
  await asking.goto('https://www.youtube.com/shorts/abc');
  await asking.getByLabel('Why you are asking').fill('For my project & a poster');
  await asking.waitForTimeout(1000);
  await worker.evaluate(() => { (chrome.runtime.onUpdateAvailable as unknown as { dispatch: (details: object) => void }).dispatch({ version: '9.9.8' }); });
  await check('starting again closes the block page', () => asking.isClosed());
  await check('and puts it back, with the reason still in it', async () => {
    const back = context.pages().find((p) => p.url().includes('blocked.html'));
    return back && await back.getByLabel('Why you are asking').inputValue() === 'For my project & a poster';
  });

  // Last, because it replaces the worker: a newer version arrives while a page is covered.
  issue({ type: 'lock', until: new Date(Date.now() + 15_000).toISOString(), note: null });
  await check('a pause covers the page', () => solid(second));
  const manifest = JSON.parse(readFileSync(join(built, 'manifest.json'), 'utf8')) as { version: string };
  writeFileSync(join(built, 'manifest.json'), JSON.stringify({ ...manifest, version: '9.9.9' }));
  const debug = await context.browser()!.newBrowserCDPSession();
  await debug.send('Extensions.loadUnpacked' as never, { path: built } as never);
  await check('still covered after an update', () => solid(second), 10);
  await check('the updated copy takes away the old one\'s cover when the pause ends', async () => (await second.evaluate(() => document.querySelectorAll('leftajar-cover').length)) === 0 && !(await second.evaluate(() => document.body.inert)), 60);
  const updated = await context.newPage();
  await updated.goto(home + 'popup.html');
  await check('and it really was the new version', () => updated.evaluate(() => chrome.runtime.getManifest().version === '9.9.9'), 5);
} finally {
  await context.close();
  if (!process.env['KEEP']) rmSync(work, { recursive: true, force: true });
}
console.log(failures === 0 ? 'All passed' : failures + ' failed');
process.exit(failures === 0 ? 0 : 1);
