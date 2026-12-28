// Everything the page works out for itself. No page, no server, no words about why a picture is missing.
import {
  addMinutes, inSpan, isHeld, messageKey, minutesBetween, pageKey, SESSION_BREAK_MINUTES, standingLabel,
  type Day, type Flag, type Hold, type Label, type LabelName, type Page, type PostedMessage, type Session, type Span, type StoredEvent,
} from '#contract';
import type { PlayClock } from './outside-contract.ts';

// ---------- Frames: one for each picture minute, and one for each gap ----------

export type Frame =
  | { kind: 'picture'; deviceId: string; minute: string; event: StoredEvent; page: Page | null }
  | { kind: 'gap'; deviceId: string; minute: string; outsideChrome: boolean };

/** The page a frame is filed under: the front window's, or the next one that could be pictured. */
export const mainPage = (event: StoredEvent): Page | null =>
  (event.windows.find((w) => w.front && w.shown) ?? event.windows.find((w) => w.shown))?.shown?.page ?? null;

export function framesOf(session: Session, day: Day): Frame[] {
  const byId = new Map(day.events.map((e) => [e.id, e]));
  return session.cells.flatMap((cell): Frame[] => {
    if (cell.kind === 'gap') return [{ kind: 'gap', deviceId: session.deviceId, minute: cell.minute, outsideChrome: cell.outsideChrome }];
    return cell.eventIds.map((id) => {
      const event = byId.get(id);
      if (!event) throw new Error('The day names a picture it does not hold: ' + id);
      return { kind: 'picture', deviceId: session.deviceId, minute: cell.minute, event, page: mainPage(event) };
    });
  });
}

// ---------- Activities ----------

export interface Activity { kind: 'activity'; span: Span; pages: Page[]; frames: Frame[] }
export interface Between { kind: 'between'; frames: Frame[] }

/**
 * Splits a session into activities. Going back and forth between a report and a facts page is ONE activity. A page counts as
 * still in use if it comes back within five minutes. Grouped by address and time only, never by how alike pictures look.
 */
export function activitiesOf(session: Session, day: Day): (Activity | Between)[] {
  const frames = framesOf(session, day);
  const runs: { from: string; last: string }[] = [];
  const open = new Map<string, { from: string; last: string }>();
  for (const frame of frames) {
    if (frame.kind !== 'picture') continue;
    const key = frame.page ? pageKey(frame.page) : '';
    const run = open.get(key);
    if (run && minutesBetween(run.last, frame.minute) <= SESSION_BREAK_MINUTES) run.last = frame.minute;
    else { const fresh = { from: frame.minute, last: frame.minute }; open.set(key, fresh); runs.push(fresh); }
  }
  const joined: { from: string; last: string }[] = [];
  for (const run of runs) {
    const before = joined.at(-1);
    if (before && run.from <= before.last) before.last = run.last > before.last ? run.last : before.last;
    else joined.push({ ...run });
  }
  const parts: (Activity | Between)[] = [];
  let at = 0;
  for (const { from, last } of joined) {
    const gap = frames.slice(at, frames.findIndex((f) => f.minute >= from));
    if (gap.length > 0) parts.push({ kind: 'between', frames: gap });
    at += gap.length;
    const mine = frames.slice(at).filter((f) => f.minute <= last);
    at += mine.length;
    parts.push({ kind: 'activity', span: { deviceId: session.deviceId, from, to: addMinutes(last, 1) }, pages: pagesByUse(mine), frames: mine });
  }
  if (at < frames.length) parts.push({ kind: 'between', frames: frames.slice(at) });
  return parts;
}

/** Most used first. */
function pagesByUse(frames: readonly Frame[]): Page[] {
  const used = new Map<string, { page: Page; count: number }>();
  for (const frame of frames) {
    if (frame.kind !== 'picture' || !frame.page) continue;
    const seen = used.get(pageKey(frame.page)) ?? { page: frame.page, count: 0 };
    used.set(pageKey(frame.page), { page: frame.page, count: seen.count + 1 });
  }
  return [...used.values()].sort((a, b) => b.count - a.count).map((u) => u.page);
}

/** An activity cut down to a stretch, such as the part the child said was for school. Null if they do not meet. */
export function clip(activity: Activity, to: Span): Activity | null {
  const frames = activity.frames.filter((f) => inSpan(to, f.deviceId, f.minute));
  const pictures = frames.filter((f) => f.kind === 'picture');
  if (pictures.length === 0) return null;
  const from = activity.span.from > to.from ? activity.span.from : to.from;
  const end = activity.span.to < to.to ? activity.span.to : to.to;
  return { kind: 'activity', span: { deviceId: activity.span.deviceId, from, to: end }, pages: pagesByUse(frames), frames };
}

