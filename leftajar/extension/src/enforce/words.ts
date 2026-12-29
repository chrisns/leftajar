import { clockAt, localDate, type Ask, type Order } from '@leftajar/contract';
import type { WarnedOf } from '@leftajar/rules';

/** With cover-words.ts, every word the child reads from here. A person is named when a person decided. */
export const minutes = (seconds: number): string => {
  const all = Math.ceil(seconds / 60);
  const [h, m] = [Math.floor(all / 60), all % 60];
  return [h > 0 ? h + ' hr' : '', m > 0 || h === 0 ? m + ' min' : ''].filter(Boolean).join(' ');
};
/** opened: homework only because a parent opened it for a while. */
export function warning(secondsLeft: number, why: WarnedOf, opened = false): string {
  const left = 'About ' + minutes(secondsLeft);
  if (opened && why !== 'laptop-closed') return left + ' until this page stops being open as homework. Finish what you are doing.';
  switch (why) {
    case 'no-time-left': return left + ' of fun left today.';
    case 'trust-ends': return left + ' of free time left. After that this page uses fun time.';
    case 'laptop-closed': return left + ' until the laptop closes. Finish what you are writing.';
    case 'fun-closed': case 'stopped': return left + ' until fun closes.';
    case 'ask': case 'closed': return left + ' until this site closes.';
  }
}
/** "16:00", "16:00 tomorrow", "09:00 on Saturday". The time at home, not the laptop's. */
export function whenAt(instant: string, now: string, timeZone: string): string {
  const [then, today] = [localDate(instant, timeZone), localDate(now, timeZone)];
  const days = Math.round((Date.parse(then) - Date.parse(today)) / 86_400_000);
  const clock = clockAt(instant, timeZone);
  return days === 0 ? clock : days === 1 ? clock + ' tomorrow' : clock + ' on ' + new Date(then).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
}
/** A parent's order, told to the child. */
export function news({ by, what }: Order, now: string, timeZone: string): string {
  const until = (to: string): string => whenAt(to, now, timeZone);
  switch (what.kind) {
    case 'give': return `${by} gave you ${what.minutes} more minutes of fun.`;
    case 'stop-fun': return Date.parse(what.from) - Date.parse(now) > 30_000 ? `${by} will stop fun at ${until(what.from)}.` : `${by} has stopped fun until ${until(what.to)}.`;
    case 'fun-until': return `${by} says fun can stay open until ${until(what.to)}. That adds no minutes.`;
    case 'open-site': return `${by} opened ${what.site.domain}${what.site.path ?? ''} until ${until(what.to)}.`;
    case 'correct': return what.minutes > 0 ? `${by} gave you back ${what.minutes} minutes.` : `${by} moved ${-what.minutes} minutes. Not right? Go and say so.`;
  }
}
export const asked = (ask: Ask): string => (ask.kind === 'time' ? `${ask.minutes} more minutes` : new URL(ask.url).hostname.replace(/^www\./, ''));
/** Silence is never a no, and an ask that never left this laptop was not ignored. Follows "15 more minutes: ". */
export const lapsedWords = (sent: boolean): string => (sent ? 'nobody answered, and nobody said no.' : 'it did not reach your grown-ups in time.') + ' You can ask again, or go and find them.';
