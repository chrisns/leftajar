import * as z from 'zod';
import { ApiError, PictureSize, routes, statuses, type Input, type Output, type RouteName, type Routes } from './api.ts';
import { Id } from './primitives.ts';
import type { AddedName } from './routes.ts';

export type Laptop = { kind: 'laptop'; deviceId: string; childId: string };
export type Parent = { kind: 'parent'; name: string };
export type Caller = Laptop | Parent;
export type Context<R extends RouteName> = {
  caller: Routes[R]['caller'] extends 'anyone' ? null : Extract<Caller, { kind: Routes[R]['caller'] }>;
  request: Request;
  /** Added to the reply. signIn and signOut set the cookie here. */
  replyHeaders: Headers;
};
export type HandlersFor<Name extends RouteName> = { [R in Name]: (input: Input<R>, context: Context<R>) => Promise<Output<R>> };
export type Handlers = HandlersFor<RouteName>;
/** Those that server/src/control answers. */
export type AddedHandlers = HandlersFor<AddedName>;
export type FetchHandler = (request: Request) => Promise<Response>;

const picturePattern = /^\/api\/picture\/([^/]+)\/([^/]+)$/;

/** Everything under /api as one function. Call it in a test; put it behind a socket later. */
export function createFetchHandler(options: {
  handlers: Handlers;
  /** JPEG bytes. Throw 'not-found' for a picture that is not this caller's, so nobody learns that it exists. */
  picture: (id: string, size: PictureSize, caller: Caller) => Promise<Uint8Array<ArrayBuffer>>;
  /** A laptop sends "Authorization: Bearer <token>", a parent's browser sends the cookie. null if we know neither. */
  identify: (request: Request) => Promise<Caller | null>;
  onInternalError: (error: unknown) => void;
}): FetchHandler {
  return async (request) => {
    // On errors too: a cookie may need clearing, and nothing about a child should sit in a cache.
    const replyHeaders = new Headers({ 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' });
    try {
      const { pathname } = new URL(request.url);
      const wanted = picturePattern.exec(pathname);
      if (wanted) return await sendPicture(request, wanted[1], wanted[2], replyHeaders);
      const name = pathname.replace(/^\/api\//, '');
      if (!isRoute(name)) throw new ApiError('not-found', 'No such call');
      return Response.json(await run(name, request, replyHeaders), { headers: replyHeaders });
    } catch (error) {
      if (!(error instanceof ApiError)) options.onInternalError(error);
      const { code, message } = error instanceof ApiError ? error : new ApiError('internal', 'Something went wrong');
      return Response.json({ error: { code, message } }, { status: statuses[code], headers: replyHeaders });
    }
  };

  async function sendPicture(request: Request, id: unknown, size: unknown, headers: Headers): Promise<Response> {
    if (request.method !== 'GET') throw new ApiError('bad-request', 'Use GET');
    const caller = await known(request);
    const parsed = z.object({ id: Id, size: PictureSize }).safeParse({ id, size });
    if (!parsed.success) throw new ApiError('not-found', 'No such picture');
    const bytes = await options.picture(parsed.data.id, parsed.data.size, caller);
    headers.set('content-type', 'image/jpeg');
    return new Response(bytes, { headers });
  }

  async function run<R extends RouteName>(name: R, request: Request, replyHeaders: Headers): Promise<unknown> {
    const { caller: needed, input, output } = routes[name];
    if (request.method !== 'POST') throw new ApiError('bad-request', 'Use POST');
    // Another website can make a browser post a form with our cookie, but not JSON.
    if (!/^application\/json\b/i.test(request.headers.get('content-type') ?? '')) throw new ApiError('bad-request', 'Send JSON');
    const caller = needed === 'anyone' ? null : await known(request);
    if (caller && caller.kind !== needed) throw new ApiError('forbidden', `Only a ${needed} may do this`);
    const body: unknown = await request.json().catch(() => { throw new ApiError('bad-request', 'Body is not JSON'); });
    const parsed = input.safeParse(body);
    if (!parsed.success) throw new ApiError('bad-request', z.prettifyError(parsed.error));
    // The caller kind was checked above; TypeScript cannot follow that through the route table.
    const context = { caller, request, replyHeaders } as unknown as Context<R>;
    return output.parse(await options.handlers[name](parsed.data as Input<R>, context));
  }

  async function known(request: Request): Promise<Caller> {
    const caller = await options.identify(request);
    if (!caller) throw new ApiError('unauthorised', 'Unknown or missing sign-in');
    return caller;
  }
}

const isRoute = (name: string): name is RouteName => Object.hasOwn(routes, name);
