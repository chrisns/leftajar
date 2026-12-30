import type { Caller, DayNotes, DayView, FindInput, Found, Minute, Page, PageWords } from '@leftajar/contract';
import { answersBetween, correctionsBetween } from './answers.ts';
import { claimsBetween } from './claims.ts';
import { countedBetween } from './counted.ts';
import { familyWords, flagsBetween, pageWordsBetween } from './flags.ts';
import { openedBetween } from './opened.ts';
import { rulesOn } from './rules.ts';
import { searchesBetween } from './search.ts';
import { type ControlCore } from './shared.ts';
import { aboutMinute } from '../minutes.ts';
import { all } from '../db.ts';
import { dayBounds } from '../days.ts';
import { dayView } from '../day-view.ts';
import { keptSince, messagesOn, readingOn, record } from '../core.ts';

/** One day of pictures, midnight to midnight like 0.1's. The parent and the child both get exactly this. Written down before it is handed over. */
export function dayNotes(core: ControlCore, caller: Caller, childId: string, wanted: string | null): DayNotes {
  const day = dayView(core, childId, wanted);
  const { from, to } = dayBounds(day.localDate, core.household.timeZone);
  const between = [core, childId, from, to] as const;
  const said = { claims: claimsBetween(...between), answers: answersBetween(...between), flags: flagsBetween(...between), words: familyWords(core) };
  const pages = pageWordsBetween(...between);
  const on = messagesOn(core, childId);
  const reading = core.readPictures !== null && readingOn(core, childId);
  const pictures = (reading && core.readPictures?.(shown(day).map((s) => s.pictureId))) || new Map();
  const rules = rulesOn(core, childId, day.localDate);
  const found = core.findInDay?.({
    ...said, day, pages, pictures, reading, messagesOff: !on, rules, before: seenBefore(core, childId, from),
  }) ?? notLookedAt(day);
  const notes: DayNotes = { localDate: day.localDate, ...said, corrections: correctionsBetween(...between), counted: countedBetween(...between), ...found, searches: searchesBetween(...between), opened: openedBetween(...between), lookedBy: lookedBy(core, childId, day.localDate), ...(rules?.unlistedAfter && { unlistedAfter: rules.unlistedAfter }), ...(on ? {} : { messagesOff: true }) };
  record(core, { kind: caller.kind, name: caller.kind === 'parent' ? caller.name : caller.deviceId }, 'opened-notes', childId, day.localDate);
  return notes;
}

const shown = (day: Pick<DayView, 'laptops'>): { page: Page; pictureId: string }[] =>
  day.laptops.flatMap((l) => l.minutes).flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [{ page: w.page, pictureId: w.picture.id }] : []));

/** Names only. Having the day open on a phone is a look. */
const lookedBy = (core: ControlCore, childId: string, localDate: string): string[] => all<{ who: string }>(core.db,
  "SELECT DISTINCT who FROM record WHERE who_kind = 'parent' AND did = 'opened-day' AND child_id = ? AND detail = ? ORDER BY who", childId, localDate).map((r) => r.who);

/** With nothing to look for messages. It says that nobody has looked, never that there was nothing. */
export function notLookedAt(day: Pick<DayView, 'laptops'>): Found {
  const pages = new Map<string, DayNotes['messages'][number]>();
  for (const { page } of shown(day)) {
    const known = pages.get(page.url) ?? { page, messages: [], notRead: 0 };
    pages.set(page.url, { ...known, notRead: known.notRead + 1 });
  }
  return {
    messages: [...pages.values()], marks: [], suggestions: [], toLookAt: [],
    notShown: pages.size > 0 ? [{ kind: 'the-rest', rows: pages.size }] : [],
    reading: { on: false, notReadYet: shown(day).length, couldNotRead: 0 },
  };
}

/** Names and sites from the days still held. null if either cannot be known, as everything would then look new. With messages off no name is ever shown, so only the sites matter. A site is its host, without www. */
function seenBefore(core: ControlCore, childId: string, before: number): FindInput['before'] {
  const words: PageWords[] = pageWordsBetween(core, childId, 0, before);
  const rows = all<{ laptop_id: string; id: string; sealed: Uint8Array }>(core.db,
    'SELECT laptop_id, id, sealed FROM minutes WHERE child_id = ? AND at < ? AND at > ?', childId, before, keptSince(core));
  if (rows.length === 0 || (words.length === 0 && messagesOn(core, childId))) return null;
  const minutes = rows.map((r) => JSON.parse(core.seal.open(r.sealed, aboutMinute(r.laptop_id, r.id)).toString()) as Omit<Minute, 'id'>);
  const names = words.flatMap((w) => [w.comments, w.chat]).flatMap((p) => (p.state === 'read' ? p.messages : [])).flatMap((m) => (m.author === null ? [] : [m.author]));
  const sites = minutes.flatMap((m) => m.windows).flatMap((w) => (w.pictured ? [new URL(w.page.url).hostname.replace(/^www\./, '')] : []));
  return { names: new Set(names), sites: new Set(sites) };
}
