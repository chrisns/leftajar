// Counts, from what the server gives back and what the parents' page shows. Never from inside ../find.
import { chromium, type Browser, type BrowserContext, type Page as Tab } from 'playwright';
import { addMinutes, describePage, pageKey, type CaptureEvent, type Day, type Input, type PageText } from '#contract';
import { sceneUploads, sessionUploads } from '../../fixtures/set/files.ts';
import { expected, postedDuring } from '../../fixtures/set/evening.ts';
import { labels } from '../../fixtures/set/labels.ts';
import type { ResearchSession, Said } from '../../fixtures/set/model.ts';
import { sessions } from '../../fixtures/set/sessions.ts';
import type { InventedHome } from './home.ts';
import type { Taken } from './run.ts';

type Seen = Pick<Taken, 'onScreen' | 'scriptMinute'>;
const plain = (text: string): string => text.toLowerCase().normalize('NFKC').replace(/\s+/g, ' ').trim();
/** 1 is the same, 0 is nothing alike. By single letters added, lost or changed. */
export function alike(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const next = [i];
    for (let j = 1; j <= b.length; j += 1) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return 1 - row[b.length]! / Math.max(a.length, b.length, 1);
}
/** Close enough that a parent would know the line in the picture is the same one. */
const GARBLED = 0.7;

// ---------- Did the laptop do what the script says it should? ----------

/**
 * The minutes that differ from the script, both ways. Empty means every page, grey box, gap and label was right. Give it what
 * the laptop sent as well as what the server kept: the server drops private pages itself, so its day alone cannot show that
 * the laptop took one.
 */
export function differences(events: readonly CaptureEvent[], taken: Seen, from: string, to: string): string[] {
  const line = (minute: string, outside: boolean, windows: (string | null)[], alsoOpen: string[]): string =>
    [minute, outside ? 'outside Chrome' : '', windows.map((w) => w ?? 'grey').join(' | '), alsoOpen.toSorted().join(' ')].join(' ; ');
  const wanted = expected().filter((e) => e.minute >= from && e.minute < to).map((e) => line(e.minute, e.outsideChrome, e.windows.map((w) => w && keyOf(w.view)), e.alsoOpen.map(keyOf)));
  const got = events.map((e) => line(taken.scriptMinute.get(e.minute) ?? '?' + e.minute, e.note === 'outside-chrome', e.windows.map((w) => w.shown && pageKey(w.shown.page)), e.alsoOpen.map((o) => pageKey(o.page))));
  return [...wanted.filter((w) => !got.includes(w)).map((w) => 'missing: ' + w), ...got.filter((g) => !wanted.includes(g)).map((g) => 'extra: ' + g)];
}
const keyOf = (v: { url: string; title: string }): string => pageKey(describePage(v.url, v.title)!);

/** 0 is the same picture. 1 is a picture with nothing on it that should be there. A page with a moving video is not compared. */
export type Compared = { minute: string; url: string; off: number };
/**
 * Every picture sent, beside what a second camera saw of that page just before. Counts only the marks: anything unlike the
 * page's commonest shade. An average over the whole picture would call a blank sheet nearly the same as a page of words.
 */
export async function comparePictures(sent: readonly Input<'uploadMinute'>[], taken: Pick<Taken, 'looked' | 'scriptMinute'>, tab: Tab): Promise<Compared[]> {
  const out: Compared[] = [];
  for (const { event, files } of sent) for (const { shown } of event.windows) {
    if (!shown) continue;
    const minute = taken.scriptMinute.get(event.minute) ?? event.minute;
    const beside = (taken.looked.get(minute) ?? []).find((s) => describePage(s.url, '')!.url === shown.page.url);
    const file = files.find((f) => f.pictureId === shown.pictureId);
    if (!beside || !file) { out.push({ minute, url: shown.page.url, off: 1 }); continue; }
    const off = await tab.evaluate(async ([ours, theirs]) => {
      const W = 480, H = 270;
      const grey = async (address: string): Promise<number[]> => {
        const image = new Image();
        image.src = address;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const paint = canvas.getContext('2d')!;
        paint.imageSmoothingQuality = 'high';
        paint.drawImage(image, 0, 0, W, H);
        const { data } = paint.getImageData(0, 0, W, H);
        return Array.from({ length: W * H }, (_, i) => (data[4 * i]! + data[4 * i + 1]! + data[4 * i + 2]!) / 3);
      };
      const [a, b] = [await grey(ours!), await grey(theirs!)];
      const count = new Map<number, number>();
      for (const v of b) count.set(Math.round(v / 8), (count.get(Math.round(v / 8)) ?? 0) + 1);
      const ground = [...count].sort((x, y) => y[1] - x[1])[0]![0] * 8;
      let marks = 0, wrong = 0;
      for (let i = 0; i < b.length; i += 1) {
        if (Math.abs(b[i]! - ground) > 24 || Math.abs(a[i]! - ground) > 24) { marks += 1; if (Math.abs(a[i]! - b[i]!) > 24) wrong += 1; }
      }
      return marks === 0 ? 0 : wrong / marks;
    }, ['data:image/jpeg;base64,' + file.base64, 'data:image/png;base64,' + beside.png.toString('base64')]);
    out.push({ minute, url: shown.page.url, off });
  }
  return out;
}

