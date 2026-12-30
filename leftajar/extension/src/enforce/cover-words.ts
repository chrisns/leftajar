import type { Verdict, WhyShut } from '@leftajar/contract';
import type { Cover } from './messages.ts';

// Only types come from the contract here, because this goes into every web page and zod must not.

export type Why = WhyShut | 'fault' | 'not-joined';
const said: Record<Why, [title: string, body: string, ask: Cover['ask']]> = {
  'no-time-left': ["Today's fun time is used up", 'That is why this page is closed. Homework sites still work, and never use fun time.', 'time'],
  'fun-closed': ['Fun is closed now', 'That is why this page is closed. Homework sites still work.', 'time'],
  stopped: ['A grown-up has stopped fun for now', 'Homework sites still work. If you are not sure why, go and ask.', null],
  ask: ['This site needs a yes first', 'Nobody has said no. It is not on the list yet.', 'site'],
  closed: ['This site is closed', 'If you need it for school, or it looks like a mistake, you can ask.', 'site'],
  'laptop-closed': ['The laptop is closed for the night', 'What you were doing is kept here.', null],
  'not-joined': ['This laptop is not set up yet', 'Google Docs and Classroom still open. Ask a grown-up to join this laptop.', null],
  fault: ['Leftajar has gone wrong', 'It is not your fault. Homework on the list still works. Please tell a grown-up. If the laptop is nearly full, make room before turning it off.', null],
};
/** Fun has ended over a page nobody has judged. It may be homework, so there we never say that homework still works. */
export const mayBeHomework = (why: Why, site: Verdict['site'] | null): boolean => site === 'either' && (why === 'no-time-left' || why === 'fun-closed' || why === 'stopped');
export function coverFor(why: Why, buttons: Verdict['buttons'] = [], site: Verdict['site'] | null = null, still = false): Cover {
  const [title, body, ask] = mayBeHomework(why, site) ? [why === 'no-time-left' ? said[why][0] : 'Fun time has ended', (buttons.length > 0 && still ? 'Do you still need this page? ' : '') + 'What you were doing is kept here.', said[why][2]] as const : said[why];
  return { title, body, ask, buttons: [...buttons], ...(still && { still }), fault: why === 'fault' };
}
