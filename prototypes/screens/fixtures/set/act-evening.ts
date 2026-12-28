// Acts out the scripted evening in a real Chromium, and takes the pictures a correct laptop would take.
//   node fixtures/set/act-evening.ts                       the whole evening, as fast as it goes
//   node fixtures/set/act-evening.ts --out /some/folder    where to put pictures, events and the report
//   node fixtures/set/act-evening.ts --extension /folder --real-time --from 16:01 --to 16:12 --show
//                                                          loads an extension and acts at real speed; the extension takes the pictures
// Capture tests can import actEvening and pass onDesk and onTick. eveningRules has the rules this evening needs.
// Start-up is not instant: ignore anything an extension did before the first onTick.
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium, type BrowserContext, type Page as Tab } from 'playwright';
import { UploadMinute, type Picture, type WindowOnScreen } from '#contract';
import { carryOut, emptyDesk, evening, look, postedDuring, schedule, type Act, type Desk, type ExpectedMinute } from './evening.ts';
import { pageOf, showing, textOf } from './model.ts';
import { HEIGHT, InventedWeb, picture } from './site.ts';

export interface Options {
  out: string;
  /** Wait between acts as the script says, starting on a clock minute, so half past is half past. */
  realTime?: boolean;
  extension?: string; show?: boolean;
  /** "http://127.0.0.1:1234". The one real address the browser may reach. */
  home?: string;
  /** "16:01". Acts before from are done at once. */
  from?: string; to?: string;
  /** Called after every act. A browser cannot shut a lid, start an Android app or go idle, so a test must pretend those itself. */
  onDesk?: (desk: Desk, act: Act, context: BrowserContext) => Promise<void> | void;
  onTick?: (minute: string, expected: ExpectedMinute | null, context: BrowserContext) => Promise<void> | void;
  /** After the last act, while the browser is still open. */
  onEnd?: (context: BrowserContext) => Promise<void>;
}
export interface Report {
  minutesSent: string[]; pictures: number;
  /** Posted while no picture could show them: up too briefly, or in a shut panel. */
  missed: string[]; caught: string[];
  /** Asked for by the script, and not possible in a browser. */
  notActed: string[];
  strayRequests: string[]; pageErrors: string[];
}