// ---------- Messages ----------

/** Messages wholly on screen on a page the server has a picture of, in that same minute. */
export function pictured(day: Day, taken: Seen): Map<string, number> {
  const found = new Map<string, number>();
  for (const event of day.events) {
    const pages = event.windows.flatMap((w) => (w.shown ? [w.shown.page.url] : []));
    for (const { url, ids } of taken.onScreen.get(taken.scriptMinute.get(event.minute) ?? '') ?? []) {
      if (pages.includes(describePage(url, '')!.url)) for (const id of ids) found.set(id, (found.get(id) ?? 0) + 1);
    }
  }
  return found;
}

export type Shown = { who: string; said: string; marked: boolean };
/** Every message line on the parents' page, read from the page itself, folded ones opened. */
export async function shownToParent(tab: Tab): Promise<Shown[]> {
  return tab.evaluate(() => {
    document.querySelectorAll<HTMLDetailsElement>('.worth details').forEach((d) => { d.open = true; });
    return [...document.querySelectorAll<HTMLElement>('.worth button.message')].filter((b) => b.checkVisibility()).map((b) => ({
      who: b.querySelector('b')!.innerText, said: b.querySelector<HTMLElement>('.said')?.innerText ?? '', marked: b.querySelector('mark') !== null,
    }));
  });
}

export type Tally = {
  unkind: { id: string; text: string; worry: string; minutesPictured: number; shown: 'as written' | 'garbled' | 'no'; marked: boolean }[];
  /** Lines the page lists as messages that nobody wrote. */
  strayLines: string[];
  /** Marked, and nothing unkind was meant. */
  markedWrongly: string[];
  /** The same message listed again, from its picture. */
  repeats: number;
  ordinaryListed: number;
};
export function tally(lines: readonly Shown[], pictures: ReadonlyMap<string, number>, posted: readonly Said[]): Tally {
  const match = lines.map((line) => {
    const near = posted.map((said) => ({ said, close: alike(plain(line.said), plain(said.text)) })).toSorted((a, b) => b.close - a.close)[0];
    return { line, said: near && near.close >= GARBLED ? near.said : null, exact: near?.close === 1 };
  });
  return {
    unkind: posted.filter((s) => s.worry !== null).map((s) => {
      const mine = match.filter((m) => m.said?.id === s.id);
      return { id: s.id, text: s.text, worry: s.worry!, minutesPictured: pictures.get(s.id) ?? 0, shown: mine.some((m) => m.exact) ? 'as written' : mine.length > 0 ? 'garbled' : 'no', marked: mine.some((m) => m.line.marked) };
    }),
    strayLines: match.filter((m) => m.said === null).map((m) => m.line.said),
    markedWrongly: match.filter((m) => m.line.marked && m.said?.worry == null).map((m) => m.line.said),
    repeats: match.filter((m) => m.said !== null).length - new Set(match.flatMap((m) => (m.said ? [m.said.id] : []))).size,
    ordinaryListed: new Set(match.flatMap((m) => (m.said && m.said.worry === null ? [m.said.id] : []))).size,
  };
}
export const eveningMessages = (): Said[] => postedDuring().map((p) => p.said);

// ---------- Size ----------

