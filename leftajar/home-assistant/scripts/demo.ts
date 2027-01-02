// The demo, all on this computer: npm run demo -w @leftajar/home-assistant     Needs Docker. A minute or two to start, and about a quarter of an hour to give.
// Two windows open. One is a made-up child's laptop: Chromium with the real extension. The other is a made-up parent's page, in a real Home
// Assistant that runs in Docker. What to do and say is in docs-site/pages/demo.md. Every site is made up, and nothing goes to the internet once it is up.
// Every start is a fresh one: what the last demo left is thrown away first. test/demo.ts gives the whole of it by itself, with no windows.
// --remove   takes away what a demo left behind, if it was not ended with "q"
import { createHash, randomUUID, X509Certificate } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { codesFor, createClient, RulesDraft, stepAt } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';
import { chromium, type BrowserContext, type Page } from 'playwright';
import { buildExtension } from '../../extension/scripts/build.ts';
import { openSites } from '../../extension/scripts/made-up.ts';
import { noonZone } from '../../extension/test/noon.ts';
import { answer, makeFilm, places } from './demo-sites.ts';
import { hourSender } from './made-up-hour.ts';
import { docker, startHomeAssistant, takeAway } from './start.ts';

const name = 'leftajar-demo';
const out = import.meta.dirname + '/../dist/demo/';
/** In minutes. Small enough to run out while people watch. The ones in the guide's page on the demo are these. */
export const limits = { fun: 5, free: 3, warnAt: 3, code: 30 };
const pause = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });

/** This computer's own time, so that the clocks on show are right. Near midnight or 04:00, when a day of play ends, a zone where it is noon. */
function zoneNow(): string {
  const hour = new Date().getHours();
  return hour >= 6 && hour < 22 ? Intl.DateTimeFormat().resolvedOptions().timeZone : noonZone(Date.now());
}
const freePort = (): Promise<number> => new Promise((done, failed) => {
  const s = createServer().on('error', failed).listen(0, '127.0.0.1', () => { const { port } = s.address() as { port: number }; s.close(() => { done(port); }); });
});

