import { localNow, planFor, type EngineInput, type Verdict } from '@prototype/contract';
import type { NextChange } from './outlook.ts';

const count = (n: number, thing: string): string => `${n} ${thing}${n === 1 ? '' : 's'}`;

/** Rounds up, so a child is never told "0 minutes" while a page still works. */
export function duration(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  return [h > 0 ? count(h, 'hour') : '', m > 0 || h === 0 ? count(m, 'minute') : ''].filter(Boolean).join(' ');
}

/** "at 16:00", "at 16:00 tomorrow" or "at 09:00 on Saturday 2 January". */
export function clockTime(instant: string, now: string, timeZone: string): string {
  const then = localNow(instant, timeZone);
  const daysAhead = Math.round((Date.parse(then.localDate) - Date.parse(localNow(now, timeZone).localDate)) / 86_400_000);
  if (daysAhead === 0) return 'at ' + then.time;
  if (daysAhead === 1) return `at ${then.time} tomorrow`;
  const date = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(Date.parse(instant));
  return `at ${then.time} on ${date.replace(',', '')}`;
}

/** One or two plain sentences for the child, true for this page now. Never names the site, so it is safe to show or log. */
export function reasonText(input: EngineInput, verdict: Verdict, next: NextChange | null): string {
  const { policy, now, lock, leisureUsed } = input;
  const when = (instant: string): string => clockTime(instant, now, policy.timeZone);
  const today = localNow(now, policy.timeZone);
  const homeworkOpen = planFor(policy, today).homeworkWindows.some((w) => w.from <= today.time && today.time < w.to);

  const opens = next ? ` This site opens ${when(next.at)}.` : '';
  const homework = homeworkOpen ? ' Homework sites are still open.' : '';
  switch (verdict.reason) {
    case 'locked': return `A parent has paused this laptop${lock?.until ? ' until ' + when(lock.until).slice(3) : ''}. Help sites still work.`;
    case 'blocked': return 'This site is blocked. You can still ask a parent about it.' + opens;
    case 'ask': return 'This site needs a yes from a parent. You can ask for it.' + opens;
    case 'outside-hours':
      return verdict.category === 'homework' ? 'Homework sites are closed now.' + opens : 'Free time is closed now.' + opens + homework;
    case 'no-time-left': {
      const usedSome = leisureUsed.localDate === today.localDate && leisureUsed.seconds > 0;
      return (usedSome ? 'You have used all your free time for today.' : 'There is no free time today.') + opens + homework;
    }
    case null: break;
  }

  const ends = next ? ` This site closes ${when(next.at)}.` : '';
  switch (verdict.category) {
    case 'system': return 'This is a browser page or a file. It does not use free time.';
    case 'confidential': return 'This is a private help site. It is never recorded, blocked or counted.';
    case 'homework': return 'This is a homework site. It does not use free time.' + ends;
    case 'always': return 'This site is always open. It does not use free time.' + ends;
    case 'leisure': {
      const closes = next?.reason === 'no-time-left' ? ''
        : next?.reason === 'outside-hours' && next.category === 'leisure' ? ` Free time closes ${when(next.at)}.` : ends;
      return `This site uses free time. You have ${duration(verdict.leisureSecondsLeft)} left today.` + closes;
    }
    case 'ask': case 'blocked': throw new Error('An open page cannot be ' + verdict.category);
  }
}
