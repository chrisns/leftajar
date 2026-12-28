import { routes, type Input, type Output, type RouteName } from '#contract';
import type { Settings } from './settings.ts';

/** `away`: could not reach it, or it is not letting anyone in. `slow`: no answer in 20 seconds, as when the laptop is not at home. `refused`: it answered, but not with something we understand. */
export type Answer<T> = { ok: true; value: T } | { ok: false; why: 'away' | 'slow' | 'refused' };
export type Call = <R extends RouteName>(route: R, input: Input<R>) => Promise<Answer<Output<R>>>;

/**
 * POST {server}/api/{route} with the laptop's key as a bearer token, which is what ../store expects. The contract says only that
 * calls are JSON posts.
 */
export const callServer = ({ server, laptopKey }: Settings): Call => async (route, input) => {
  let response: Response;
  let body: unknown;
  try {
    response = await fetch(server + '/api/' + route, {
      method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + laptopKey },
      body: JSON.stringify(input), signal: AbortSignal.timeout(20_000), credentials: 'omit', redirect: 'error', cache: 'no-store',
    });
    body = await response.json().catch(() => null);
  } catch (error) { return { ok: false, why: error instanceof DOMException && error.name === 'TimeoutError' ? 'slow' : 'away' }; }
  if ([401, 403, 404, 429].includes(response.status) || response.status >= 500) return { ok: false, why: 'away' };
  const read = response.ok ? routes[route].output.safeParse(body) : null;
  return read?.success ? { ok: true, value: read.data as Output<typeof route> } : { ok: false, why: 'refused' };
};

type Quiet = { until: number; tries: number };
const longestQuiet = 15 * 60_000;
/**
 * Away from home a call hangs for 20 seconds instead of failing. So after one that did, make no calls for a while: a minute
 * and a half, then twice as long each time, 15 minutes at most. A call that fails at once costs nothing, so it changes nothing.
 */
export const patient = (call: Call): Call => async (route, input) => {
  const { quiet } = await chrome.storage.session.get<{ quiet?: Quiet }>('quiet');
  const left = quiet ? quiet.until - Date.now() : 0;
  if (left > 0 && left <= longestQuiet) return { ok: false, why: 'away' };
  const answer = await call(route, input);
  if (!answer.ok && answer.why === 'slow') {
    const tries = (quiet?.tries ?? 0) + 1;
    await chrome.storage.session.set({ quiet: { tries, until: Date.now() + Math.min(longestQuiet, 45_000 * 2 ** tries) } satisfies Quiet });
  } else if (quiet) await chrome.storage.session.remove('quiet');
  return answer;
};
