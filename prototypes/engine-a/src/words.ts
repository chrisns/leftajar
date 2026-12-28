import { planFor, type EngineInput, type Verdict } from '@prototype/contract';
import { parseInstant, wallAt } from './clock.ts';
import type { Change } from './decide.ts';

const dayNames = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

export function duration(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const count = (n: number, unit: string): string => `${n} ${unit}${n === 1 ? '' : 's'}`;
  if (hours === 0) return count(minutes, 'minute');
  return count(hours, 'hour') + (minutes % 60 === 0 ? '' : ' and ' + count(minutes % 60, 'minute'));
}

/** "16:00", "16:00 tomorrow" or "16:00 on Friday". */
export function clockTime(instant: string, now: string, timeZone: string): string {
  const then = wallAt(parseInstant(instant), timeZone);
  const today = wallAt(parseInstant(now), timeZone);
  const days = Math.round((Date.parse(then.date) - Date.parse(today.date)) / 86_400_000);
  if (days === 0) return then.time;
  if (days === 1) return then.time + ' tomorrow';
  return `${then.time} on ${days >= 7 ? 'the next ' : ''}${dayNames[then.weekday]}`;
}

/** One or two plain sentences for the child. Says why, and what happens next. */
export function explain(input: EngineInput, verdict: Verdict, change: Change | null): string {
  const { policy, now, lock } = input;
  const when = change && clockTime(change.at, now, policy.timeZone);
  const wall = wallAt(parseInstant(now), policy.timeZone);
  const plan = planFor(policy, { localDate: wall.date, weekday: wall.weekday });
  const homeworkOpen = plan.homeworkWindows.some((w) => w.from <= wall.time && wall.time < w.to);
  const homeworkHint = homeworkOpen ? ' Homework sites are still open.' : '';
  const closes = when ? ` Open until ${when}.` : '';

  switch (verdict.reason) {
    case 'locked':
      return `A parent has paused this laptop${lock?.until ? ' until ' + clockTime(lock.until, now, policy.timeZone) : ''}. Help sites still work.`;
    case 'blocked': return 'This site is not allowed. You can still ask a parent about it.';
    case 'ask': return 'A parent needs to say yes to this site first. You can ask now.';
    case 'outside-hours':
      return verdict.category === 'homework'
        ? `Homework sites are closed now.${when ? ` They open at ${when}.` : ''}`
        : `Leisure sites are closed now.${when ? ` They open at ${when}.` : ''}${homeworkHint}`;
    case 'no-time-left':
      return `Your leisure time for today is used up.${when ? ` There is more at ${when}.` : ''}${homeworkHint}`;
    case null: break;
  }
  switch (verdict.category) {
    case 'system': return 'This is part of the laptop. It is not counted.';
    case 'confidential': return 'This is a help site. Visits are never recorded, and it is never blocked.';
    case 'homework': return 'This is homework. It never uses your leisure time.' + closes;
    case 'always': return 'This site is always allowed. It does not use your leisure time.';
    case 'leisure': {
      const left = `You have ${duration(verdict.leisureSecondsLeft)} of leisure time left today.`;
      return change && change.verdict.reason !== 'no-time-left' ? `${left} This site closes at ${when}.` : left;
    }
    default: throw new Error('Allowed a page that should have been stopped: ' + verdict.category);
  }
}
