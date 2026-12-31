import { ApiError, routes, statuses, type Call, type ErrorCode, type Output, type RouteName } from '@leftajar/contract';
import type { LoadPicture } from './pictures.ts';

/** The part we use of what Home Assistant hands to every page inside it. */
export type Hass = {
  connection: {
    sendMessagePromise: (message: object) => Promise<unknown>;
    /** Asks again by itself after the connection has been lost. */
    subscribeMessage: (told: () => void, message: object) => Promise<() => unknown>;
    addEventListener: (event: 'ready', then: () => void) => void;
    removeEventListener: (event: 'ready', then: () => void) => void;
  };
  fetchWithAuth: (path: string, init?: RequestInit) => Promise<Response>;
  config: { time_zone: string };
  user?: { is_admin: boolean };
  themes?: { darkMode?: boolean };
  dockedSidebar?: string;
  kioskMode?: boolean;
  /** In a phone's own app, which may have a menu of its own. */
  auth?: { external?: { config?: { hasSidebar?: boolean } } };
};

const answerMs = 20_000;
/** Longer, for a slow phone. Without an end, six stuck pictures would hold every connection. */
const pictureMs = 60_000;

const isCode = (code: unknown): code is ErrorCode => typeof code === 'string' && code in statuses;
/** What page.py says when it will not. A login that is no parent's is 'unauthorised' to all that is drawn here. */
function errorFrom(error: unknown): Error {
  const { code, message } = (typeof error === 'object' && error !== null ? error : {}) as { code?: unknown; message?: unknown };
  if (code === 'not_a_parent') return new ApiError('unauthorised', String(message));
  return isCode(code) ? new ApiError(code, String(message)) : error instanceof Error ? error : new Error(`Home Assistant said no: ${String(message ?? code)}`);
}

/** The contract's calls, by Home Assistant's own connection. It knows who is asking, so nothing here says so. */
export const callThrough = (hass: () => Hass): Call => async <R extends RouteName>(name: R, input: unknown, signal?: AbortSignal): Promise<Output<R>> => {
  // An end of our own: with the connection lost it would wait for as long as that lasts.
  const end = AbortSignal.any([AbortSignal.timeout(answerMs), ...(signal ? [signal] : [])]);
  end.throwIfAborted();
  const gone = new Promise<never>((_, reject) => { end.addEventListener('abort', () => { reject(end.reason as Error); }, { once: true }); });
  const asked = hass().connection.sendMessagePromise({ type: 'leftajar/call', name, input: routes[name].input.parse(input) });
  const answer = await Promise.race([asked, gone]).catch((error: unknown) => { throw errorFrom(error); });
  return routes[name].output.parse(answer) as Output<R>;
};

export const picturesThrough = (hass: () => Hass): LoadPicture => async (id, size) => {
  const response = await hass().fetchWithAuth(`/api/leftajar/picture/${id}/${size}`, { signal: AbortSignal.timeout(pictureMs) });
  if (!response.ok) throw new ApiError(response.status === 404 ? 'not-found' : 'internal', `HTTP ${response.status}`);
  return response.blob();
};
