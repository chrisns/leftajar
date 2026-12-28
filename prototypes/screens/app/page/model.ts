// Everything the pages work out from a Day. No page code here, so it can be tested on its own.
import {
  addMinutes, inSpan, isHeld, mayHaveComments, messageKey, minuteOf, minutesBetween, pageKey, standingLabel,
  type CaptureEvent, type Channel, type Day, type Flag, type Label, type LabelName, type MessageRow, type Page, type PostedMessage, type Session, type Span, type StoredEvent,
} from '#contract';

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const timeOf = (instant: string): string => clock.format(new Date(instant));
export const dayName = (date: string, form: 'long' | 'short' = 'long'): string =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: form, day: 'numeric', month: form }).format(new Date(date + 'T12:00:00Z'));

export const siteOf = (page: Page): string => new URL(page.url).hostname.replace(/^www\./, '');
export const cleanTitle = (page: Page): string => page.title.replace(/ - (Google (Docs|Sheets|Slides)|YouTube)$/, '') || siteOf(page);
export const shownPages = (e: CaptureEvent): Page[] => e.windows.flatMap((w) => (w.shown ? [w.shown.page] : []));
export const frontPage = (e: CaptureEvent): Page | null => (e.windows.find((w) => w.front && w.shown) ?? e.windows.find((w) => w.shown))?.shown?.page ?? null;
const channels = (e: CaptureEvent): Channel[] => e.windows.flatMap((w) => (w.shown?.text ? [w.shown.text.comments, w.shown.text.chat] : []));
export const messagesOn = (e: CaptureEvent): PostedMessage[] => channels(e).flatMap((c) => (c.state === 'read' ? c.messages : []));
export const wordsUnread = (e: CaptureEvent): boolean => channels(e).some((c) => c.state === 'unreadable');

/** Pictures put under a cover for everyone until tapped: the one the child picked, and near it any that show the same message. */
export function coveredEvents(day: Day): Set<string> {
  const covered = new Set<string>();
  for (const flag of day.flags) {
    if (flag.raisedBy.who !== 'child') continue;
    const { pictureId } = flag.raisedBy;
    const picked = day.events.find((e) => (pictureId ? e.pictures.some((p) => p.id === pictureId) : e.deviceId === flag.deviceId && e.minute === flag.minute));
    if (!picked) continue;
    covered.add(picked.id);
    const said = new Set(messagesOn(picked).map(messageKey));
    for (const e of day.events) {
      const near = e.deviceId === picked.deviceId && e.minute >= addMinutes(flag.minute, -10) && e.minute <= addMinutes(flag.minute, 5);
      if (near && messagesOn(e).some((m) => said.has(messageKey(m)))) covered.add(e.id);
    }
  }
  return covered;
}

// ---------- Finding ----------

export const reasons = {
  flag: 'Flagged', messages: 'Has messages', marked: 'Marked word', new: 'New name or site', homework: 'Homework', personal: 'Personal',
  unsaid: 'Nobody has said', kept: 'Kept',
} as const;
export type Reason = keyof typeof reasons;
export type Filter = { site: string | null; reason: Reason | null; text: string; /** Events a word search found, if one was run. */ found: ReadonlySet<string> | null };
export const noFilter: Filter = { site: null, reason: null, text: '', found: null };
export const isFiltering = (f: Filter): boolean => f.site !== null || f.reason !== null || f.text.trim() !== '' || f.found !== null;

export function reasonsFor(day: Day, e: StoredEvent, covered = coveredEvents(day)): Set<Reason> {
  const out = new Set<Reason>();
  if (covered.has(e.id) || day.flags.some((f) => f.deviceId === e.deviceId && f.minute === e.minute)) out.add('flag');
  if (messagesOn(e).length > 0 || day.messages.some((m) => m.rows.some((r) => r.eventIds.includes(e.id)))) out.add('messages');
  for (const h of day.highlights) if (h.eventId === e.id) out.add(h.because.kind === 'listed-word' ? 'marked' : 'new');
  const label = standingLabel(day.labels, e.deviceId, e.minute)?.label;
  out.add(label === 'homework' || label === 'personal' ? label : 'unsaid');
  if (isHeld(day.holds, e.deviceId, e.minute)) out.add('kept');
  return out;
}

/**
 * Looks at page names, sites and the child's own words for what they were doing. Never at messages or words in pictures:
 * that is a search the parents must turn on, and the server records it.
 * There is no way to filter for gaps. A gap is never a reason to look.
 */
