// Usage: node scripts/pictures.ts --keep directory [--stay | --remove]
// About four minutes, and Docker. Takes every picture of the parents' page again, in a real Home Assistant with made-up people, for the guide.
// Double size. Not a check: a screen that never comes is said, and the rest go on. --stay leaves it running, to look round, and --remove takes that away.
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { createClient, RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { chromium, type Page } from 'playwright';
import { noonZone } from '../../extension/test/noon.ts';
import { hourSender, type Stretch } from './made-up-hour.ts';
import { startHomeAssistant, takeAway } from './start.ts';

const name = 'leftajar-pictures';
const out = import.meta.dirname + '/../dist/pictures/';
const { keep, stay, remove } = parseArgs({ options: { keep: { type: 'string' }, stay: { type: 'boolean' }, remove: { type: 'boolean' } } }).values;
if (remove) { takeAway(name, out); process.exit(); }
if (!keep) throw new Error('--keep is a directory');
mkdirSync(keep, { recursive: true });
const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });
const minute = 60_000;

// Just past noon there whenever this runs, so fun is open and the day is young.
const timeZone = noonZone(Date.now());
const { origin, token, bearer, post, json, command, until, flow, addLogin, makeDashboard, parentCall, signIn, ownerId } =
  await startHomeAssistant({ name, out, address: 'localhost', port: 8126, owner: { name: 'Alex', username: 'alex' }, timeZone });
