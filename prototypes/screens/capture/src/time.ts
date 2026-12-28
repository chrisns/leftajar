import { minuteOf } from '#contract';

/** One household, one place. The laptop's own zone may be wrong or on holiday. */
const home = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' });
export const localDateOf = (ms: number): string => home.format(ms);
export const instantOf = (ms: number): string => new Date(ms).toISOString();
export const minuteAt = (ms: number): string => minuteOf(instantOf(ms));

export const wait = (ms: number): Promise<void> => new Promise((done) => { setTimeout(done, ms); });

/** The answer, or null if it fails or takes too long. A late answer is ignored. */
export function soon<T>(work: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((done) => {
    const timer = setTimeout(() => { done(null); }, ms);
    work.then((value) => { done(value); }, () => { done(null); }).finally(() => { clearTimeout(timer); });
  });
}

/** Near the middle of the minute, so a small delay cannot leave a minute without a picture. */
const earliest = 15, latest = 45;
export const nextAt = (now: number, second: number): number => Math.floor((now - second * 1000) / 60_000 + 1) * 60_000 + second * 1000;

export const alarmName = 'picture';
/**
 * Called at every start and every tick. An alarm can vanish on restart, and after sleep Chrome restarts its minute from the
 * moment of waking, which could drift onto the edge of the clock minute.
 * Still one a minute on a plain timer. Which second is drawn by lot, and again each hour: at half past every time, a child
 * could learn to look away for two seconds and never be pictured.
 */
export async function keepTimer(newHour = false): Promise<void> {
  const alarm = await chrome.alarms.get(alarmName);
  const now = Date.now();
  const soonEnough = alarm && alarm.periodInMinutes === 1 && alarm.scheduledTime - now <= 61_000;
  const second = alarm ? (alarm.scheduledTime % 60_000) / 1000 : -1;
  if (soonEnough && !newHour && second >= earliest - 1 && second <= latest + 1) return;
  // On the hour, from the next minute on: this one has had its turn.
  const from = soonEnough && newHour ? Math.floor(now / 60_000 + 1) * 60_000 : now + 1_000;
  await chrome.alarms.create(alarmName, { when: nextAt(from, earliest + Math.floor(Math.random() * (latest - earliest + 1))), periodInMinutes: 1 });
}
