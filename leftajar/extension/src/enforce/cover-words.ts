import type { Verdict, WhyShut } from '@leftajar/contract';
import type { Cover } from './messages.ts';

// Only types come from the contract here, because this goes into every web page and zod must not.

/** app-used: one app's own minutes. guard: the app that guards the others is not running. */
export type Why = WhyShut | 'fault' | 'not-joined' | 'app-used' | 'guard';
const said: Record<Why, [title: string, body: string, ask: Cover['ask']]> = {
  'no-time-left': ["Today's fun time is used up", 'That is why this page is closed. Homework sites still work, and never use fun time.', 'time'],
  'fun-closed': ['Fun is closed now', 'That is why this page is closed. Homework sites still work.', 'time'],
  stopped: ['A grown-up has stopped fun for now', 'Homework sites still work. If you are not sure why, go and ask.', null],
  ask: ['This site needs a yes first', 'Nobody has said no. It is not on the list yet.', 'site'],
  closed: ['This site is closed', 'If you need it for school, or it looks like a mistake, you can ask.', 'site'],
  'laptop-closed': ['The laptop is closed for the night', 'What you were doing is kept here.', null],
  'not-joined': ['This laptop is not set up yet', 'Google Docs and Classroom still open. Ask a grown-up to join this laptop.', null],
  'app-used': ['That is all for this one today', 'Its own time for today is used up.', null],
  guard: ['The app guard has stopped', 'Open Leftajar Guard from the launcher, and fun opens again. Homework on the list still works. If it does not help, tell a grown-up.', null],
  fault: ['Leftajar has gone wrong', 'It is not your fault. Homework on the list still works. Please tell a grown-up. If the laptop is nearly full, make room before turning it off.', null],
};
/** Fun has ended over a page nobody has judged. It may be homework, so there we never say that homework still works. */
export const mayBeHomework = (why: Why, site: Verdict['site'] | null): boolean => site === 'either' && (why === 'no-time-left' || why === 'fun-closed' || why === 'stopped');
export function coverFor(why: Why, buttons: Verdict['buttons'] = [], site: Verdict['site'] | null = null, still = false): Cover {
  const [title, body, ask] = mayBeHomework(why, site) ? [why === 'no-time-left' ? said[why][0] : 'Fun time has ended', (buttons.length > 0 && still ? 'Do you still need this page? ' : '') + 'What you were doing is kept here.', said[why][2]] as const : said[why];
  return { title, body, ask, buttons: [...buttons], ...(still && { still }), fault: why === 'fault' };
}

/** The same over an Android app, which has no page to speak of and no button. */
export function appCoverFor(why: Why, name: string): { title: string; body: string; ask: 'time' | 'site' | null } {
  const [title, , ask] = said[why];
  switch (why) {
    case 'no-time-left': case 'fun-closed': return { title, body: `That is why ${name} is closed. Homework on the list still works.`, ask };
    case 'stopped': return { title, body: 'Homework on the list still works. If you are not sure why, go and ask.', ask };
    case 'app-used': return { title: `That is all for ${name} today`, body: 'Its own time for today is used up. Other things may still be open.', ask: 'site' };
    case 'ask': return { title: `${name} needs a yes first`, body: 'Nobody has said no. It is not on the list yet.', ask };
    case 'closed': return { title: `${name} is closed`, body: 'If you need it for school, or it looks like a mistake, you can ask.', ask };
    case 'laptop-closed': return { title, body: 'Time to stop.', ask };
    case 'not-joined': case 'fault': case 'guard': return { title, body: said[why][1], ask };
  }
}