const sam = await addLogin('Sam', 'sam');
const browser = await chromium.launch();
let missed = 0;
try {
  /** Signed in as the first parent. */
  const open = async (viewport: { width: number; height: number }, colorScheme: 'light' | 'dark' = 'light', as = token): Promise<Page> => {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme, timezoneId: timeZone, locale: 'en-GB', ignoreHTTPSErrors: true, isMobile: viewport.width < 600, hasTouch: viewport.width < 600 });
    await context.addInitScript(([hassUrl, access_token]) => {
      localStorage.setItem('hassTokens', JSON.stringify({ access_token, token_type: 'Bearer', expires_in: 1800, hassUrl, clientId: hassUrl + '/', expires: Date.now() + 1_700_000, refresh_token: '' }));
    }, [origin, as] as const);
    return context.newPage();
  };
  const step = async (what: string, does: () => Promise<void>): Promise<void> => {
    try { await does(); } catch (error) { missed += 1; console.error('MISSED  ' + what + ': ' + String(error).slice(0, 600)); await desk.screenshot({ path: join(keep, 'missed-' + what.replaceAll(' ', '-') + '.png') }); }
  };
  const shot = async (page: Page, as: string): Promise<void> => { await pause(1500); await page.screenshot({ path: join(keep, as + '.png') }); console.log('took  ' + as); };
  const desk = await open({ width: 1366, height: 820 });

  await step('the form that adds it', async () => {
    await desk.goto(origin + '/config/integrations/dashboard/add?domain=leftajar');
    const yes = desk.getByRole('button', { name: /^(OK|Yes)$/ });
    const address = desk.locator('step-flow-form input').first();
    await yes.or(address).first().waitFor({ timeout: 60_000 });
    if (await yes.isVisible()) await yes.click();
    await address.fill('https://home.example.org');
    await desk.locator('step-flow-form input').nth(1).fill('/leftajar');
    await shot(desk, 'ha-add');
  });
  // Whatever the form above began is left, and never sent.
  const { flow_id: id } = await flow({ handler: 'leftajar' });
  const added = await flow({ address: origin, folder: '/leftajar', parents: [ownerId, sam.id], children: ['Juniper', 'Rowan'] }, id);
  if (added.type !== 'create_entry') throw new Error('It was not added');
  const parent = parentCall(token);
  await until('the server', () => parent('overview', {}));

  // ==== A made-up hour on each child's laptop ====
  const { at, sendHour } = await hourSender(browser);
  const days: Record<string, { laptop: string; hour: Stretch[] }> = {
    Juniper: { laptop: 'Blue laptop', hour: [
      { from: 56, to: 44, shows: ['doc'], as: 'school' }, { from: 44, to: 38, gap: 'not-in-use' }, { from: 38, to: 31, shows: ['doc', 'film'], as: 'fun' },
      { from: 31, to: 28, gap: 'not-pictured' }, { from: 28, to: 18, shows: ['hamsters'], as: 'trust' }, /* No word. */ { from: 12, to: 0, shows: ['race'], as: 'fun' }] },
    Rowan: { laptop: 'Red laptop', hour: [{ from: 40, to: 25, shows: ['film'], as: 'fun' }, { from: 25, to: 10, gap: 'not-in-use' }, { from: 10, to: 0, shows: ['doc'], as: 'school' }] },
  };
  const laptops = new Map<string, ReturnType<typeof createClient>>();
  for (const { childId, name: child } of (await parent('overview', {})).children) {
    const first = child === 'Juniper';
    const { childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft } = first ? exampleRules.juniper : exampleRules.rowan;
    await parent('saveRules', { childId, basedOn: 0, from: 'today', draft: RulesDraft.parse({ ...draft, calendar: { terms: [], daysOff: [], knownUntil: '2026-01-01', chosen: [] }, timeZone, unlistedAfter: 'uses-fun' }) });
    const { code } = await parent('makePairingCode', { childId });
    const { laptop: laptopName, hour } = days[child]!;
    const paired = await createClient({ origin, token: null, fetch })('pair', { code, installId: randomUUID(), laptopName, version: '0.3.0' });
    const laptop = createClient({ origin, token: paired.token, fetch });
    laptops.set(childId, laptop);
    await sendHour(laptop, hour);
    await laptop('checkIn', { waitSeconds: 0, rulesVersion: 1, rulesRefused: null, done: [], codes: 0 });
    if (first) await laptop('ask', { id: randomUUID(), at: at(1), words: 'one more race', kind: 'time', minutes: 15 });
    await laptop('heartbeat', { sentAt: new Date().toISOString(), version: '0.3.0', waiting: 0, picturesFailing: false, chrome: '143', watchesCalls: true });
    console.log(child + "'s laptop is in");
  }

  // School holidays, from a calendar that both children share.
  await flow({ calendar_name: 'School holidays', import: 'create_empty' }, (await flow({ handler: 'local_calendar' })).flow_id);
  const calendar = 'calendar.school_holidays';
  await until('the calendar', async () => (await command<{ entity_id: string }[]>(token, { type: 'get_states' })).find((s) => s.entity_id === calendar));
  const dayFrom = (days: number): string => new Intl.DateTimeFormat('en-CA', { timeZone }).format(Date.now() + days * 1440 * minute);
  for (const [summary, from, to] of [['Christmas holidays', 0, 5], ['Training day', 5, 6], ['Half term', 46, 51]] as const) { // The end is the day after.
    const reply = await post('/api/services/calendar/create_event', { entity_id: calendar, summary, start_date: dayFrom(from), end_date: dayFrom(to) }, bearer);
    if (!reply.ok) throw new Error('No event: ' + await reply.text());
  }
  const entry = added.result!.entry_id;
  const childFlow = (body: object, of = ''): Promise<{ flow_id: string; reason?: string }> => json(post('/api/config/config_entries/subentries/flow' + (of && '/' + of), body, bearer));
  for (const { subentry_id, title } of await command<{ subentry_id: string; title: string }[]>(token, { type: 'config_entries/subentries/list', entry_id: entry })) {
    const { flow_id } = await childFlow({ handler: [entry, 'child'], subentry_id });
    const { reason } = await childFlow({ name: title, holidays: [calendar], copy_messages: false, more: { updates: 'trial' } }, flow_id);
    if (reason !== 'reconfigure_successful') throw new Error('The calendar was not chosen for ' + title);
  }
  await until('the holidays', async () => (await parent('control', {})).children.every((c) => c.rules.every((r) => r.calendar.daysOff.length === 3)));
  for (const { childId, rules } of (await parent('control', {})).children) await laptops.get(childId)!('checkIn', { waitSeconds: 0, rulesVersion: Math.max(...rules.map((r) => r.version)), rulesRefused: null, done: [], codes: 0 });

  // ==== The page ====
  const phone = await open({ width: 390, height: 844 });
  const tab = (page: Page, to: string): Promise<void> => page.getByRole('navigation', { name: 'Leftajar' }).getByRole('link', { name: to, exact: true }).click();
  const press = (page: Page, what: string | RegExp): Promise<void> => page.getByRole('button', { name: what }).first().click();
  const into = async (page: Page, to = 'now'): Promise<void> => { await page.goto(`${origin}/leftajar/${to}`); await page.getByRole('navigation', { name: 'Leftajar' }).waitFor({ timeout: 60_000 }); await pause(2500); };
  await step('now, on a phone', async () => {
    await into(phone); await shot(phone, 'p-now');
  });
  await step('now, at a desk', async () => { await into(desk); await shot(desk, 'p-desk'); });
  await step('now, in the dark', async () => { const dark = await open({ width: 1366, height: 820 }, 'dark'); await into(dark); await shot(dark, 'p-desk-dark'); });
  await step('answers', async () => {
    const shut = (): Promise<void> => press(phone, /^(Close|Cancel)$/);
    await press(phone, 'Say no to Juniper'); await shot(phone, 'p-no'); await shut();
    await press(phone, 'Give Juniper another amount'); await shot(phone, 'p-give'); await shut();
    await press(phone, 'Stop fun for Juniper'); await shot(phone, 'p-stop'); await shut();
    await press(phone, 'Open a site for Juniper'); await shot(phone, 'p-open-site');
  });
  await step('pictures', async () => {
    await into(phone, 'pictures');
    await phone.getByRole('link', { name: 'Juniper', exact: true }).click(); await pause(1500); await shot(phone, 'p-day');
    await phone.getByText('Not pictured').first().evaluate((e) => { (e as unknown as { scrollIntoView: (how: object) => void }).scrollIntoView({ block: 'center' }); }); await shot(phone, 'p-day-gaps');
    await into(desk, 'pictures'); await desk.getByRole('link', { name: 'Juniper', exact: true }).click(); await pause(1500); await shot(desk, 'p-day-desk');
  });
  await step('the foot of pictures', async () => {
    for (const [title, as] of [['What the gaps mean', 'p-gaps'], ['If something worries you', 'p-worry']] as const) {
      const heading = phone.getByText(title, { exact: true });
      await heading.click(); await heading.evaluate((e) => { (e as unknown as { scrollIntoView: () => void }).scrollIntoView(); }); await shot(phone, as);
    }
  });
  await step('one picture, kept', async () => {
    await into(phone); await press(phone, /Juniper's latest picture/); await pause(1500); await shot(phone, 'p-picture');
    for (let i = 0; i < 26; i += 1) await press(phone, 'Earlier');
    await shot(phone, 'p-picture-two');
    await press(phone, 'Keep this'); await shot(phone, 'p-keep');
    await phone.goBack(); await into(phone); await press(phone, /Juniper's latest picture/); await pause(1000);
    await press(phone, 'Lock this away'); await shot(phone, 'p-lock');
  });
  await step('limits', async () => {
    await into(phone, 'limits'); await shot(phone, 'p-limits-tab');
    await press(phone, "Change Juniper's limits"); await shot(phone, 'p-limits');
    await phone.getByText('Days with no school').evaluate((e) => { (e as unknown as { scrollIntoView: () => void }).scrollIntoView(); }); await shot(phone, 'p-holidays');
    await into(phone, 'limits'); await press(phone, "Change everyone's limits"); await shot(phone, 'p-everyone');
    await into(phone, 'limits'); await press(phone, 'See and change the list'); await shot(phone, 'p-sites');
    await into(phone, 'limits'); await press(phone, 'Change calls'); await shot(phone, 'p-calls');
    await into(phone, 'limits'); await press(phone, 'Set up codes'); await shot(phone, 'p-codes');
  });
  await step('laptops', async () => { await into(phone, 'laptops'); await shot(phone, 'p-laptops'); await press(phone, 'Join another laptop'); await phone.locator('.code').waitFor(); await shot(phone, 'p-join'); });

  // ==== Home Assistant's own pages ====
  await step('its settings', async () => {
    await desk.goto(origin + '/config/integrations/integration/leftajar'); await desk.getByText('Juniper').first().waitFor({ timeout: 60_000 }); await shot(desk, 'ha-page');
    await press(desk, 'Add child'); await desk.locator('step-flow-form input').first().fill('Willow'); await shot(desk, 'ha-child');
  });
  await step('the options', async () => {
    await desk.goto(origin + '/config/integrations/integration/leftajar'); await desk.getByText('Juniper').first().waitFor({ timeout: 60_000 });
    await press(desk, 'Configure'); await desk.getByText('Keep pictures for').first().waitFor(); await shot(desk, 'ha-configure');
  });
  await step('somebody who is not a parent', async () => {
    const rowan = await addLogin('Rowan', 'rowan');
    const page = await open({ width: 390, height: 844 }, 'light', await signIn('rowan', rowan.password));
    await page.goto(origin + '/leftajar'); await pause(6000); await shot(page, 'p-not-a-parent');
  });
  await step('the media browser', async () => { await desk.goto(origin + '/media-browser/browser/app%2Cmedia-source%3A%2F%2Fleftajar'); await pause(4000); await shot(desk, 'ha-media'); });
  await step('a dashboard', async () => { await makeDashboard(); await desk.goto(origin + '/leftajar-laptops/juniper'); await pause(4000); await shot(desk, 'ha-dash'); });
} finally {
  await browser.close();
  if (stay) writeFileSync(out + 'logins.txt', `${origin}/leftajar   sam / ${sam.password}\n`, { mode: 0o600 });
  else takeAway(name, out);
}
if (missed > 0) { console.error(missed + ' missed'); process.exitCode = 1; }
