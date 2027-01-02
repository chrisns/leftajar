import { localDate } from '@leftajar/contract';

const day = 86_400_000;
const formatters = new Map<string, Intl.DateTimeFormat>();
/** "16:02", on the household's clock. */
export function clock(instant: string, timeZone: string): string {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    formatters.set(timeZone, formatter);
  }
  return formatter.format(new Date(instant));
}

const noon = (date: string): number => Date.parse(date + 'T12:00:00Z');
const dayBefore = (date: string): string => new Date(noon(date) - day).toISOString().slice(0, 10);
export const longDate = (date: string): string =>
  new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(noon(date)).replace(',', '');
/** "Today", "Yesterday" or "Saturday 19 December". */
export const sayDay = (date: string, today: string): string =>
  date === today ? 'Today' : date === dayBefore(today) ? 'Yesterday' : longDate(date);

export function duration(ms: number): string {
  const total = Math.max(1, Math.round(ms / 60_000));
  const [hours, minutes] = [Math.floor(total / 60), total % 60];
  return [hours ? hours + ' h' : '', minutes ? minutes + ' min' : ''].filter(Boolean).join(' ');
}

/**
 * "just now", "12 min ago", "at 14:05" or "yesterday at 14:05": it follows other words. now is the server's: a phone's clock may be wrong.
 * mayBeJustNow is false when home has not just answered: "just now" would then be a guess.
 */
export function sayWhen(instant: string, now: number, timeZone: string, mayBeJustNow = true): string {
  const age = now - Date.parse(instant);
  if (age < 150_000 && mayBeJustNow) return 'just now';
  if (age >= 150_000 && age < 3_600_000) return Math.floor(age / 60_000) + ' min ago';
  const [then, today] = [localDate(instant, timeZone), localDate(new Date(now).toISOString(), timeZone)];
  return (then === today ? '' : sayDay(then, today).replace('Yesterday', 'yesterday') + ' ') + 'at ' + clock(instant, timeZone);
}