export type Demo = Awaited<ReturnType<typeof startDemo>>;
export async function startDemo({ windows, say, fun = limits.fun, warnAt = limits.warnAt }: { windows: boolean; say: (words: string) => void; fun?: number; warnAt?: number }) {
  takeAway(name, out);
  const work = mkdtempSync(join(tmpdir(), 'leftajar-demo-'));
  const timeZone = zoneNow();
  const hidden = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const open: { close: () => unknown }[] = [hidden];
  const end = async (): Promise<void> => {
    for (const one of open.toReversed()) await Promise.resolve(one.close()).catch(() => undefined);
    takeAway(name, out);
    rmSync(work, { recursive: true, force: true });
  };
  try {
    say('Starting a made-up home. It takes a minute or two, and longer the first time.');
    const built = join(work, 'extension');
    const filmed = makeFilm(hidden, 45);
    filmed.catch(() => undefined); // Said below, where it is waited for.
    const [home, sites] = await Promise.all([
      startHomeAssistant({ name, out, address: 'localhost', port: await freePort(), owner: { name: 'Alex', username: 'alex' }, timeZone }),
      openSites(work, answer), buildExtension({ out: built, updateUrl: null }),
    ]);
    open.push(sites);
    const { origin, token, bearer, post, json, flow, until, parentCall, ownerId, ownerPassword, makeDashboard } = home;
    const sam = await home.addLogin('Sam', 'sam');
    const { flow_id: id } = await flow({ handler: 'leftajar' });
    const added = await flow({ address: origin, folder: '/leftajar', parents: [ownerId, sam.id], children: ['Juniper', 'Rowan'] }, id);
    if (added.type !== 'create_entry') throw new Error('Leftajar was not added to Home Assistant');
    // No help line on the child's pages. It is a setting, and the help sites stay open and unpictured all the same: step 12.
    const options = (body: object, of = ''): Promise<{ flow_id: string; type: string }> => json(post('/api/config/config_entries/options/flow' + (of && '/' + of), body, bearer));
    const { flow_id: choosing } = await options({ handler: added.result!.entry_id });
    if ((await options({ parents: [ownerId, sam.id], kept_days: 7, help_line: 'Nobody', tell_upset: false }, choosing)).type !== 'create_entry') throw new Error('The help line was not set');
    const parent = parentCall(token);
    const { children } = await until('the server', () => parent('overview', {}));
    const childId = (of: string): string => children.find((c) => c.name === of)!.childId;

    say('Home Assistant is up, with Leftajar in it. Next come two children, and an hour of Rowan\'s pictures.');

    // ---- The limits ----
    for (const child of [exampleRules.juniper, exampleRules.rowan]) {
      const { childId: _c, version: _v, startsOn: _s, savedBy: _b, savedAt: _a, ...draft } = child;
      const first = child === exampleRules.juniper;
      const day = { funMinutes: first ? fun : 60, funOpens: '04:00', laptopOpens: null };
      const night = { funCloses: '23:59', laptopCloses: null };
      await parent('saveRules', { childId: childId(first ? 'Juniper' : 'Rowan'), basedOn: 0, from: 'today', draft: RulesDraft.parse({
        ...draft, calendar: { terms: [], daysOff: [], knownUntil: '2026-01-01', chosen: [] }, timeZone, unlisted: 'either', unlistedAfter: 'uses-fun', trustMinutes: first ? limits.free : 45,
        warnAt: [warnAt], days: { school: day, weekend: day, holiday: day }, nights: { beforeSchool: night, other: night } }) });
    }

    // ---- Rowan has had a laptop for an hour. Juniper's is the one in the window, and has not joined ----
    const { sendHour } = await hourSender(hidden);
    const { code } = await parent('makePairingCode', { childId: childId('Rowan') });
    const version = (await import('../../extension/package.json', { with: { type: 'json' } })).default.version;
    const paired = await createClient({ origin, token: null, fetch })('pair', { code, installId: randomUUID(), laptopName: 'Red laptop', version });
    const rowan = createClient({ origin, token: paired.token, fetch });
    await sendHour(rowan, [
      { from: 56, to: 44, shows: ['doc'], as: 'school' }, { from: 44, to: 38, gap: 'not-in-use' }, { from: 38, to: 31, shows: ['doc', 'film'], as: 'fun' },
      { from: 31, to: 28, gap: 'not-pictured' }, { from: 28, to: 18, shows: ['hamsters'], as: 'trust' }, { from: 18, to: 0, shows: ['race'], as: 'fun' }]);
    await rowan('checkIn', { waitSeconds: 0, rulesVersion: 1, rulesRefused: null, done: [], codes: 0 });
    await rowan('heartbeat', { sentAt: new Date().toISOString(), version, waiting: 0, picturesFailing: false, chrome: '143', watchesCalls: true });
    const filmAt = out + 'The made-up race.webm';
    writeFileSync(filmAt, await filmed);

    say('Next, Juniper\'s laptop.');

    // ---- The child's laptop ----
    const shown = { channel: 'chromium', headless: !windows, ...(windows && { ignoreDefaultArgs: ['--enable-automation'] }) } as const;
    const quiet = windows ? ['--test-type'] : []; // Without it Chromium warns about the flags below, across the top of the window.
    const laptop: BrowserContext = await chromium.launchPersistentContext(join(work, 'laptop'), {
      ...shown, viewport: null, ignoreHTTPSErrors: true, locale: 'en-GB', timezoneId: timeZone,
      args: [...quiet, '--disable-extensions-except=' + built, '--load-extension=' + built, '--ignore-certificate-errors', '--no-proxy-server',
        ...(windows ? ['--window-position=0,30'] : ['--screen-info={0,0 1366x768}', '--force-device-scale-factor=2']), windows ? '--window-size=940,820' : '--window-size=1366,768',
        // Home Assistant is not in this: its address is on localhost, which is left alone.
        `--host-resolver-rules=MAP *:443 127.0.0.1:${sites.port}, EXCLUDE localhost`],
    });
    open.push(laptop);
    const worker = laptop.serviceWorkers()[0] ?? await laptop.waitForEvent('serviceworker');
    const ours = (file: string): string => new URL('/' + file, worker.url()).href;
    // Google's policy pins the sign on a real laptop. Here it would be under the jigsaw piece.
    const settings = await laptop.newPage();
    await settings.goto('chrome://extensions/');
    await settings.evaluate(`chrome.developerPrivate.updateExtensionConfiguration({ extensionId: '${new URL(worker.url()).hostname}', pinnedToToolbar: true })`).catch(() => { say('The Leftajar sign is under the jigsaw piece, at the top of the laptop.'); });
    await pause(1500); // Leftajar opens its set-up page by itself.
    const setup = laptop.pages().find((p) => p.url() === ours('setup.html')) ?? await laptop.newPage();
    if (setup.url() !== ours('setup.html')) await setup.goto(ours('setup.html'));
    for (const other of laptop.pages()) if (other !== setup) await other.close();
    // On a real laptop Google's policy gives it both of these.
    await setup.getByLabel('Server address').fill(origin);
    await setup.getByLabel('A name for this laptop').fill('Blue laptop');
    await setup.evaluate('scrollTo(0, 0)');

    say('Last, the parent\'s page.');

    // ---- The parent's page ----
    // The certificate counts as a good one, as at a real home. With a bad one Chromium keeps nothing of Home Assistant's pages, and its dashboard stays blank if home goes out of reach just as it opens.
    const key = createHash('sha256').update(new X509Certificate(readFileSync(out + 'config/fullchain.pem')).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
    const phoneBrowser = await chromium.launch({ ...shown, args: [...quiet, '--window-position=950,30', '--window-size=500,820', '--no-proxy-server', '--ignore-certificate-errors-spki-list=' + key] });
    open.push(phoneBrowser);
    const phone = await (await phoneBrowser.newContext({ ...(windows ? { viewport: null } : { viewport: { width: 500, height: 740 }, deviceScaleFactor: 2 }), locale: 'en-GB', timezoneId: timeZone })).newPage();
    await phone.goto(origin + '/leftajar/now');
    await phone.locator('input[name=username]').fill('alex');
    await phone.locator('input[name=password]').fill(ownerPassword);
    await phone.keyboard.press('Enter');
    await phone.locator('leftajar-page').getByRole('navigation', { name: 'Leftajar' }).waitFor({ timeout: 60_000 });

    // ---- What happens by itself once the laptop has joined: its pages open, and it is given codes ----
    const tabs: Partial<Record<'castles' | 'hamsters' | 'race', Page>> = {};
    let secret = '';
    const control = async () => (await parent('control', {})).children.find((c) => c.childId === childId('Juniper'))!;
    const joined = (async (): Promise<void> => {
      await setup.getByText('This laptop has joined').waitFor({ timeout: 0 });
      for (const tab of ['castles', 'hamsters', 'race'] as const) { const page = tabs[tab] = await laptop.newPage(); await page.goto(places[tab]).catch(() => undefined); }
      await setup.bringToFront();
      const { deviceId } = (await control()).laptops[0]!;
      secret = (await parent('setCodes', { deviceId, change: { what: 'make', minutes: limits.code } })).secret ?? '';
      await makeDashboard();
    })();
    joined.catch(() => undefined); // The window was shut first. Whoever waits for it hears why.

    let reachable = true;
    return {
      origin, laptop, setup, phone, tabs, joined, ours, control, parent, filmAt, end, childId, ownerPassword,
      /** What 1Password would show now. */
      code: async (): Promise<string> => { if (!secret) throw new Error('The laptop has not joined yet'); return (await codesFor(secret, [stepAt(Date.now())]))[0]!; },
      /** Home goes out of reach, as on a plane, or comes back. Says whether it can be reached. */
      away: (): boolean => { docker(reachable ? 'pause' : 'unpause', name); reachable = !reachable; return reachable; },
    };
  } catch (error) { await end(); throw error; }
}

const keys = `
  c   the code that 1Password would show now
  o   put home out of reach, as on a plane, and again to bring it back
  q   end the demo, and throw all of it away
`;
async function give(): Promise<void> {
  const demo = await startDemo({ windows: true, say: (words) => { console.log(words); } });
  const typed = createInterface({ input: process.stdin, output: process.stdout });
  // Ctrl+C here, or this window being shut, is the same as "q".
  const stop = new AbortController();
  typed.on('close', () => { stop.abort(); });
  process.on('SIGTERM', () => { stop.abort(); });
  console.log(`
Ready. Juniper's laptop is on the left and the parent's page is on the right.
Now follow https://chrisns.github.io/leftajar/demo.html, from step 1.

The film for step 9:  ${demo.filmAt}
To sign in again:     alex / ${demo.ownerPassword}
${keys}`);
  try {
    for (;;) {
      const key = (await typed.question('> ', { signal: stop.signal })).trim().toLowerCase();
      if (key === 'q') break;
      if (key === 'c') console.log(await demo.code().then((code) => `${code.slice(0, 3)} ${code.slice(3)}`, (error: unknown) => (error instanceof Error ? error.message : String(error))));
      else if (key === 'o') console.log(demo.away() ? 'Home is back.' : 'Home is out of reach.');
      else console.log(keys);
    }
  } catch { /* stopped */ } finally {
    console.log('\nTaking it all away.');
    typed.close();
    await demo.end();
  }
}

if (process.argv[1] === import.meta.filename) {
  const { remove } = parseArgs({ options: { remove: { type: 'boolean' } } }).values;
  if (remove) { takeAway(name, out); console.log('Taken away'); } else await give();
}
