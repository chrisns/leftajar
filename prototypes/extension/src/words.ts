import type { BlockReason, Policy, Verdict } from '@prototype/contract';

export type Cover = { reason: BlockReason; title: string; body: string; ask: 'time' | 'site' | null };

/** For a page no button here could open. Changing the hours is the parent page's "Just today". */
export const askInPerson = 'If you need it now, go and ask a parent. They can change today\'s hours.';

/** The popup's promise about what is watched. It must stay true: a search page puts the search in its title, and titles are sent. */
export function whatTheySee(pictures: Policy['screenshots'], retentionDays: number, last: string): string[] {
  return [
    'Which sites I use, their page titles, and for how long. A title can include what I searched for, or what I called a document.',
    pictures.mode === 'off' ? 'Not what I type, unless the page puts it in its title.' : 'Not what I type, unless the page puts it in its title or it is on the page in a picture.',
    'Sites that were stopped, and what I ask for and why.',
    { off: 'No pictures of my screen.', 'on-request': 'A picture of the page I am on, if they ask. I am always told.', interval: `A picture of the page I am on every ${pictures.everyMinutes ?? '?'} minutes. I am always told.` }[pictures.mode] + last,
    `It is deleted after ${retentionDays} days.`,
    'Never: help sites such as Childline. They are always open, even when the laptop is paused.',
  ];
}

/** What the child reads when something is stopped. The one place these words live. */
export function coverFor(reason: BlockReason, category: Verdict['category'], lockNote: string | null): Cover {
  switch (reason) {
    case 'no-time-left':
      return { reason, ask: 'time', title: 'Free time is used up for today', body: 'Homework sites still work and never use up free time.' };
    case 'outside-hours':
      // More free time would not open homework, and nor would a yes to this site. Only changing the hours does.
      if (category === 'homework') return { reason, ask: null, title: 'Homework is closed at the moment', body: 'It opens again in its usual hours. ' + askInPerson };
      return { reason, ask: 'time', title: 'This is closed at the moment', body: 'It opens again in its usual hours. If you need it now, you can ask.' };
    case 'ask':
      return { reason, ask: 'site', title: 'This site needs a yes from a parent', body: 'Nobody has said no. It is just not on the list yet.' };
    case 'blocked':
      return { reason, ask: 'site', title: 'This site is blocked', body: 'If you think that is a mistake, or you need it for school, you can ask.' };
    case 'locked':
      return { reason, ask: null, title: 'A parent has paused this laptop', body: lockNote ?? 'Go and find them if you are not sure why. Help sites such as Childline still open.' };
  }
}
