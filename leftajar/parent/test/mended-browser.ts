// What two parents, a lost reply and a slow laptop did to the page: node parent/test/mended-browser.ts [start of a name] [--half 1 or 2]
// The built page against the real server, two phones at once, with the server's clock in our hands. Each of these failed before it was mended.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, readable, type MinuteUpload, type Order, type RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { roomForFun } from '@leftajar/rules';
import { createHttpServer, hashPassphrase, openFamily } from '@leftajar/server';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { buildPages } from '../scripts/build.ts';
const only = process.argv.slice(2).find((word, i, all) => word !== '--half' && all[i - 1] !== '--half') ?? '';
/** Every other check, so that two halves can run side by side. */
const half = Number(/--half ([12])/.exec(process.argv.join(' '))?.[1] ?? 0);
let counted = 0;
const pages = await buildPages();
const passphrase = 'correct horse battery';
const passphraseHash = await hashPassphrase(passphrase);
const browser = await chromium.launch();
const { childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft } = exampleRules.juniper;
const min = 60_000;
const minutesIn = ({ what }: { what: Order['what'] | null }): number => (what?.kind === 'give' ? what.minutes : 0);
let failures = 0;
async function home(at: string, change: (d: RulesDraft) => void = () => {}, laptopToo = true) {
  const work = mkdtempSync(join(tmpdir(), 'attack-'));
  const built = join(work, 'pages'); mkdirSync(built);
  for (const { file, body } of pages) writeFileSync(join(built, file), body);
  writeFileSync(join(built, 'pages.json'), JSON.stringify(pages.map(({ body: _, ...rest }) => rest)));
  const clock = { now: Date.parse(at) };
  const family = await openFamily({ dataDir: join(work, 'data'), releaseDir: join(work, 'release'), parentDir: built, pictureKey: randomBytes(32),
    household: { timeZone: 'Europe/London', keptDays: 7, parents: [{ name: 'Alex', passphraseHash }, { name: 'Sam', passphraseHash }], children: [{ childId: 'juniper', name: 'Juniper', updates: 'trial' }, { childId: 'rowan', name: 'Rowan', updates: 'trial' }] },
    now: () => clock.now, onInternalError: (e) => { console.log('SERVER ERROR', e); }, onProblem: () => undefined });
  const http = createHttpServer({ fetch: family.fetch, origin: 'http://127.0.0.1', onInternalError: (e) => { console.log('HTTP ERROR', e); } });
  await new Promise<void>((d) => { http.listen(0, '127.0.0.1', d); });
  const origin = 'http://127.0.0.1:' + (http.address() as AddressInfo).port;
  const parent = async (name: string) => {
    const r = await fetch(origin + '/api/signIn', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, passphrase }) });
    const cookie = r.headers.get('set-cookie')!.split(';')[0]!;
    return createClient({ origin, token: null, fetch: (q) => { q.headers.set('cookie', cookie); return fetch(q); } });
  };
  const alex = await parent('Alex'), sam = await parent('Sam');
  const d = structuredClone(draft); change(d);
  for (const childId of ['juniper', 'rowan']) await alex('saveRules', { childId, basedOn: 0, from: 'today', draft: d });
  const { code } = await alex('makePairingCode', { childId: 'juniper' });
  const { token } = await createClient({ origin, token: null, fetch: (q) => fetch(q) })('pair', { code, installId: randomUUID(), laptopName: 'Blue laptop', version: '0.2.0' });
  const laptop = createClient({ origin, token, fetch: (q) => fetch(q) });
  let held = 1;
  /** As the laptop does it: takes the rules, and says done to every order. */
  const hear = async () => { const c = async (done: string[]) => laptop('checkIn', { waitSeconds: 0, rulesVersion: held, rulesRefused: null, done: done.map((id) => ({ id, at: new Date(clock.now).toISOString(), result: 'done' as const })) });
    const r = await c([]); held = r.rulesVersion; await c(r.orders.map((o) => o.id)); };
  await laptop('heartbeat', { sentAt: at, version: '0.2.0', waiting: 0, picturesFailing: false });
  await hear();
  const plays = (from: string, n: number, as: 'fun' | 'trust' | 'school' = 'fun', claimId: string | null = null) => laptop('sendCounted', { minutes: Array.from({ length: n }, (_, i) => ({ at: new Date(Date.parse(from) + i * min).toISOString(), as, seconds: 60, claimId })) });
  const contexts: BrowserContext[] = [];
  const open = async (name: string): Promise<Page> => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce', locale: 'en-GB' }); contexts.push(context);
    const page = await context.newPage(); page.setDefaultTimeout(6000);
    await page.goto(origin + '/');
    await page.getByLabel('Your name').fill(name); await page.getByLabel('Passphrase').fill(passphrase);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.getByRole('region', { name: 'Limits and sites' }).waitFor();
    await page.waitForTimeout(300);
    return page;
  };
  const control = async (childId = 'juniper') => (await alex('control', {})).children.find((c) => c.childId === childId)!;
  const close = async () => { for (const c of contexts) await c.close(); http.closeAllConnections(); http.close(); await family.close(); rmSync(work, { recursive: true, force: true }); };
  return { clock, alex, sam, laptop, hear, plays, open, control, close, origin };
}
type Home = Awaited<ReturnType<typeof home>>;
export const card = (p: Page, c = 'Juniper') => p.getByRole('region', { name: c + ' now' });
const time = async (p: Page, c = 'Juniper') => (await card(p, c).locator('.time').innerText()).replace(/\n+/g, ' | ');
const btn = (p: Page, name: string | RegExp) => p.getByRole('button', { name, exact: typeof name === 'string' });
const sheet = (p: Page) => p.locator('dialog.sheet');
const refresh = async (p: Page) => { await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(500); };
const say = (...x: unknown[]): void => { if (process.env['TALK']) console.log('      ', ...x); };
/** The call reaches home and its reply is lost, once. */
const lose = async (p: Page, name: string) => { let once = true; await p.route('**/api/' + name, async (r) => { if (once) { once = false; await r.fetch(); await r.abort(); } else await r.continue(); }); };
async function check(name: string, make: () => Promise<Home>, work: (h: Home) => Promise<void>) {
  if (!name.startsWith(only)) return;
  if (half !== 0 && (counted += 1) % 2 !== half - 1) return;
  const h = await make();
  try { await work(h); console.log('ok    ' + name); } catch (e) { failures += 1; console.log('FAIL  ' + name + '\n       ' + (e as Error).message.split('\n').slice(0, 12).join('\n       ')); }
  await h.close();
}
const eve = '2026-12-22T17:00:00Z'; // a holiday Tuesday: 2 h of fun, 08:00 to 20:00

