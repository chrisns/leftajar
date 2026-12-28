import type { ShownGap } from '@leftajar/contract';

export type Words = { short: string; long: string };

/**
 * The only words for a time with no picture, for parents and children alike. 'not-pictured' covers every page we leave
 * out and must never say or hint which kind it was: that would tell a parent that a child had asked for help.
 */
export function gapWords(reason: ShownGap['reason']): Words {
  switch (reason) {
    case 'not-in-use': return { short: 'Not in use', long: 'The laptop was shut, locked or left alone.' };
    case 'not-pictured': return { short: 'Not pictured', long: 'Some pages are never pictured, such as new tabs, sign-in pages, banks and help sites. Nobody is told which it was.' };
    case 'other-app': return { short: 'Outside Chrome', long: 'Something outside Chrome was in use, such as an Android app. We cannot picture those.' };
    case 'failed': return { short: 'Did not work', long: 'The picture did not work. That is a fault of ours.' };
    case 'no-room': return { short: 'Picture lost', long: 'The laptop was out of touch for so long that it ran out of room to keep this.' };
    case 'no-word': return { short: 'No word', long: 'The laptop was off, away from the internet, or not running Leftajar. Pictures may still arrive.' };
    default: throw new Error('No words for this gap: ' + String(reason satisfies never));
  }
}

/** What the child is told, on the setup page and under their pictures. Each line must be true of this version. */
export const notice = (keptDays: number | null): string[] => [
  'This laptop takes a picture of your Chrome windows once a minute, while it is being used. It does this for homework too.',
  'The pictures show all that is on the page. That means what you type, and what your friends type. The name and address of the page are kept with them.',
  'On Google documents it copies the comments that are showing, so that your grown-ups can read them. It does not copy what you have not sent yet.',
  'A computer at home reads the words in the pictures. It does not send them to anybody else.',
  'It never uses the camera. It does not look at you.',
  'Your grown-ups can see the pictures. So can you, all of them.',
  'It leaves out help pages like Childline, bank pages, and pages where you type a password. It does not say which one it was.',
  'Pictures miss a lot, so please tell a grown-up if something is wrong.',
  keptDays === null ? 'The pictures are kept for a while and then go.' : `The pictures are kept for ${count(keptDays, 'day')}. Then they go.`,
  'It counts the minutes you spend on fun. Homework does not use them up. It does not count or note help pages.',
  'When your fun time is gone, or it is late, fun pages shut. You are told before. Help pages never shut.',
];

/** When the page itself breaks. Leaving the last thing up would look like a quiet day. */
export const pageBroke = 'This page has gone wrong, so do not trust what is not here. It is a fault of ours. Reload it to try again.';

export const count = (n: number, one: string, many = one + 's'): string => n + ' ' + (n === 1 ? one : many);