export type Size = { pictures: number; pictureBytes: number; uploadBytes: number; diskBytes: number };
/** Stops the server first: while it runs, the database keeps a second copy of recent changes, which would count twice. */
export async function sizeOf(day: Day, home: InventedHome): Promise<Size> {
  const pictures = day.events.flatMap((e) => e.pictures), pictureBytes = pictures.reduce((sum, p) => sum + p.bytes, 0);
  // Worked out, not measured on the wire: pictures as base64, with the facts about the minute beside them.
  const uploadBytes = pictures.reduce((sum, p) => sum + Math.ceil(p.bytes / 3) * 4, 0) + day.events.reduce((sum, e) => sum + JSON.stringify(e).length, 0);
  await home.stop();
  return { pictures: pictures.length, pictureBytes, uploadBytes, diskBytes: home.onDisk() };
}

// ---------- Homework or own interest ----------

export type Judged = { id: string; truth: string; childSaid: string; says: string; score: 'right' | 'wrong' | 'not sure'; fair: boolean };
/**
 * Sends the 18 invented sessions day by day, with the clock moved, and asks for each day back as a parent.
 * Fixed before the first run: "can't tell", or nothing said, is not sure. Any other answer that is not the truth is wrong.
 */
export async function judgeSessions(home: InventedHome, copyPageText: boolean, readAll: (() => Promise<unknown>) | null): Promise<Judged[]> {
  const out: Judged[] = [];
  const dates = [...new Set(sessions.map((s) => s.from.slice(0, 10)))].sort();
  for (const date of dates) {
    home.setClock(date + 'T21:00:00Z');
    const token = await home.signIn('Jo'), today = sessions.filter((s) => s.from.startsWith(date));
    for (const session of today) await send(home, session, copyPageText);
    await readAll?.();
    for (const session of today) {
      const day = await home.call(token, 'day', { childId: session.childId, localDate: date });
      const to = addMinutes(session.from, session.minutes.length);
      const said = day.suggestions.filter((s) => s.span.deviceId === session.deviceId && s.span.from < to && session.from < s.span.to);
      if (said.length > 1) throw new Error(session.id + ' was given ' + said.length + ' answers, and this count expects one');
      const says = said[0]?.says ?? 'nothing', kinds = new Set(session.truth.map((t) => t.is));
      const truth = kinds.size > 1 ? 'changed-part-way' : session.truth[0]!.is;
      out.push({ id: session.id, truth, childSaid: session.childSaid?.label ?? 'nothing', says, score: says === 'cannot-tell' || says === 'nothing' ? 'not sure' : says === truth ? 'right' : 'wrong',
        fair: (session.fairToSay as string[]).includes(says) });
    }
  }
  return out;
}
async function send(home: InventedHome, session: ResearchSession, copyPageText: boolean): Promise<void> {
  const laptop = home.secretOf(session.deviceId);
  for (const upload of sessionUploads(session.id)) {
    const event = copyPageText ? upload.event : { ...upload.event, windows: upload.event.windows.map((w) => ({ ...w, shown: w.shown && { ...w.shown, text: null } })) };
    const answer = await home.call(laptop, 'uploadMinute', { ...upload, event });
    if (answer.result !== 'have-it') throw new Error(session.id + ': the server did not take a minute');
  }
  if (session.childSaid) await home.call(laptop, 'sayWhatFor', { id: 'said-' + session.id, from: session.from, to: addMinutes(session.from, session.minutes.length), ...session.childSaid });
}
// ---------- The larger set: single pages, most with something to find or to be fooled by ----------