await check('A yesterday under Changed today', () => home('2026-12-21T17:05:00Z'), async (h) => {
  await h.sam('press', { childId: 'juniper', id: randomUUID(), press: { kind: 'give', minutes: 30 } });
  await h.sam('press', { childId: 'juniper', id: randomUUID(), press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } });
  await h.hear(); h.clock.now = Date.parse('2026-12-22T17:20:00Z'); await h.hear();
  const p = await h.open('Alex');
  const text = (await p.getByRole('region', { name: 'Changed today' }).innerText().catch(() => '')).replace(/\n+/g, ' | ');
  say('Tue 22 Dec 17:20. card:', await time(p)); say('section:', text, '| take-back buttons:', await btn(p, /^Take back/).count());
  assert.equal(text, '', 'nothing was changed today');
});
await check('B a stop for an hour, fun open after it', () => home(eve), async (h) => {
  const p = await h.open('Alex');
  await btn(p, 'Stop fun for Juniper').click(); await sheet(p).getByRole('button', { name: 'Stop fun in 5 min' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  const c = await h.control(); const at = new Date(h.clock.now).toISOString();
  const room = roomForFun({ rules: c.rules[0]!, orders: readable(c.orders.map((o) => o.order)), now: at }) / 60;
  const t = await time(p); say('card:', t); say('the rules engine: minutes of fun hours still open today =', room);
  assert.ok(!/Only \d+ min of it fits/.test(t), 'card says only 5 min fits, engine leaves ' + room);
});
const askTime = async (h: Home) => { const id = randomUUID(); await h.laptop('ask', { id, at: new Date(h.clock.now).toISOString(), words: null, kind: 'time', minutes: 15 }); return id; };
await check('D one tap yes after the other parent said no', () => home(eve), async (h) => {
  const askId = await askTime(h); const p = await h.open('Alex');
  await h.sam('answerAsk', { askId, says: 'no', note: 'After tea', minutes: null, open: null });
  await p.getByRole('region', { name: 'Asked for' }).getByRole('button', { name: 'Give 15 min' }).click();
  await p.waitForTimeout(1500);
  const body = await p.locator('body').innerText();
  say('after the tap: asks', await p.getByRole('region', { name: 'Asked for' }).count(), '| alarms', await p.locator('.alarm').count(), '|', await time(p));
  assert.match(body, /Sam had already said no to Juniper/, 'nothing on the page says that the tap did nothing');
});
await check('E both tap Give 15', () => home(eve), async (h) => {
  const a = await h.open('Alex'), s = await h.open('Sam');
  await btn(a, 'Give Juniper 15 min').click(); await a.waitForTimeout(600); await s.waitForTimeout(8000);
  await btn(s, 'Give Juniper 15 min').click(); await s.waitForTimeout(600);
  const c = await h.control(); const gave = c.orders.map((o) => minutesIn(o.order));
  say('gifts:', gave, '| Sam was asked first:', await sheet(s).isVisible());
  assert.equal(gave.length, 1, 'the second parent was not asked first');
});
await check('F one tap yes to an ask just after a gift the page already shows', () => home(eve), async (h) => {
  await askTime(h);
  await h.sam('press', { childId: 'juniper', id: randomUUID(), press: { kind: 'give', minutes: 15 } });
  const a = await h.open('Alex');
  await p15(a);
  const c = await h.control(); const gave = c.orders.map((o) => minutesIn(o.order));
  say('gifts:', gave, '| asked first:', await sheet(a).isVisible());
  assert.equal(gave.length, 1, '15 on top of 15 with no word');
});
async function p15(p: Page) { await p.getByRole('region', { name: 'Asked for' }).getByRole('button', { name: 'Give 15 min' }).click(); await p.waitForTimeout(800); }
await check('G give after more was used than allowed', () => home(eve, (d) => { d.days.holiday.funMinutes = 60; }), async (h) => {
  const id = randomUUID(); await h.alex('press', { childId: 'juniper', id, press: { kind: 'give', minutes: 30 } });
  await h.plays('2026-12-22T15:00:00Z', 80); await h.alex('takeBack', { childId: 'juniper', orderId: id }); await h.hear();
  const p = await h.open('Alex'); say('before:', await time(p));
  await btn(p, 'Give Juniper another amount').click();
  const promise = await sheet(p).locator('.well').innerText(); say('sheet:', promise);
  await sheet(p).getByRole('button', { name: 'Give 15 min' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  const t = await time(p); say('after:', t);
  assert.match(promise, new RegExp('will have ' + t.split(' | ')[0] + ' left'), 'the sheet promised something else');
});
await check('H limits changed today, laptop has not heard', () => home(eve), async (h) => {
  const p = await h.open('Alex');
  await btn(p, "Change Juniper's limits").click(); await btn(p, 'Less: On holidays, fun for').click(); await sheet(p).getByRole('button', { name: 'Today', exact: true }).click();
  await sheet(p).getByRole('button', { name: 'Save, from today' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  const c = await h.control(); const t = await time(p);
  say('card:', t); say('newest rules', c.rules.at(-1)!.version, '| laptop holds', c.laptops[0]!.rulesVersion, '| Changed today shown:', await p.getByRole('region', { name: 'Changed today' }).count());
  assert.match(await p.locator('main').innerText(), /Not on the laptop yet|waiting for the laptop/, 'nothing says the laptop does not have it');
});
await check('I taken back, laptop has not heard', () => home(eve, (d) => { d.days.holiday.funMinutes = 60; }), async (h) => {
  await h.plays('2026-12-22T15:00:00Z', 60); await h.sam('press', { childId: 'juniper', id: randomUUID(), press: { kind: 'give', minutes: 60 } }); await h.hear();
  const p = await h.open('Alex'); say('before:', await time(p));
  await btn(p, 'Take back: 1 h more fun').click(); await p.waitForTimeout(800);
  say('after:', await time(p), '| Changed today shown:', await p.getByRole('region', { name: 'Changed today' }).count(), '| the laptop has not checked in since');
  assert.match(await p.locator('main').innerText(), /Not on the laptop yet|waiting for the laptop/, 'nothing says the laptop still has the hour');
});
await check('J a lost save tried again, then the other parent changes it', () => home(eve), async (h) => {
  const p = await h.open('Alex'); await lose(p, 'saveRules');
  await btn(p, "Change Juniper's limits").click(); await btn(p, 'Less: On holidays, fun for').click();
  await sheet(p).getByRole('button', { name: 'Save, from tomorrow' }).click();
  await sheet(p).getByText('This may not have got through.').waitFor(); await sheet(p).getByRole('button', { name: 'Try again' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  const mine = (await h.control()).rules.at(-1)!; say('Alex saved', mine.version, mine.days.holiday.funMinutes);
  await h.sam('saveRules', { childId: 'juniper', basedOn: mine.version, from: 'tomorrow', draft: { ...structuredClone(draft), days: { ...draft.days, holiday: { ...draft.days.holiday, funMinutes: 60 } } } });
  await refresh(p); say('Sam then saved 60');
  await btn(p, "Change Juniper's limits").click(); await btn(p, 'More: Free minutes a day').click();
  await sheet(p).getByRole('button', { name: 'Save, from tomorrow' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  const last = (await h.control()).rules.at(-1)!; say('Alex changed only the free minutes. Holiday fun is now', last.days.holiday.funMinutes);
  assert.equal(last.days.holiday.funMinutes, 60, "Sam's 60 was undone");
});
const twoKinds = async (h: Home) => { for (const [childId, kind] of [['juniper', 'school'], ['rowan', 'just-play']] as const) { const d = structuredClone(draft); d.sites.push({ domain: 'scratch.example', path: null, kind }); await h.alex('saveRules', { childId, basedOn: 1, from: 'today', draft: d }); } };
const kindOf = async (h: Home, c: string) => (await h.control(c)).rules.at(-1)!.sites.find((s) => s.domain === 'scratch.example')?.kind ?? 'not on the list';
await check("L1 remove one child's line", () => home(eve), async (h) => {
  await twoKinds(h); const p = await h.open('Alex'); await btn(p, 'See and change the list').click();
  const line = sheet(p).locator('section[data-key="just-play"] li', { hasText: 'scratch.example' }); say('the line in Fun:', (await line.innerText()).replace(/\n+/g, ' | '));
  await line.getByRole('button', { name: 'Remove scratch.example' }).click(); await line.getByRole('button', { name: 'Yes, remove' }).click(); await p.waitForTimeout(1000);
  say('Juniper:', await kindOf(h, 'juniper'), '| Rowan:', await kindOf(h, 'rowan'));
  assert.equal(await kindOf(h, 'juniper'), 'school', "Juniper's homework site went too");
});
await check("L2 change one child's line", () => home(eve), async (h) => {
  await twoKinds(h); const p = await h.open('Alex'); await btn(p, 'See and change the list').click();
  await sheet(p).locator('section[data-key="just-play"] li', { hasText: 'scratch.example' }).getByRole('button', { name: 'Change scratch.example' }).click();
  say('pressed after Change on Rowan Fun:', await sheet(p).locator('[aria-pressed=true]').allInnerTexts());
  await sheet(p).getByRole('button', { name: 'Ask first' }).click(); await sheet(p).getByRole('button', { name: 'Save, from today' }).click(); await p.waitForTimeout(1000);
  say('Juniper:', await kindOf(h, 'juniper'), '| Rowan:', await kindOf(h, 'rowan'));
  assert.equal(await kindOf(h, 'juniper'), 'school');
});
await check('M the other parent changed their mind', () => home(eve, (d) => { d.mayTakeMinutes = true; }), async (h) => {
  await h.laptop('sendMinute', pic('2026-12-22T16:00:00Z')); await h.laptop('sendMinute', pic('2026-12-22T16:09:00Z')); for (let i = 1; i < 9; i += 1) await h.laptop('sendMinute', pic('2026-12-22T16:0' + i + ':00Z'));
  const { deviceId } = (await h.control()).laptops[0]!;
  await h.laptop('sendClaims', { claims: [{ id: 'claim-1', button: 'for-school', from: '2026-12-22T16:00:00Z', to: '2026-12-22T16:10:00Z', pressedAt: '2026-12-22T16:00:00Z', finishedAt: '2026-12-22T16:10:00Z', words: null, page: null }] });
  await h.plays('2026-12-22T16:00:00Z', 10, 'trust', 'claim-1');
  for (const says of ['school', 'own-interest'] as const) { await h.sam('answer', { id: randomUUID(), childId: 'juniper', deviceId, from: '2026-12-22T16:00:00Z', to: '2026-12-22T16:10:00Z', says }); h.clock.now += min; }
  const p = await h.open('Alex'); await p.getByRole('button', { name: /Say what this was/ }).first().click(); await sheet(p).getByRole('button', { name: 'Own interest' }).click();
  const t = (await sheet(p).innerText()).replace(/\n+/g, ' | '); say(t);
  assert.ok(!/Sam said school, and the kinder answer stands/.test(t), 'Sam has already changed it to own interest');
});
function pic(at: string): MinuteUpload { const area = { left: 0, top: 0, width: 1366, height: 768 }; const b = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('x'.repeat(200))]).toString('base64');
  return { id: randomUUID(), at, screens: [area], otherAppInFront: false, windows: [{ pictured: true, source: { kind: 'window', windowId: 1, area, front: true }, page: { url: 'https://volcano.example/', title: 'Volcano' }, picture: { id: randomUUID(), takenAt: at, mime: 'image/jpeg', full: b, small: b } }] }; }
await check('N the later closing time is shortened by the other parent', () => home('2026-12-22T19:30:00Z', (d) => { d.days.holiday.funMinutes = 60; }), async (h) => {
  await h.plays('2026-12-22T15:00:00Z', 60);
  const a = await h.open('Alex'), s = await h.open('Sam');
  await btn(s, 'Give Juniper another amount').click(); await sheet(s).getByRole('button', { name: '45 min' }).click(); await sheet(s).getByRole('button', { name: /Move it to/ }).click(); await sheet(s).locator('button[type=submit]').click(); await sheet(s).waitFor({ state: 'hidden' });
  say('Sam:', await time(s));
  await btn(a, 'Give Juniper another amount').click(); await sheet(a).getByRole('button', { name: '45 min' }).click();
  await sheet(a).getByRole('button', { name: '30 min' , exact: true}).click(); const more = sheet(a).getByRole('button', { name: /Move it to/ });
  if (await more.count()) { await more.click(); } else { await sheet(a).getByRole('button', { name: '45 min' }).click(); await more.click(); }
  await sheet(a).locator('button[type=submit]').click();
  // Sam's gift came in between, so Alex is shown it and asked once more.
  await sheet(a).getByText(/Sam gave 45 min/).waitFor(); await a.waitForTimeout(300); await sheet(a).locator('button[type=submit]').click(); await sheet(a).waitFor({ state: 'hidden' });
  say('Alex:', await time(a)); await refresh(s); say('Sam now:', await time(s));
  assert.match(await time(s), /Fun shuts at 20:(45|50)/, 'Sam had moved it to 20:20, and 75 min need until 20:45');
  assert.match(await time(s), /^1 h 15 min/);
});
await check('O Give 15 after fun has shut', () => home('2026-12-22T20:10:00Z'), async (h) => {
  const p = await h.open('Alex'); say('before:', await time(p)); await btn(p, 'Give Juniper 15 min').click(); await p.waitForTimeout(800); await h.hear(); await refresh(p);
  const t = await time(p); say('after:', t, '| sheet open:', await sheet(p).isVisible());
  assert.equal((await h.control()).orders.length, 0);
  // The later time is chosen already (T15.1), and the button says it. Leaving it says what that costs.
  await sheet(p).getByRole('button', { name: /Give 15 min, until/ }).waitFor();
  await sheet(p).getByRole('button', { name: /Leave it at/ }).click();
  await sheet(p).getByText(/None of it can be used/).waitFor();
});
await check("P tomorrow's free minutes said as today's", () => home(eve), async (h) => {
  await h.sam('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: { ...structuredClone(draft), trustMinutes: 5, unlisted: 'ask' } });
  const p = await h.open('Alex'); const t = (await p.getByRole('region', { name: 'Limits and sites' }).locator('[data-key=juniper]').innerText()).replace(/\n+/g, ' | '); say(t);
  say('in force today: 30 free minutes, unlisted', (await h.control()).rules[0]!.unlisted);
  assert.ok(!/5 min a day are free/.test(t) || /tomorrow[^|]*5 min a day/i.test(t));
});
await check('R a gift tried again leaves the old number, and the next is one tap', () => home(eve), async (h) => {
  const p = await h.open('Alex'); await lose(p, 'press');
  await btn(p, 'Give Juniper another amount').click(); await sheet(p).getByRole('button', { name: '30 min' }).click(); await sheet(p).getByRole('button', { name: 'Give 30 min' }).click();
  await sheet(p).getByText('This may not have got through.').waitFor(); await sheet(p).getByRole('button', { name: 'Try again' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  await p.waitForTimeout(5000); const t = await time(p); say('5 s after it got through:', t);
  assert.match(t, /^2 h 30 min/, 'the page still shows the number from before the gift');
});
await check('U a day with no fun', () => home(eve, (d) => { d.days.holiday.funMinutes = 0; }), async (h) => { const p = await h.open('Alex'); const t = await time(p); say(t); assert.ok(!/All used/.test(t), 'none was allowed and none was used'); });
await check('S one tap yes while fun is stopped', () => home(eve), async (h) => {
  const askId = await askTime(h); await h.sam('press', { childId: 'juniper', id: randomUUID(), press: { kind: 'stop-fun', inMinutes: 0, forMinutes: null } }); const p = await h.open('Alex'); await p15(p);
  say(await time(p), '| sheet:', await sheet(p).isVisible(), askId.length); assert.ok(await sheet(p).isVisible(), 'the child is told yes, and fun stays stopped until 04:00');
});

await check('T a gift that never arrived, tried again', () => home(eve), async (h) => {
  const p = await h.open('Alex'); let once = true; await p.route('**/api/press', async (r) => { if (once) { once = false; await r.abort(); } else await r.continue(); });
  await btn(p, 'Give Juniper another amount').click(); await sheet(p).getByRole('button', { name: '30 min' }).click(); await sheet(p).getByRole('button', { name: 'Give 30 min' }).click();
  await sheet(p).getByText('This may not have got through.').waitFor(); await sheet(p).getByRole('button', { name: 'Try again' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  await p.waitForTimeout(8000); say('8 s after it got through:', await time(p), '| Changed today:', await p.getByRole('region', { name: 'Changed today' }).count(), '| at home:', (await h.control()).orders.length);
  await btn(p, 'Give Juniper 15 min').click(); await p.waitForTimeout(800);
  const n = (await h.control()).orders.map((o) => minutesIn(o.order)); say('then one tap on Give 15. gifts:', n);
  assert.equal(n.length, 1, 'the page showed nothing of the 30, and did not ask before the next');
});
await check('V minutes taken from tomorrow', () => home(eve, (d) => { d.mayTakeMinutes = true; }), async (h) => {
  for (let i = 0; i < 10; i += 1) await h.laptop('sendMinute', pic('2026-12-22T16:0' + i + ':00Z'));
  await h.laptop('sendClaims', { claims: [{ id: 'claim-1', button: 'for-school', from: '2026-12-22T16:00:00Z', to: '2026-12-22T16:10:00Z', pressedAt: '2026-12-22T16:00:00Z', finishedAt: '2026-12-22T16:10:00Z', words: null, page: null }] });
  await h.plays('2026-12-22T16:00:00Z', 10, 'trust', 'claim-1');
  const p = await h.open('Alex'); await p.getByRole('button', { name: /Say what this was/ }).first().click(); await sheet(p).getByRole('button', { name: 'Own interest' }).click(); await sheet(p).getByRole('button', { name: '10 min', exact: true }).click(); await sheet(p).locator('button[type=submit]').click(); await sheet(p).waitFor({ state: 'hidden' });
  const t = (await p.getByRole('region', { name: 'Changed today' }).innerText()).replace(/\n+/g, ' | '); say(await time(p), '||', t);
  assert.match(t, /tomorrow/i);
});
await check('W a site for today, cut off, while the other parent\'s limits wait for tomorrow', () => home(eve), async (h) => {
  await h.sam('saveRules', { childId: 'juniper', basedOn: 1, from: 'tomorrow', draft: { ...structuredClone(draft), trustMinutes: 5 } });
  const p = await h.open('Alex'); let calls = 0;
  await p.route('**/api/saveRules', (r) => { calls += 1; return calls === 1 ? r.continue() : r.abort(); }); // the signal goes after the first
  await btn(p, 'See and change the list').click(); await sheet(p).getByLabel('Address').fill('https://new.example/');
  await sheet(p).getByRole('button', { name: 'Homework', exact: true }).click(); await sheet(p).getByRole('button', { name: 'Rowan', exact: true }).click();
  await sheet(p).getByRole('button', { name: 'Save, from today' }).click(); await p.waitForTimeout(1000);
  await sheet(p).getByRole('button', { name: 'Close' }).click();
  const now = (await h.control()).rules.map((r) => [r.startsOn, r.trustMinutes, r.sites.some((s) => s.domain === 'new.example')]); say('calls:', calls, '| held:', now);
  assert.deepEqual(now, [['2026-12-22', 30, true], ['2026-12-23', 5, true]], "Sam's limits for tomorrow are gone");
});
await check('W a page that kept no name, and one\'s own answer changed', () => home(eve), async (h) => {
  for (let i = 0; i < 10; i += 1) await h.laptop('sendMinute', pic('2026-12-22T16:0' + i + ':00Z'));
  const { deviceId } = (await h.control()).laptops[0]!;
  await h.laptop('sendClaims', { claims: [{ id: 'claim-1', button: 'for-school', from: '2026-12-22T16:00:00Z', to: '2026-12-22T16:10:00Z', pressedAt: '2026-12-22T16:00:00Z', finishedAt: '2026-12-22T16:10:00Z', words: null, page: null }] });
  await h.plays('2026-12-22T16:00:00Z', 10, 'trust', 'claim-1');
  await h.alex('answer', { id: randomUUID(), childId: 'juniper', deviceId, from: '2026-12-22T16:00:00Z', to: '2026-12-22T16:10:00Z', says: 'school' }); h.clock.now += min;
  const trust = async () => (await h.control()).used!.trustSeconds;
  assert.equal(await trust(), 0);
  const p = await h.open('Alex'); await p.evaluate(() => { localStorage.clear(); }); await p.reload(); // as when signed in since 0.1
  await p.getByRole('button', { name: /Say what this was/ }).first().click(); await sheet(p).getByRole('button', { name: 'Own interest' }).click();
  const t = (await sheet(p).locator('footer').innerText()).replace(/\n+/g, ' | '); say(t);
  await sheet(p).getByRole('button', { name: 'It was own interest' }).click(); await sheet(p).waitFor({ state: 'hidden' });
  assert.equal(await trust(), 600, 'home counts the ten minutes again');
  assert.match(t, /Free minutes left for the buttons: 30 min now, 20 min after/, 'so the page must have said so');
});
await check('X given back with five minutes to go', () => home('2026-12-22T19:55:00Z', (d) => { d.days.holiday.funMinutes = 10; }), async (h) => {
  for (let i = 0; i < 10; i += 1) await h.laptop('sendMinute', pic('2026-12-22T16:0' + i + ':00Z')); await h.plays('2026-12-22T16:00:00Z', 10);
  const p = await h.open('Alex'); await p.getByRole('button', { name: /Say what this was/ }).first().click(); await sheet(p).getByRole('button', { name: 'School', exact: true }).click();
  const t = (await sheet(p).locator('footer').innerText()).replace(/\n+/g, ' | '); say(t); assert.match(t, /give 10 back: (5 today, 5|4 today, 6) tomorrow/, 'only whole minutes before fun shuts are for today, and the clock runs on');
});
await check('Y the Join button stays where it is while the time left is still on its way', () => home(eve), async (h) => {
  const p = await h.open('Alex');
  await p.route('**/api/control', async (r) => { await new Promise((d) => { setTimeout(d, 1500); }); await r.continue(); });
  await p.reload();
  const join = btn(p, 'Join another laptop');
  await join.waitFor();
  const place = () => join.evaluate((b) => b.getBoundingClientRect().top + scrollY);
  const before = await place();
  await p.waitForTimeout(2500);
  assert.equal(await place(), before, 'it moved under the finger');
});
await check('Z two parents say yes and no at once in a sheet', () => home(eve), async (h) => {
  const askId = await askTime(h); const p = await h.open('Alex');
  await p.getByRole('region', { name: 'Asked for' }).getByRole('button', { name: /Another amount/ }).click();
  await h.sam('answerAsk', { askId, says: 'no', note: null, minutes: null, open: null });
  await sheet(p).locator('button[type=submit]').click(); await sheet(p).getByText(/Sam has already said no/).waitFor();
  assert.equal((await h.control()).orders.length, 0);
});
await browser.close();
console.log(failures === 0 ? 'All passed' : failures + ' FAILED');
process.exit(failures === 0 ? 0 : 1);