// ---------- What changed from one picture to the next ----------

export interface News {
  /** Not on this page in any earlier picture today. */
  fresh: PostedMessage[];
  /** In the last readable picture of this page, and not in this one. Never call these deleted. */
  gone: PostedMessage[];
  unreadable: boolean;
  /** A different page from the picture before. */
  newPage: boolean;
}

const channels = (event: StoredEvent) => event.windows.flatMap((w) => (w.shown?.text
  ? [{ key: pageKey(w.shown.page), text: w.shown.text }] : []));

/** For every picture of the day, by event id. A shut or unreadable panel proves nothing, so it never makes a message "gone". */
export function newsOfDay(day: Day): Map<string, News> {
  const news = new Map<string, News>();
  const everSeen = new Map<string, Set<string>>();
  const lastRead = new Map<string, PostedMessage[]>();
  const events = [...day.events].sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));
  const before = new Map<string, string>();
  for (const event of events) {
    const item: News = { fresh: [], gone: [], unreadable: false, newPage: false };
    for (const { key, text } of channels(event)) {
      for (const name of ['comments', 'chat'] as const) {
        const channel = text[name];
        if (channel.state === 'unreadable') item.unreadable = true;
        if (channel.state !== 'read') continue;
        const place = event.deviceId + ' ' + key + ' ' + name;
        const seen = everSeen.get(place) ?? new Set<string>();
        const now = new Set(channel.messages.map(messageKey));
        item.fresh.push(...channel.messages.filter((m) => !seen.has(messageKey(m))));
        // A list that was cut short cannot show that a message has gone.
        if (!channel.cutShort) item.gone.push(...(lastRead.get(place) ?? []).filter((m) => !now.has(messageKey(m))));
        now.forEach((k) => seen.add(k));
        everSeen.set(place, seen);
        lastRead.set(place, channel.messages);
      }
    }
    const page = mainPage(event);
    const key = page ? pageKey(page) : '';
    item.newPage = event.pictures.length > 0 && before.get(event.deviceId) !== key;
    if (event.pictures.length > 0) before.set(event.deviceId, key);
    news.set(event.id, item);
  }
  return news;
}

// ---------- Folding a long film ----------

export type Tile = { kind: 'frame'; frame: Frame } | { kind: 'fold'; frames: Frame[] };

/** Long runs of one page fold up. Anything new, gone, unreadable, missing or covered always stays out in the open. */
export function foldFilm(frames: readonly Frame[], news: ReadonlyMap<string, News>, mustShow: ReadonlySet<string>): Tile[] {
  const tiles: Tile[] = [];
  let run: Frame[] = [];
  const flush = (): void => {
    if (run.length >= 3) tiles.push({ kind: 'fold', frames: run });
    else tiles.push(...run.map((frame): Tile => ({ kind: 'frame', frame })));
    run = [];
  };
  frames.forEach((frame, i) => {
    const item = frame.kind === 'picture' ? news.get(frame.event.id) : undefined;
    const matters = i === 0 || i === frames.length - 1 || frame.kind === 'gap' || mustShow.has(frame.event.id) || !item
      || item.newPage || item.unreadable || item.fresh.length > 0 || item.gone.length > 0 || frame.event.windows.some((w) => !w.shown);
    if (matters) { flush(); tiles.push({ kind: 'frame', frame }); } else run.push(frame);
  });
  flush();
  return tiles;
}

// ---------- Covered pictures ----------

/** Pictures joined to a child's flag start covered: the one they chose, the minute they pressed, and any showing the same words. */
export function coveredEvents(day: Day): Set<string> {
  const covered = new Set<string>();
  for (const flag of day.flags) {
    if (flag.raisedBy.who !== 'child') continue;
    const { pictureId } = flag.raisedBy;
    const chosen = day.events.find((e) => e.pictures.some((p) => p.id === pictureId));
    const words = new Set(chosen ? messagesIn(chosen) : []);
    for (const event of day.events) {
      if (event.pictures.length === 0) continue;
      const pressedHere = event.deviceId === flag.deviceId && event.minute === flag.minute;
      if (event === chosen || pressedHere || messagesIn(event).some((m) => words.has(m))) covered.add(event.id);
    }
  }
  return covered;
}
const messagesIn = (event: StoredEvent): string[] => channels(event).flatMap(({ text }) =>
  [text.comments, text.chat].flatMap((c) => (c.state === 'read' ? c.messages.map(messageKey) : [])));