export function matching(day: Day, f: Filter): Set<string> {
  const text = f.text.trim().toLowerCase();
  const covered = coveredEvents(day);
  return new Set(day.events.filter((e) => {
    if (e.pictures.length === 0) return false;
    const pages = shownPages(e);
    if (f.site !== null && !pages.some((p) => siteOf(p) === f.site)) return false;
    if (f.reason !== null && !reasonsFor(day, e, covered).has(f.reason)) return false;
    if (f.found !== null) return f.found.has(e.id);
    if (text === '') return true;
    const childWords = day.labels.flatMap((l) => (l.setBy.who === 'child' && l.setBy.words && inSpan(l.span, e.deviceId, e.minute) ? [l.setBy.words] : []));
    return [...pages.flatMap((p) => [p.title, siteOf(p)]), ...childWords].some((s) => s.toLowerCase().includes(text));
  }).map((e) => e.id));
}

/** Every site pictured, most pictures first. */
export function sitesIn(days: readonly Day[]): { site: string; pictures: number }[] {
  const count = new Map<string, number>();
  for (const e of days.flatMap((d) => d.events)) for (const site of new Set(shownPages(e).map(siteOf))) count.set(site, (count.get(site) ?? 0) + 1);
  return [...count].map(([site, pictures]) => ({ site, pictures })).sort((a, b) => b.pictures - a.pictures || a.site.localeCompare(b.site));
}

// ---------- Folding a sitting into tiles ----------

export type Tile =
  | { kind: 'pictures'; events: StoredEvent[]; page: Page | null; covered: boolean }
  | { kind: 'gap'; from: string; minutes: number; outsideChrome: boolean };

/** The files themselves, by fingerprint. A blinking caret is enough to make two differ, so this never says that nothing changed. */
export const sameFiles = (a: CaptureEvent, b: CaptureEvent): boolean => JSON.stringify(a.pictures.map((p) => p.sha256)) === JSON.stringify(b.pictures.map((p) => p.sha256));

/**
 * Pictures of one page in a row become one tile. A new tile starts when the page, its name or the messages known to be on it
 * change. Folding CAN hide words nobody has read, so a document is folded only when its pictures are the same file or a
 * computer has read every picture of the day. Elsewhere the tile says that its pictures differ.
 */
export function tilesOf(day: Day, cells: Session['cells'], keep: ReadonlySet<string> | null, unfold: boolean): Tile[] {
  const byId = new Map(day.events.map((e) => [e.id, e]));
  const covered = coveredEvents(day);
  const allRead = day.reading?.turnedOn === true && day.reading.notReadYet + day.reading.couldNotRead === 0;
  const tiles: Tile[] = [];
  let before = '';
  for (const cell of cells) {
    if (cell.kind === 'gap') {
      before = '';
      if (keep) continue;
      const last = tiles.at(-1);
      if (last?.kind === 'gap' && last.outsideChrome === cell.outsideChrome) last.minutes += 1;
      else tiles.push({ kind: 'gap', from: cell.minute, minutes: 1, outsideChrome: cell.outsideChrome });
      continue;
    }
    for (const id of cell.eventIds) {
      const event = byId.get(id)!;
      if (keep && !keep.has(id)) { before = ''; continue; }
      const page = frontPage(event);
      const key = JSON.stringify([changeKey(day, event), wordsUnread(event), covered.has(id), !allRead && shownPages(event).some(mayHaveComments) ? event.pictures.map((p) => p.sha256) : null]);
      const last = tiles.at(-1);
      if (!unfold && key === before && last?.kind === 'pictures') last.events.push(event);
      else tiles.push({ kind: 'pictures', events: [event], page, covered: covered.has(id) });
      before = key;
    }
  }
  return tiles;
}

// ---------- Homework or personal ----------

export type Stretch = { span: Span; cells: Session['cells']; pictures: number };

/** Cuts a sitting where somebody's answer starts or ends, or where a parent split it. A piece with no picture joins its neighbour. */
export function stretchesOf(day: Day, session: Session, cuts: readonly string[] = []): Stretch[] {
  const edges = [...day.labels.filter((l) => l.span.deviceId === session.deviceId).flatMap((l) => [l.span.from, l.span.to]), ...cuts];
  const inside = [...new Set(edges)].filter((m) => session.from < m && m < session.to).sort();
  const out: Stretch[] = [];
  [session.from, ...inside].forEach((from, i) => {
    const to = inside[i] ?? session.to;
    const cells = session.cells.filter((c) => from <= c.minute && c.minute < to);
    const pictures = cells.reduce((n, c) => n + (c.kind === 'pictures' ? c.eventIds.length : 0), 0);
    const last = out.at(-1);
    if (last && (pictures === 0 || last.pictures === 0)) {
      out[out.length - 1] = { span: { ...last.span, to }, cells: [...last.cells, ...cells], pictures: last.pictures + pictures };
    } else out.push({ span: { deviceId: session.deviceId, from, to }, cells, pictures });
  });
  return out;
}

