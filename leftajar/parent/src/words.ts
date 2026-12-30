import type { ShownGap } from '@leftajar/contract';

export type Words = { short: string; long: string };

/**
 * The only words for a time with no picture, for parents and children alike. 'not-pictured' covers every page we leave
 * out and must never say or hint which kind it was: that would tell a parent that a child had asked for help.
 */
export function gapWords(reason: ShownGap['reason']): Words {
  switch (reason) {
    case 'not-in-use': return { short: 'Not in use', long: 'The laptop was shut, locked or left alone.' };
    case 'not-pictured': return { short: 'Not pictured', long: 'Some pages are never pictured, such as new tabs, sign-in pages, banks, video calls and help sites. A page still opening is missed too. A gap never says which it was. Calls we know of are listed by service and time.' };
    case 'other-app': return { short: 'Outside Chrome', long: 'No Chrome window was in use. It may have been the launcher, the view of all open windows, an empty desk or an Android app. We cannot picture those.' };
    case 'failed': return { short: 'Did not work', long: 'The picture did not work. That is a fault of ours.' };
    case 'no-room': return { short: 'Picture lost', long: 'This picture waited too long to be sent, or the laptop had no room left to keep it.' };
    case 'no-word': return { short: 'No word', long: 'Nothing has come from the laptop. It may be shut, off, signed out, not on the home Wi-Fi or not running Leftajar, or our server at home was off. Pictures may still arrive.' };
    default: throw new Error('No words for this gap: ' + String(reason satisfies never));
  }
}

/**
 * Under a picture whose page was not the one in front. The same words whatever was in front: naming a page left out
 * beside the page behind it would point at it.
 */
export const elseInFront = 'Something else was in front';

/**
 * What the child is told, on the setup page and under their pictures. Each line must be true of this version.
 * With messages off it says that they may be turned on, so that no child first hears of it when it has been done.
 * Read aloud: see test/notice.test.ts for how long it may be.
 */
export const notice = (keptDays: number | null, /** Are messages on for this child, as far as is known? */ messages: boolean, /** And reading the words in pictures? It is never on alone. */ reading: boolean): string[] => [
  'This laptop takes a picture of your Chrome windows once a minute. Homework too. Hiding our sign does not stop it.',
  'Pictures show what you and your friends type, and your searches. The page\'s name and address are kept.',
  !messages ? 'Grown-ups may turn on reading Google document comments, and words in pictures.'
    : reading ? 'Grown-ups can read and search Google document comments, and words in pictures.'
    : 'Grown-ups can read and search Google document comments. Words in pictures may follow.',
  'It never uses the camera or the microphone. It leaves out video calls.',
  'Grown-ups see which call service you opened, and when. They choose which work, and when.',
  'Fun time can be limited. You can ask for more.',
  'If a call upsets you, press the button on your pictures.',
  'Grown-ups see the pictures. So can you: click the Leftajar sign.',
  'It leaves out banks, password pages, and help pages like Childline. Other help pages might be pictured. Nobody is told which page.',
  'It leaves out most searches naming a help service. Other searches and AI chats are pictured.',
  keptDays !== null && Number.isInteger(keptDays) && keptDays >= 1 && keptDays <= 30 ? `Pictures are kept for ${count(keptDays, 'day')}.` : 'Pictures are kept for some days. Ask how many.',
  'Grown-ups can keep some for longer. You can see who.',
  'Pictures miss a lot. Grown-ups might not see them. If something is wrong, tell a grown-up.',
];

/** When the page itself breaks. Leaving the last thing up would look like a quiet day. */
export const pageBroke = 'This page has gone wrong, so do not trust what is not here. It is a fault of ours. Reload it to try again.';
/** The same, for a child, who must not think it is their doing. The page puts the way to Childline under it. */
export const myPageBroke = 'This page has gone wrong, and some things may be missing. It is our fault, not yours. Reload the page to try again.';

export const count = (n: number, one: string, many = one + 's'): string => n + ' ' + (n === 1 ? one : many);
