import { ApiError } from '@leftajar-next/contract';

/** Each does one call, under an id made before the first try. So trying again cannot do it twice. */
export type Step = () => Promise<unknown>;
export type Sender = {
  readonly state: 'idle' | 'busy' | 'lost' | 'refused'; readonly why: string;
  /** Resolves true once every step is through. Ignored while busy, so a double tap is one tap. */
  start(steps: readonly Step[]): Promise<boolean>;
  /** The same steps with the same ids, from the one that failed. */
  again(): Promise<boolean>;
};

/**
 * 'lost' may have reached home and only the reply gone missing. Then nothing may be changed, only tried again: a new
 * choice under a new id could count as well as the old one. 'refused' did nothing, and may be changed.
 */
export function createSender(changed: () => void, signedOut: () => void, refusal: (error: ApiError) => string | null = () => null): Sender {
  let [left, state, why]: [Step[], Sender['state'], string] = [[], 'idle', ''];
  const set = (next: Sender['state'], words = ''): void => { [state, why] = [next, words]; changed(); };
  async function run(): Promise<boolean> {
    set('busy');
    try {
      while (left[0]) { await left[0](); left.shift(); }
      set('idle');
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.code === 'unauthorised') { signedOut(); return false; }
      console.warn(error);
      const refused = error instanceof ApiError && ['bad-request', 'conflict', 'not-found', 'forbidden'].includes(error.code) ? error : null;
      if (refused) set('refused', refusal(refused) ?? (refused.code === 'not-found' ? 'The server at home is too old for this, or it has gone. Nothing was changed.' : 'Home would not do this: ' + refused.message));
      else set('lost', 'This may not have got through.');
      return false;
    }
  }
  return {
    get state() { return state; }, get why() { return why; },
    async start(steps) { if (state === 'busy' || state === 'lost') return false; left = [...steps]; return run(); },
    async again() { return state === 'lost' ? run() : false; },
  };
}
/** For a press, an answer or an ask. */
export const newId = (): string => crypto.randomUUID();
