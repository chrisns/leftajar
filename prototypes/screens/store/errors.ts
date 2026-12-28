/** Everything we refuse on purpose. The message is safe to send: it never repeats what was sent to us. */
export type Refusal =
  | 'bad-request' | 'who-are-you' | 'not-allowed' | 'not-found' | 'conflict' | 'too-large'
  /** The pictures cannot be opened until a parent types the passphrase. Never answer with an empty day instead. */
  | 'locked'
  /** Part of the design that does not exist yet. Never answer as if it did. */
  | 'not-built';

export const statusOf: Record<Refusal, number> = {
  'bad-request': 400, 'who-are-you': 401, 'not-allowed': 403, 'not-found': 404, conflict: 409, 'too-large': 413, locked: 423, 'not-built': 501,
};

export class StoreError extends Error {
  override readonly name = 'StoreError';
  readonly code: Refusal;
  constructor(code: Refusal, message: string) {
    super(message);
    this.code = code;
  }
}
/** One wording whether it never existed, was deleted, is locked away or belongs to the other child. */
export const missing = (): StoreError => new StoreError('not-found', 'Not found');
