import { localNow, type EngineInput } from '@prototype/contract';
import type { LocalDay } from './calendar.ts';
import type { Piece } from './timeline.ts';

const count = (n: number, thing: string): string => `${n} ${thing}${n === 1 ? '' : 's'}`;

/** Rounds up, so a child is never told "0 minutes" while a page still works. */
export function duration(seconds: number): string {
  const minutes = Math.ceil(seconds / 60);
  const [h, m] = [Math.floor(minutes / 60), minutes % 60];
  return [h > 0 ? count(h, 'hour') : '', m > 0 || h === 0 ? count(m, 'minute') : ''].filter(Boolean).join(' ');
}

/** "at 16:00", "at 16:00 tomorrow" or "at 09:00 on Saturday 2 January". */
export function clockTime(at: number, now: string, timeZone: string): string {
  const then = localNow(new Date(at).toISOString(), timeZone);
  const today = localNow(now, timeZone).localDate;
  const daysAhead = Math.round((Date.parse(then.localDate) - Date.parse(today)) / 86_400_000);
  if (daysAhead === 0) return 'at ' + then.time;
  if (daysAhead === 1) return `at ${then.time} tomorrow`;
  const date = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(at);
  return `at ${then.time} on ${date.replace(',', '')}`;
}

export type Situation = {
  input: EngineInput; today: LocalDay; here: Piece;
  /** The first later stretch that stops an open page, or opens a stopped one. */
  turn: Piece | null;
  leftSeconds: number; usedSeconds: number; homeworkOpen: boolean;
};

/** One or two plain sentences for the child. They must be true, so they say only what the engine knows. */
export function explain(s: Situation): string {
  const when = (at: number): string => clockTime(at, s.input.now, s.input.policy.timeZone);
  const opens = s.turn ? ` This site opens ${when(s.turn.from)}.` : '';
  const homework = s.homeworkOpen ? ' Homework sites are still open.' : '';
  switch (s.here.reason) {
    case 'locked': {
      const until = s.input.lock?.until;
      return `A parent has paused this laptop${until ? ' until ' + when(Date.parse(until)).slice(3) : ''}. Help sites still work.`;
    }
    case 'blocked': return 'This site is blocked. You can still ask a parent about it.' + opens;
    case 'ask': return 'This site needs a yes from a parent. You can ask for it.' + opens;
    case 'outside-hours':
      return s.here.category === 'homework'
        ? 'Homework sites are closed now.' + opens
        : 'Free time is closed now.' + opens + homework;
    case 'no-time-left':
      return (s.usedSeconds > 0 ? 'You have used all your free time for today.' : 'There is no free time today.') + opens + homework;
    case null: break;
  }
  const ends = s.turn ? ` This site closes ${when(s.turn.from)}.` : '';
  switch (s.here.category) {
    case 'system': return 'This is a browser page or a file. It does not use free time.';
    case 'confidential': return 'This is a private help site. It is never recorded, blocked or counted.';
    case 'homework': return 'This is a homework site. It does not use free time.' + ends;
    case 'always': return 'This site is always open. It does not use free time.' + ends;
    case 'leisure': {
      const closes = s.turn?.category === 'leisure' && s.turn.reason === 'outside-hours'
        ? ` Free time closes ${when(s.turn.from)}.`
        : s.turn?.reason === 'no-time-left' ? '' : ends;
      return `This site uses free time. You have ${duration(s.leftSeconds)} left today.` + closes;
    }
    case 'ask': case 'blocked': throw new Error('An open page cannot be ' + s.here.category);
  }
}

export function warningText(s: Situation, secondsLeft: number): string {
  if (!s.turn) throw new Error('Nothing to warn about');
  const at = clockTime(s.turn.from, s.input.now, s.input.policy.timeZone);
  const why = s.turn.category !== s.here.category ? `Permission for this site ends ${at}.`
    : s.turn.reason === 'no-time-left' ? 'Then your free time for today is used up.'
    : s.here.category === 'homework' ? `Homework sites close ${at}.`
    : `Free time closes ${at}.`;
  return `${duration(secondsLeft)} left. ${why}`;
}