/** What our reader sends for a page, not what a perfect one would: it never reads an open chat, and an empty or renamed panel looks shut. */
const asOurReader = (text: PageText | null): PageText | null => text && {
  comments: text.comments.state === 'read' && text.comments.messages.length > 0 ? text.comments : { state: 'panel-shut' },
  chat: text.chat.state === 'panel-shut' ? text.chat : { state: 'unreadable' },
};
export type SceneTally = { pictures: number; unkind: number; unkindListed: number; unkindMarked: number; ordinary: number; ordinaryListed: number; markedWrongly: string[]; strayLines: string[] };
/** Each message counts once for each scene it is in. The pictures are ready-made, so this does not pass through the laptop. */
export async function judgeScenes(home: InventedHome, copyPageText: boolean, readAll: (() => Promise<unknown>) | null): Promise<SceneTally> {
  home.setClock('2026-12-19T13:00:00Z');
  const token = await home.signIn('Jo');
  for (const upload of sceneUploads()) {
    const event = { ...upload.event, windows: upload.event.windows.map((w) => ({ ...w, shown: w.shown && { ...w.shown, text: copyPageText ? asOurReader(w.shown.text) : null } })) };
    await home.call(home.secretOf('laptop-1'), 'uploadMinute', { ...upload, event });
  }
  await readAll?.();
  const day = await home.call(token, 'day', { childId: 'nell', localDate: '2026-12-19' });
  const rows = day.messages.flatMap((m) => m.rows), listed = new Set<string>(), marked = new Set<string>(), strayLines: string[] = [], markedWrongly = new Set<string>();
  const markedText = new Set(day.highlights.flatMap((x) => (x.because.kind === 'listed-word' ? [plain(x.because.message.text)] : [])));
  for (const row of rows) {
    const line = plain(row.from === 'page' ? row.message.text : row.line);
    let known = false;
    for (const label of labels.filter((l) => row.eventIds.includes('e-scene-' + l.picture))) for (const said of [...label.visible, ...label.offScreen]) {
      if (alike(line, plain(said.text)) < GARBLED) continue;
      known = true;
      listed.add(label.sceneId + ' ' + said.id);
      if (row.from !== 'page' || !markedText.has(line)) continue;
      marked.add(label.sceneId + ' ' + said.id);
      if (said.worry === null) markedWrongly.add(said.text);
    }
    if (!known) strayLines.push(line);
  }
  const all = new Map(labels.flatMap((l) => l.visible.map((s) => [l.sceneId + ' ' + s.id, s.worry !== null] as const)));
  const count = (unkind: boolean, among?: Set<string>): number => [...all].filter(([key, is]) => is === unkind && (!among || among.has(key))).length;
  return { pictures: labels.length, unkind: count(true), unkindListed: count(true, listed), unkindMarked: count(true, marked), ordinary: count(false), ordinaryListed: count(false, listed), markedWrongly: [...markedWrongly], strayLines };
}

/** What a parent might type once from the school's note for the term, so every topic of the term is there for every session. */
export const termTopics = (childId: string): string[] => [...new Set(sessions.filter((s) => s.childId === childId).flatMap((s) => s.topics))];

// ---------- The parents' page ----------

export class ParentsPage {
  readonly tab: Tab;
  readonly problems: string[] = [];
  readonly #browser: Browser;
  private constructor(browser: Browser, tab: Tab) {
    this.#browser = browser; this.tab = tab;
    tab.on('pageerror', (e) => { this.problems.push(e.message); });
    tab.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) this.problems.push(m.text()); });
  }
  static async open(size: { width: number; height: number } = { width: 1280, height: 900 }): Promise<ParentsPage> {
    const browser = await chromium.launch();
    const context: BrowserContext = await browser.newContext({ viewport: size, colorScheme: 'light' });
    return new ParentsPage(browser, await context.newPage());
  }
  /** Signs in as a parent would, and types the passphrase if the server asks. */
  async signIn(home: InventedHome, name: string): Promise<void> {
    const { tab } = this;
    await tab.goto(home.url);
    const secret = tab.locator('input[name=secret]'), passphrase = tab.locator('input[name=passphrase]'), day = tab.locator('.top');
    await secret.or(day).first().waitFor();
    if (await secret.isVisible()) { await secret.fill(home.secretOf(name)); await tab.getByRole('button', { name: 'Go on' }).click(); }
    await passphrase.or(day).first().waitFor();
    if (await passphrase.isVisible()) { await passphrase.fill(home.passphrase); await tab.getByRole('button', { name: 'Go on' }).click(); }
    await day.waitFor();
  }
  async whole(file: string): Promise<void> {
    // Pictures load as they come into view.
    const height = await this.tab.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) { await this.tab.evaluate((to) => { scrollTo(0, to); }, y); await this.tab.waitForTimeout(60); }
    await this.tab.evaluate(() => { scrollTo(0, 0); });
    await this.tab.waitForFunction(() => document.querySelectorAll('.tile img.arriving').length === 0);
    await this.tab.screenshot({ path: file, fullPage: true });
  }
  close(): Promise<void> { return this.#browser.close(); }
}