const setBy = (l: Label): string | null => (l.setBy.who === 'parent' ? l.setBy.name : null);
/** One person's newest answer for a minute. person is a parent's name, or null for the child. */
export function answerOf(labels: readonly Label[], person: string | null, deviceId: string, minute: string): Label | null {
  let newest: Label | null = null;
  for (const l of labels) if (setBy(l) === person && inSpan(l.span, deviceId, minute) && (!newest || Date.parse(newest.at) <= Date.parse(l.at))) newest = l;
  return newest;
}

/** Everyone's answer at the start of a stretch: child first, then parents. "Not sure" from a parent is not worth a line. */
export function answersFor(day: Day, stretch: Stretch): Label[] {
  const first = stretch.cells.find((c) => c.kind === 'pictures')?.minute ?? stretch.span.from;
  const people = [null, ...new Set(day.labels.flatMap((l) => setBy(l) ?? []))];
  return people.flatMap((p) => answerOf(day.labels, p, stretch.span.deviceId, first) ?? []).filter((l) => l.setBy.who === 'child' || l.label !== 'not-sure');
}

/**
 * Labels are never deleted, so undo gives the earlier answers again, and "not sure" where there was none. A parent's "not
 * sure" leaves the child's word standing, so the result is the same as before.
 */
export function undoAnswers(before: readonly Label[], person: string | null, span: Span): { span: Span; label: LabelName; words: string | null }[] {
  const out: { span: Span; label: LabelName; words: string | null }[] = [];
  for (let minute = span.from; minute < span.to; minute = addMinutes(minute, 1)) {
    const was = answerOf(before, person, span.deviceId, minute);
    const label = was?.label ?? 'not-sure';
    const words = was?.setBy.who === 'child' ? was.setBy.words : null;
    const last = out.at(-1);
    if (last && last.label === label && last.words === words) last.span.to = addMinutes(minute, 1);
    else out.push({ span: { deviceId: span.deviceId, from: minute, to: addMinutes(minute, 1) }, label, words });
  }
  return out;
}

/** Said to parent and child alike, because the same list of messages is made for both. */
export function howWordsWereRead(day: Day): string | null {
  const { reading } = day;
  if (!reading) return null;
  const all = day.events.reduce((n, e) => n + e.pictures.length, 0), left = reading.notReadYet + reading.couldNotRead;
  if (all === 0) return null;
  if (!reading.turnedOn) return 'No computer has read the words in these pictures.';
  return left === 0 ? null : 'The words in ' + left + ' of ' + all + ' pictures have not been read' + (reading.couldNotRead === left ? ', and could not be.' : ' yet.');
}

// ---------- Stepping ----------

/** Changes when the pages on show, their names, or the messages known to be on them, change. Pictures are not compared here. */
export function changeKey(day: Day, e: CaptureEvent): string {
  const rows = day.messages.flatMap((m) => m.rows.filter((r) => r.eventIds.includes(e.id)).map((r) => (r.from === 'page' ? messageKey(r.message) : r.line)));
  return JSON.stringify([e.windows.map((w) => (w.shown ? [pageKey(w.shown.page), w.shown.page.title] : null)), rows]);
}

// ---------- The day ruler ----------

export type Paint = 'homework' | 'personal' | 'unsaid' | 'outside';
export type Bar = { from: string; to: string; paint: Paint; dim: boolean };
/** Runs of minutes that look the same. Minutes with no picture get no bar, the same as when the laptop is shut. */
export function barsOf(day: Day, match: ReadonlySet<string> | null): Bar[] {
  const bars: Bar[] = [];
  for (const cell of day.sessions.flatMap((s) => s.cells.map((c) => ({ ...c, deviceId: s.deviceId })))) {
    if (cell.kind === 'gap' && !cell.outsideChrome) continue;
    const label = standingLabel(day.labels, cell.deviceId, cell.minute)?.label;
    const paint: Paint = cell.kind === 'gap' ? 'outside' : label === 'homework' || label === 'personal' ? label : 'unsaid';
    const dim = match !== null && !(cell.kind === 'pictures' && cell.eventIds.some((id) => match.has(id)));
    const last = bars.at(-1);
    if (last && last.to === cell.minute && last.paint === paint && last.dim === dim) last.to = addMinutes(cell.minute, 1);
    else bars.push({ from: cell.minute, to: addMinutes(cell.minute, 1), paint, dim });
  }
  return bars;
}

