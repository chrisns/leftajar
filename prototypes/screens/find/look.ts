import {
  groupIntoSessions, inSpan, standingLabel, addMinutes,
  type Flag, type Highlight, type Label, type PageMessages, type Span, type StoredEvent,
} from '#contract';
import { textFailed } from './messages.ts';
import { count, joinWords, quoted, shortTitle, type WordsByPicture } from './text.ts';
import type { Suggested } from './suggest.ts';

/**
 * One row of "what to look at". The order is by kind, then by time, and the kinds are always in this order. A marked word
 * does not move a row up: if it did, parents would soon read only marked rows, and most unkindness uses ordinary words.
 */
export const lookOrder = ['flag', 'messages', 'said-homework', 'nobody-said', 'new', 'at-random', 'the-rest'] as const;
export type LookKind = (typeof lookOrder)[number];
export type LookItem = { kind: LookKind; why: string; span: Span; eventIds: string[] };
/** notShown must be put on the page: "3 more, not shown here". */
export type LookList = { items: LookItem[]; notShown: { kind: LookKind; rows: number }[] };
const most: Partial<Record<LookKind, number>> = { 'said-homework': 5, 'nobody-said': 5, new: 5 };

const flagWords: Record<Extract<Flag['raisedBy'], { who: 'child' }>['what'], string> = {
  'someone-was-horrible': 'someone was horrible', 'saw-something-upsetting': 'they saw something upsetting',
  'asked-for-photo-or-secret': 'someone asked for a photo or a secret', 'did-something-i-regret': 'they did something they regret', 'something-else': 'they want to talk about something',
};

