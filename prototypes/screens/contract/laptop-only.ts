import * as z from 'zod';

/**
 * Why a minute or a window has no picture. For the laptop's own code and tests ONLY.
 * Never send, store, log, or show it, to the child either: children share screens with parents.
 * It has its own import (#contract/laptop-only) so that store, find and review code using it stands out.
 */
export const SkipReason = z.enum([
  'help-site', 'never-pictured', 'password-box', 'refused-page', 'browser-page', 'our-own-page', 'cannot-check', 'check-failed',
  'still-loading', 'page-changed', 'capture-failed', 'took-too-long', 'locked', 'not-in-use', 'not-told-yet', 'turned-off',
]);
export type SkipReason = z.infer<typeof SkipReason>;

/** The toolbar sign. Drawn on the laptop, never recorded. "not-this-page" looks the same for every reason. */
export type Sign = 'pictures-on' | 'not-this-page' | 'not-working';