/** One clock for every child, so the same place across the page is the same time. */
export function rangeOf(days: readonly Day[]): { from: string; to: string } | null {
  const sessions = days.flatMap((d) => d.sessions);
  if (sessions.length === 0) return null;
  const quarter = 15 * 60_000;
  const from = Math.min(...sessions.map((s) => Date.parse(s.from)));
  const to = Math.max(...sessions.map((s) => Date.parse(s.to)));
  const iso = (ms: number): string => minuteOf(new Date(ms).toISOString());
  return { from: iso(Math.floor(from / quarter) * quarter), to: iso(Math.ceil(to / quarter) * quarter) };
}

export function nearestPicture(events: readonly StoredEvent[], minute: string, match: ReadonlySet<string> | null): StoredEvent | null {
  let best: StoredEvent | null = null;
  for (const e of events) {
    if (e.pictures.length === 0 || (match && !match.has(e.id))) continue;
    if (!best || Math.abs(minutesBetween(e.minute, minute)) < Math.abs(minutesBetween(best.minute, minute))) best = e;
  }
  return best;
}

// ---------- Messages ----------

/** The minutes on this page whose words were not all copied, for a parent to open. A line found only in the picture shows that too. */
export const unreadOn = (day: Day, page: Page): StoredEvent[] => {
  const fromPictures = new Set(day.messages.filter((m) => pageKey(m.page) === pageKey(page)).flatMap((m) => m.rows).flatMap((r) => (r.from === 'picture' ? r.eventIds : [])));
  return day.events.filter((e) => notCopied(e, page) || fromPictures.has(e.id));
};
/** Comments or chat on a page in this picture were not all copied, whatever the reason. Any page, unless one is given. */
export const notCopied = (e: CaptureEvent, page: Page | null = null): boolean => e.windows.some(({ shown }) => shown !== null && (page === null || pageKey(shown.page) === pageKey(page))
  && (shown.text ? [shown.text.comments, shown.text.chat].some((c) => c.state === 'unreadable' || (c.state === 'read' && c.cutShort)) : mayHaveComments(shown.page)));

export type SeenRow = { row: MessageRow; eventIds: string[]; from: string; gone: boolean };
/** The messages first seen in one stretch, by page, in order. A message that stays on the page is listed once, not in every stretch. */
export function messagesIn(day: Day, eventIds: ReadonlySet<string>, match: ReadonlySet<string> | null = null): { page: Page; rows: SeenRow[] }[] {
  const byId = new Map(day.events.map((e) => [e.id, e]));
  return day.messages.map(({ page, rows }) => ({
    page,
    rows: rows.flatMap((row) => {
      const here = row.eventIds.filter((id) => !match || match.has(id));
      return here.length === 0 || !eventIds.has(here[0]!) ? [] : [{ row, eventIds: here, from: byId.get(here[0]!)!.minute, gone: row.from === 'page' && row.noLongerOnPage }];
    }).sort((a, b) => a.from.localeCompare(b.from)),
  })).filter((p) => p.rows.length > 0);
}

/** Splits text so listed words can be marked without ever building HTML from a message. */
export function markWords(text: string, words: readonly string[]): { text: string; marked: boolean }[] {
  const wanted = words.filter((w) => w !== '').map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (wanted.length === 0) return [{ text, marked: false }];
  return text.split(new RegExp('(' + wanted.join('|') + ')', 'gi')).map((part, i) => ({ text: part, marked: i % 2 === 1 })).filter((p) => p.text !== '');
}

export const childFlagWords: Record<Extract<Flag['raisedBy'], { who: 'child' }>['what'], string> = {
  'someone-was-horrible': 'Someone was horrible to me',
  'saw-something-upsetting': 'I saw something that upset me',
  'asked-for-photo-or-secret': 'Someone asked for a photo, or a secret',
  'did-something-i-regret': 'I did something I feel bad about',
  'something-else': 'Something else',
};

/** The sitting a minute belongs to. A minute in no sitting gives null. */
export const sessionAt = (day: Day, deviceId: string, minute: string): Session | null =>
  day.sessions.find((s) => s.deviceId === deviceId && s.from <= minute && minute < s.to) ?? null;