export function toLookAt(day: {
  childName: string; localDate: string; events: readonly StoredEvent[]; flags: readonly Flag[]; messages: readonly PageMessages[];
  highlights: readonly Highlight[]; labels: readonly Label[]; suggested: readonly Suggested[]; words: WordsByPicture;
}): LookList {
  const byId = new Map(day.events.map((e) => [e.id, e]));
  const around = (eventIds: readonly string[]): Span => {
    const seen = eventIds.map((id) => byId.get(id)!);
    const minutes = seen.map((e) => e.minute).sort();
    return { deviceId: seen[0]!.deviceId, from: minutes[0]!, to: addMinutes(minutes.at(-1)!, 1) };
  };
  const items: LookItem[] = [];
  const add = (kind: LookKind, why: string, eventIds: string[], span = around(eventIds)): void => { items.push({ kind, why, span, eventIds }); };

  for (const flag of day.flags) {
    const near = day.events.filter((e) => e.deviceId === flag.deviceId && Math.abs(Date.parse(e.minute) - Date.parse(flag.minute)) <= 5 * 60_000).map((e) => e.id);
    const said = flag.raisedBy.who === 'child' ? day.childName + ' told you: ' + flagWords[flag.raisedBy.what] : flag.raisedBy.name + ' flagged this: ' + flag.raisedBy.reason;
    add('flag', said + (flag.seen ? '. Opened by ' + flag.seen.by : '. Nobody has opened it yet'), near, { deviceId: flag.deviceId, from: flag.minute, to: addMinutes(flag.minute, 1) });
  }

  for (const { page, rows, unreadableMinutes } of day.messages) {
    const failed = day.events.filter((e) => textFailed(e, page, day.words, day.childName)).map((e) => e.id);
    add('messages', aboutMessages(page.title, rows, unreadableMinutes, day.highlights), [...new Set([...rows.flatMap((r) => r.eventIds), ...failed])]);
  }

  for (const { suggestion, childSaid, onlySchoolPages } of day.suggested) {
    const inside = day.events.filter((e) => inSpan(suggestion.span, e.deviceId, e.minute));
    const parentSaid = inside.some((e) => standingLabel(day.labels, e.deviceId, e.minute)?.setBy.who === 'parent');
    if (parentSaid || onlySchoolPages) continue;
    const words = { homework: 'It may be school work', personal: 'It may be their own interest', 'changed-part-way': 'It seems to change part way', 'cannot-tell': 'Leftajar can\'t tell' }[suggestion.says];
    const facts = suggestion.reasons.length > 0 ? ': ' + suggestion.reasons.map((r) => r.text).join('; ') : '';
    const own = childSaid?.setBy.who === 'child' && childSaid.setBy.words ? ': ' + quoted(childSaid.setBy.words) : '';
    const who = childSaid?.label === 'homework' ? day.childName + ' said homework' + own : childSaid ? day.childName + ' said ' + (childSaid.label === 'personal' ? 'own interest' : 'not sure') + own : 'Nobody has said what this was for';
    add(childSaid?.label === 'homework' ? 'said-homework' : 'nobody-said', who + '. ' + words + facts, inside.map((e) => e.id), suggestion.span);
  }

  for (const { eventId, because } of day.highlights) {
    if (because.kind === 'new-name') add('new', 'A name not seen on earlier days: ' + quoted(because.name), [eventId]);
    if (because.kind === 'new-site') add('new', 'A site not seen on earlier days: ' + because.site, [eventId]);
  }

  const listed = new Set(items.flatMap((i) => i.eventIds));
  const chosen = day.events.filter((e) => e.pictures.length > 0 && !listed.has(e.id))
    .sort((a, b) => shuffle(day.localDate + a.id) - shuffle(day.localDate + b.id) || a.id.localeCompare(b.id)).slice(0, 3);
  for (const event of chosen) add('at-random', 'Picked by chance, so you see ordinary minutes too', [event.id]);

  for (const session of groupIntoSessions(day.events)) for (const strip of session.strips) {
    if (strip.eventIds.every((id) => listed.has(id))) continue;
    add('the-rest', quoted(shortTitle(strip.page.title)) + ', ' + count(strip.eventIds.length, 'picture'), strip.eventIds);
  }

  const ranked = lookOrder.flatMap((kind) => items.filter((i) => i.kind === kind).sort((a, b) => Date.parse(a.span.from) - Date.parse(b.span.from)));
  const shown = ranked.filter((item) => ranked.filter((i) => i.kind === item.kind).indexOf(item) < (most[item.kind] ?? Infinity));
  const notShown = lookOrder.map((kind) => ({ kind, rows: ranked.filter((i) => i.kind === kind).length - shown.filter((i) => i.kind === kind).length })).filter((n) => n.rows > 0);
  return { items: shown, notShown };
}

function aboutMessages(title: string, rows: PageMessages['rows'], unreadableMinutes: number, highlights: readonly Highlight[]): string {
  const copied = rows.filter((r) => r.from === 'page');
  const lines = rows.length - copied.length;
  const names = [...new Set(copied.map((r) => r.message.author ?? 'someone with no name shown'))];
  const words = [...new Set(highlights.flatMap(({ eventId, because }) => (because.kind === 'listed-word' &&
    copied.some((r) => r.eventIds.includes(eventId) && r.message === because.message) ? [because.word] : [])))];
  const gone = copied.filter((r) => r.noLongerOnPage).length;
  return [
    copied.length > 0 ? count(copied.length, 'message') + ' on ' + quoted(shortTitle(title)) + '. Names shown: ' + joinWords(names) : 'Messages on ' + quoted(shortTitle(title)) + ' could not be copied',
    words.length > 0 ? 'Words on your list, somewhere in these messages: ' + joinWords(words.map(quoted)) : '',
    gone > 0 ? count(gone, 'message') + ' no longer on the page' : '',
    lines > 0 ? count(lines, 'line') + ' read from a picture, so with no name' : '',
    unreadableMinutes > 0 ? 'Text could not be read in ' + count(unreadableMinutes, 'minute') + ', so look at the pictures' : '',
  ].filter(Boolean).join('. ');
}

/** The same three for both parents and the child, and not chosen by what is in them. */
function shuffle(text: string): number {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619);
  return hash >>> 0;
}
