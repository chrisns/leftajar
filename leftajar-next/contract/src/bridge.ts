import * as z from 'zod';
import { added, type Added, type AddedName } from './routes.ts';
import * as v01 from './v01.ts';

// Joins 0.1's calls and ours until we merge, so a test can put both kinds of laptop on one server. On the day, spread
// `added` into `routes` in leftajar/contract/src/api.ts and delete this file: createClient and createFetchHandler there do the rest.

export const routes = { ...v01.routes, ...added };
export type Routes = v01.Routes & Added;
export type RouteName = keyof Routes;
export type Input<R extends RouteName> = z.infer<Routes[R]['input']>;
export type Output<R extends RouteName> = z.infer<Routes[R]['output']>;
export type Call = <R extends RouteName>(name: R, input: Input<R>, signal?: AbortSignal) => Promise<Output<R>>;
export type Context<R extends RouteName> = {
  caller: Routes[R]['caller'] extends 'anyone' ? null : Extract<v01.Caller, { kind: Routes[R]['caller'] }>;
  request: Request; replyHeaders: Headers;
};
export type HandlersFor<R extends RouteName> = { [N in R]: (input: Input<N>, context: Context<N>) => Promise<Output<N>> };
/** What control/ builds. 0.1's own handlers are v01.Handlers. */
export type AddedHandlers = HandlersFor<AddedName>;

const isAdded = (name: string): name is AddedName => Object.hasOwn(added, name);

export function createFetchHandler(options: Parameters<typeof v01.createFetchHandler>[0] & { addedHandlers: AddedHandlers }): v01.FetchHandler {
  const older = v01.createFetchHandler(options);
  return async (request) => {
    const name = new URL(request.url).pathname.replace(/^\/api\//, '');
    if (!isAdded(name)) return older(request);
    const headers = new Headers({ 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' });
    try {
      return Response.json(await run(name, request, headers), { headers });
    } catch (error) {
      if (!(error instanceof v01.ApiError)) options.onInternalError(error);
      const { code, message } = error instanceof v01.ApiError ? error : new v01.ApiError('internal', 'Something went wrong');
      return Response.json({ error: { code, message } }, { status: v01.statuses[code], headers });
    }
  };

  /** The same steps in the same order as 0.1's. */
  async function run<R extends AddedName>(name: R, request: Request, replyHeaders: Headers): Promise<unknown> {
    const { caller: needed, input, output } = added[name];
    if (request.method !== 'POST') throw new v01.ApiError('bad-request', 'Use POST');
    if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) throw new v01.ApiError('bad-request', 'Send JSON');
    const caller = await options.identify(request);
    if (!caller) throw new v01.ApiError('unauthorised', 'Unknown or missing sign-in');
    if (caller.kind !== needed) throw new v01.ApiError('forbidden', `Only a ${needed} may do this`);
    const body: unknown = await request.json().catch(() => { throw new v01.ApiError('bad-request', 'Body is not JSON'); });
    const parsed = input.safeParse(body);
    if (!parsed.success) throw new v01.ApiError('bad-request', z.prettifyError(parsed.error));
    // The caller was checked above; TypeScript cannot follow that through the table.
    const handler = options.addedHandlers[name] as (input: unknown, context: unknown) => Promise<unknown>;
    return output.parse(await handler(parsed.data, { caller, request, replyHeaders }));
  }
}

export function createClient(options: v01.ClientOptions): Call {
  const older = v01.createClient(options) as (name: string, input: unknown, signal?: AbortSignal) => Promise<unknown>;
  const call = async (name: RouteName, input: unknown, signal?: AbortSignal): Promise<unknown> => {
    if (!isAdded(name)) return older(name, input, signal);
    const response = await options.fetch(new Request(`${options.origin}/api/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(options.token ? { authorization: 'Bearer ' + options.token } : {}) },
      body: JSON.stringify(added[name].input.parse(input)),
      ...(signal ? { signal } : {}),
    }));
    if (response.ok) return added[name].output.parse(await response.json());
    const failed = v01.ErrorBody.safeParse(await response.json().catch(() => null));
    if (failed.success) throw new v01.ApiError(failed.data.error.code, failed.data.error.message);
    throw new v01.ApiError(response.status === 413 ? 'bad-request' : 'internal', `HTTP ${response.status} from something that is not our server`);
  };
  return call as Call;
}