// ---------- Labels and minutes ----------

export interface Answer {
  /** The label that stands for every pictured minute, "mixed" if they differ, null if nobody has said. */
  stands: Label | 'mixed' | null;
  /** This parent's own newest answer about this stretch. */
  mine: LabelName | null;
  /** The child's word for it, whatever the parents said. */
  child: Label | null;
  aParentAnswered: boolean;
}

export function answerFor(day: Day, part: Activity, me: string): Answer {
  const minutes = picturedMinutes(part);
  const standing = minutes.map((m) => standingLabel(day.labels, part.span.deviceId, m));
  const same = standing.every((l) => l?.label === standing[0]?.label && l?.setBy.who === standing[0]?.setBy.who);
  const touching = day.labels.filter((l) => minutes.some((m) => inSpan(l.span, part.span.deviceId, m)));
  const newest = (list: Label[]): Label | null => [...list].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).at(-1) ?? null;
  // Mine only if my newest answer to every minute is the same one.
  const mineAt = minutes.map((m) => newest(touching.filter((l) => l.setBy.who === 'parent' && l.setBy.name === me && inSpan(l.span, part.span.deviceId, m)))?.label ?? null);
  return {
    stands: same ? standing[0] ?? null : 'mixed',
    mine: mineAt.every((l) => l === mineAt[0]) ? mineAt[0] ?? null : null,
    child: newest(touching.filter((l) => l.setBy.who === 'child')),
    aParentAnswered: minutes.every((m) => touching.some((l) => l.setBy.who === 'parent' && inSpan(l.span, part.span.deviceId, m))),
  };
}

export const picturedMinutes = (part: { frames: readonly Frame[] }): string[] =>
  [...new Set(part.frames.filter((f) => f.kind === 'picture').map((f) => f.minute))];

/**
 * How many minutes "homework" would give back: pictured minutes that used play time and are not already inside a give-back.
 * Gap minutes are left out, because saying which gaps used play time would sort help pages from failed pictures.
 */
export function canGiveBack(day: Day, part: Activity, clock: PlayClock): number {
  const given = day.corrections.filter((c) => c.kind === 'give-back');
  return picturedMinutes(part).filter((m) => clock.counted.includes(m) && !given.some((c) => inSpan(c.span, part.span.deviceId, m))).length;
}
/** Only what lands on this day. A give-back answered after play has closed belongs to the next day's minutes. */
export const givenBack = (day: Day): number => day.corrections.filter((c) => c.appliesOn === day.localDate).reduce((sum, c) => sum + (c.kind === 'give-back' ? c.minutes : -c.minutes), 0);

// ---------- What needs a look ----------

export interface Claim { label: Label; parts: Activity[]; open: boolean }

/** Stretches the child said were for school. Open until a parent has answered every part, "not sure" included. */
export function claimsOf(day: Day, me: string): Claim[] {
  const activities = day.sessions.flatMap((s) => activitiesOf(s, day)).filter((p) => p.kind === 'activity');
  return day.labels.filter((l) => l.setBy.who === 'child' && l.label === 'homework').flatMap((label): Claim[] => {
    const parts = activities.flatMap((a) => clip(a, label.span) ?? []);
    // If the child has since changed their mind about all of it, there is no claim to answer.
    const live = parts.filter((p) => answerFor(day, p, me).child?.label === 'homework');
    return live.length === 0 ? [] : [{ label, parts: live, open: live.some((p) => !answerFor(day, p, me).aParentAnswered) }];
  });
}

/** A child's flag nobody has opened, or the other parent asking me to look. Oldest first. */
export const flagsForMe = (day: Day, me: string): Flag[] => day.flags
  .filter((f) => f.seen === null && !(f.raisedBy.who === 'parent' && f.raisedBy.name === me))
  .sort((a, b) => Number(a.raisedBy.who === 'parent') - Number(b.raisedBy.who === 'parent') || Date.parse(a.at) - Date.parse(b.at));

export const holdAt = (day: Day, frame: Frame): Hold | null =>
  (isHeld(day.holds, frame.deviceId, frame.minute) && day.holds.find((h) => h.released === null && inSpan(h.span, frame.deviceId, frame.minute))) || null;