export async function actEvening(options: Options): Promise<Report> {
  const { out, realTime = false, extension } = options;
  mkdirSync(out, { recursive: true });
  const profile = mkdtempSync(join(tmpdir(), 'invented-evening-'));
  const folder = extension && resolve(extension);
  const context = await chromium.launchPersistentContext(profile, {
    channel: 'chromium', headless: !options.show, viewport: folder ? null : { width: 1366, height: HEIGHT },
    args: ['--window-size=1366,768', ...(folder ? ['--screen-info={1366x768}', `--disable-extensions-except=${folder}`, `--load-extension=${folder}`] : [])],
  });
  const report: Report = { minutesSent: [], pictures: 0, missed: [], caught: [], notActed: [], strayRequests: [], pageErrors: [] };
  const uploads: UploadMinute[] = [];
  try {
    context.on('page', (p) => p.on('pageerror', (e) => report.pageErrors.push(e.message)));
    const web = new InventedWeb(options.home ?? null);
    await web.attach(context);
    const first = context.pages()[0] ?? await context.newPage();
    const tabs = new Map<string, Tab>();
    const desk = emptyDesk();
    const inFront = async (): Promise<void> => { for (const name of [desk.main[0], desk.beside]) if (name) await tabs.get(name)!.bringToFront(); };

    const openTab = async (act: Act & { do: 'open' }): Promise<Tab> => {
      if (act.beside) {
        // A true second window. Playwright's own newPage only makes tabs.
        const cdp = await context.newCDPSession(first);
        const arrives = context.waitForEvent('page');
        await cdp.send('Target.createTarget', { url: 'about:blank', newWindow: true, left: 683, top: 0, width: act.view.width, height: 768 });
        return arrives;
      }
      const opener = act.from ? tabs.get(act.from) : undefined;
      if (!opener) return context.newPage();
      const arrives = opener.waitForEvent('popup');
      await opener.evaluate(() => { window.open('about:blank'); });
      return arrives;
    };
    const perform = async (act: Act): Promise<void> => {
      carryOut(desk, act);
      switch (act.do) {
        case 'open': {
          const tab = await openTab(act);
          tabs.set(act.tab, tab);
          if (!folder) await tab.setViewportSize({ width: act.view.width, height: HEIGHT });
          await web.go(tab, act.view);
          break;
        }
        case 'close': await tabs.get(act.tab)!.close(); tabs.delete(act.tab); break;
        case 'change': case 'slide': {
          const tab = tabs.get(act.tab)!;
          // A page nobody can see does not draw, so Chrome would never finish the change. Look at it first.
          await tab.bringToFront();
          await web.change(tab, desk.tabs.get(act.tab)!.view);
          break;
        }
        case 'front': case 'hands': break;
        case 'lid': case 'outside-chrome': if (!options.onDesk) report.notActed.push(`${act.at} ${act.do} ${act.is}`); break;
      }
      await inFront();
      await options.onDesk?.(desk, act, context);
    };

    const picturesOf = async (now: ExpectedMinute): Promise<void> => {
      const id = now.minute.slice(11, 16).replace(':', ''), takenAt = now.minute.replace(':00Z', ':30.200Z');
      const pictures: Picture[] = [], windows: WindowOnScreen[] = [], files: UploadMinute['files'] = [];
      for (const [i, w] of now.windows.entries()) {
        const width = w?.view.width ?? 683;
        const where = { windowId: i + 1, displayId: 'd1', box: { x: width === 1366 ? 0 : 683, y: 0, width, height: 768 }, front: i === 0 };
        if (!w) { windows.push({ ...where, shown: null }); continue; }
        const tab = tabs.get(w.tab)!;
        const shown = (await tab.evaluate(() => window.fixture.where())).map((s) => s.id + ' ' + s.text);
        const wanted = showing(w.view).map((s) => s.id + ' ' + s.text);
        if (JSON.stringify(shown) !== JSON.stringify(wanted)) throw new Error(`${now.minute}: the page shows ${shown.join(', ')} and the script says ${wanted.join(', ')}`);
        const file = await picture(tab), pictureId = `p-${id}-${i + 1}`;
        writeFileSync(join(out, pictureId + '.jpg'), file);
        pictures.push({ id: pictureId, source: { kind: 'window' }, takenAt, mime: 'image/jpeg', width, height: HEIGHT, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') });
        files.push({ pictureId, base64: file.toString('base64') });
        windows.push({ ...where, shown: { page: pageOf(w.view), pictureId, text: textOf(w.view), openedFrom: w.openedFrom && pageOf(w.openedFrom) } });
      }
      uploads.push(UploadMinute.parse({
        event: { id: 'e-' + id, why: 'timer', minute: now.minute, takenAt, localDate: now.minute.slice(0, 10), note: now.outsideChrome ? 'outside-chrome' : null, pictures, windows,
          alsoOpen: now.alsoOpen.map((v) => ({ page: pageOf(v), onScreen: false })) },
        files,
      }));
      report.pictures += pictures.length;
    };

    const seconds = (time: string): number => { const [h = 0, m = 0] = time.split(':').map(Number); return h * 3600 + m * 60; };
    const from = seconds(options.from ?? evening.from.slice(11, 16)), to = seconds(options.to ?? evening.to.slice(11, 16));
    if (!(from < to)) throw new Error('--from must be before --to');
    let started: number | null = null;
    for (const next of schedule().filter((n) => n.second < to)) {
      if (realTime && next.second >= from) {
        started ??= Math.ceil(Date.now() / 60_000) * 60_000;
        await new Promise((done) => setTimeout(done, started! + (next.second - from) * 1000 - Date.now()));
      }
      if ('act' in next) { await perform(next.act); continue; }
      if (next.second < from) continue;
      const now = look(desk, next.tick, next.second);
      const front = desk.beside ?? desk.main[0];
      if (front && desk.handsOffSince === null && desk.lidOpen && !desk.outsideChrome) await tabs.get(front)!.mouse.move(300 + next.second % 200, 400);
      if (now) { report.minutesSent.push(now.minute); if (!folder) await picturesOf(now); }
      await options.onTick?.(next.tick, now, context);
    }
    await options.onEnd?.(context);
    report.strayRequests = web.refused;
    const sent = new Set(report.minutesSent);
    for (const { said, page, minutes } of postedDuring()) {
      const seen = minutes.filter((m) => sent.has(m)).length;
      (seen > 0 ? report.caught : report.missed).push(`${said.author}, ${page}: "${said.text}"` + (seen > 0 ? `, in ${seen} minutes` : ''));
    }
    // No line says that a minute was skipped or which page was open: the report could be shown to a parent.
    writeFileSync(join(out, 'uploads.json'), JSON.stringify(uploads.map((u) => u.event), null, 1));
    writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 1));
    return report;
  } finally {
    await context.close();
    rmSync(profile, { recursive: true, force: true });
  }
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { values } = parseArgs({ options: {
    out: { type: 'string' }, extension: { type: 'string' }, 'real-time': { type: 'boolean' }, show: { type: 'boolean' }, from: { type: 'string' }, to: { type: 'string' },
  } });
  if (values.extension && !values['real-time']) throw new Error('An extension keeps its own clock, so --extension needs --real-time');
  const out = values.out ?? mkdtempSync(join(tmpdir(), 'invented-evening-out-'));
  const report = await actEvening({
    out, realTime: values['real-time'] ?? false, show: values.show ?? false,
    ...(values.extension ? { extension: values.extension } : {}), ...(values.from ? { from: values.from } : {}), ...(values.to ? { to: values.to } : {}),
  });
  console.log(JSON.stringify(report, null, 1));
  console.log(values.extension ? 'The extension took the pictures. This run took none, and "caught" means only that a picture that minute could show it.' : 'Pictures, events and report: ' + out);
}
