import { localNow, type EngineInput, type Verdict } from '@prototype/contract';
import type { NextChange } from './outlook.ts';
import { dayAfter } from './time.ts';

const dayNames = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };

/** Why, in words a child can read. Never names the site, so it is safe to show or log for any page. */
export function reasonText(input: EngineInput, verdict: Verdict, next: NextChange | null): string {
  const when = (instant: string): string => clockTime(instant, input);
  const opens = next ? `Opens ${when(next.at)}.` : 'It does not open today or tomorrow.';
  const kind = verdict.category === 'homework' ? 'homework' : 'leisure';

  switch (verdict.reason) {
    case 'locked': {
      const until = input.lock?.until;
      return `A parent has paused this laptop. ${until ? `The pause ends ${when(until)}.` : 'It stays paused until a parent ends it.'} Help sites still work.`;
    }
    case 'blocked': return 'A parent has blocked this site. You can still ask about it.';
    case 'ask': return 'A parent has not said yes to this site yet. You can ask.';
    case 'outside-hours': return `It is outside ${kind} hours. ${opens}`;
    case 'no-time-left': return `There is no leisure time left today. ${opens}`;
    case null: break;
  }

  switch (verdict.category) {
    case 'system': return 'This page is part of the laptop. It has no limits.';
    case 'confidential': return 'This is a help site. It is always open and your visit is not recorded.';
    case 'leisure': return `You have ${duration(verdict.leisureSecondsLeft)} of leisure time left today.${ending(next, when)}`;
    case 'homework': return `This is homework, so it does not use leisure time.${ending(next, when)}`;
    default: return `This site is always allowed and does not use leisure time.${ending(next, when)}`;
  }
}

/** Only worth saying when something other than the minutes will stop the page. */
function ending(next: NextChange | null, when: (instant: string) => string): string {
  if (!next || next.reason === 'no-time-left') return '';
  return next.reason === 'outside-hours' ? ` Hours end ${when(next.at)}.` : ` Permission for this site ends ${when(next.at)}.`;
}

function clockTime(instant: string, { now, policy }: EngineInput): string {
  const today = localNow(now, policy.timeZone).localDate;
  const then = localNow(instant, policy.timeZone);
  if (then.localDate === today) return 'at ' + then.time;
  return (then.localDate === dayAfter(today) ? 'tomorrow' : 'on ' + dayNames[then.weekday]) + ' at ' + then.time;
}

export function duration(seconds: number): string {
  if (seconds < 60) return 'less than a minute';
  const count = (n: number, unit: string): string => (n === 0 ? '' : `${n} ${unit}${n === 1 ? '' : 's'}`);
  const minutes = Math.floor(seconds / 60);
  return [count(Math.floor(minutes / 60), 'hour'), count(minutes % 60, 'minute')].filter(Boolean).join(' ');
}
