// Every sentence that needs care, and how times and names are written.
import { addMinutes, minutesBetween, type Flag, type Page, type Span } from '#contract';

const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' });
const longDay = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
const shortDay = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
export const time = (instant: string): string => clock.format(new Date(instant));
export const dayName = (date: string): string => longDay.format(new Date(date + 'T00:00:00Z'));
export const dayShort = (date: string): string => shortDay.format(new Date(date + 'T00:00:00Z'));
export const addDays = (date: string, n: number): string => new Date(Date.parse(date + 'T00:00:00Z') + n * 86_400_000).toISOString().slice(0, 10);
/** A stretch excludes its last minute, but people read "16:09 to 16:15" as including both. */
export const stretch = (span: Pick<Span, 'from' | 'to'>): string => {
  const last = addMinutes(span.to, -1);
  return last === span.from ? time(span.from) : `${time(span.from)} to ${time(last)}`;
};
export const length = (span: Pick<Span, 'from' | 'to'>): string => mins(minutesBetween(span.from, span.to));
export const mins = (n: number): string => `${n} min`;
export const count = (n: number, one: string, more = one + 's'): string => `${n} ${n === 1 ? one : more}`;

/** "Rivers project - Google Docs" is too long for a phone. */
export const title = (page: Page | null): string => page ? page.title.replace(/ - (Google (Docs|Sheets|Slides)|YouTube)$/, '') || site(page) : 'Whole screen';
export const site = (page: Page): string => new URL(page.url).hostname.replace(/^www\./, '');
export const titles = (pages: readonly Page[]): string => {
  const [first, ...rest] = pages;
  if (!first) return 'Whole screen';
  if (rest.length === 0) return title(first);
  return rest.length === 1 ? `${title(first)}, with ${title(rest[0]!)}` : `${title(first)}, with ${count(rest.length, 'other page')}`;
};

export const childSaid: Record<Extract<Flag['raisedBy'], { who: 'child' }>['what'], string> = {
  'someone-was-horrible': 'Someone was horrible to me', 'saw-something-upsetting': 'I saw something that upset me',
  'asked-for-photo-or-secret': 'Someone asked for a photo, or a secret', 'did-something-i-regret': 'I did something I feel bad about',
  'something-else': 'Something else is wrong',
};
export const firstWords = (flag: Flag): string => flag.raisedBy.who !== 'child' ? ''
  : flag.raisedBy.what === 'asked-for-photo-or-secret' ? 'Do not question closely, reply or delete anything.'
  : flag.raisedBy.what === 'did-something-i-regret' ? 'Telling you took courage. Meet it calmly.' : 'Start with “I am glad you told me.” Then listen.';

export const LISTEN = 'Go in person. The laptop stays.';
export const ONE_MOMENT = 'It is one moment. Step back to see what came before.';
export const NAKED = 'If a picture shows anyone under 18 naked or sexual, do not keep it or show anybody. Close this and use Lock this away.';
export const AT_HOME = 'If the worry is about somebody at home, do not write here: everyone in the family can see it. NSPCC, for adults: 0808 800 5000.';
export const SAMPLE = 'One picture a minute. A message that came and went in between is not here.';
