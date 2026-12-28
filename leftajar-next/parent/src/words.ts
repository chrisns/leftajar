import { notice as firstNotice } from '../../../leftajar/parent/src/words.ts';

// 0.1's own, with more for the child to be told. When we merge, add the lines below to notice() there and drop this file.
export { count, gapWords, pageBroke, type Words } from '../../../leftajar/parent/src/words.ts';

/** True only of a laptop that has enforce/. Copied messages need a line of their own, and find/ must add it. */
export const notice = (keptDays: number | null): string[] => [
  ...firstNotice(keptDays),
  'It counts the minutes you spend on fun. Homework does not use them up. It does not count or note help pages.',
  'When your fun time is gone, or it is late, fun pages shut. You are told before. Help pages never shut.',
];
