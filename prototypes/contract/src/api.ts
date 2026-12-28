import * as z from 'zod';
import * as m from './messages.ts';
import { Policy } from './policy.ts';
import { Id, Instant, LocalDate } from './primitives.ts';

const Nothing = z.strictObject({});
const ByChild = z.strictObject({ childId: Id });
const route = <C extends 'anyone' | 'device' | 'parent', I extends z.ZodType, O extends z.ZodType>(
  caller: C, input: I, output: O) => ({ caller, input, output });

/** Every call is POST /api/<name> with a JSON body, so no address or name of a child lands in a URL log. */
export const routes = {
  enrol: route('anyone', m.EnrolRequest, m.EnrolResponse),

  sync: route('device', m.SyncRequest, m.SyncResponse),
  reportActivity: route('device', m.ActivityReport, Nothing),
  uploadScreenshot: route('device', m.ScreenshotUpload, Nothing),
  askParent: route('device', m.ChildRequest, Nothing),
  /** The child sees what the parent sees. */
  myDay: route('device', z.strictObject({ localDate: LocalDate }), m.DayView),

  overview: route('parent', Nothing, m.Overview),
  createEnrolmentCode: route('parent', ByChild, z.strictObject({ code: m.EnrolRequest.shape.code, expiresAt: Instant })),
  getPolicy: route('parent', ByChild, Policy),
  savePolicy: route('parent', m.PolicySave, Policy),
  day: route('parent', z.strictObject({ childId: Id, localDate: LocalDate }), m.DayView),
  screenshot: route('parent', z.strictObject({ screenshotId: Id }), m.ScreenshotUpload),
  /**
   * deviceId null sends to every laptop the child has. onceId is one press of a button: sent again with the same one, nothing
   * new happens and the answer names the first commands. Otherwise a retry would be newer than what others have sent since.
   */
  sendCommand: route('parent',
    z.strictObject({ childId: Id, deviceId: Id.nullable(), expiresAt: Instant, body: m.ParentCommand, onceId: Id.optional() }),
    z.strictObject({ commandIds: z.array(Id) })),
  decide: route('parent', m.DecisionInput, m.Decision),
};
export type Routes = typeof routes;
export type RouteName = keyof Routes;
export type Input<R extends RouteName> = z.infer<Routes[R]['input']>;
export type Output<R extends RouteName> = z.infer<Routes[R]['output']>;

const statuses = { 'bad-request': 400, unauthorised: 401, forbidden: 403, 'not-found': 404, conflict: 409, 'too-many': 429, internal: 500 };
export type ErrorCode = keyof typeof statuses;
const ErrorBody = z.strictObject({
  error: z.strictObject({ code: z.enum(Object.keys(statuses) as [ErrorCode, ...ErrorCode[]]), message: z.string() }),
});
export class ApiError extends Error {
  readonly code: ErrorCode;
  constructor(code: ErrorCode, message: string) { super(message); this.name = 'ApiError'; this.code = code; }
}

export type Caller =
  | { kind: 'device'; deviceId: string; childId: string }
  | { kind: 'parent'; name: string };
export type Context<R extends RouteName> = {
  caller: Routes[R]['caller'] extends 'anyone' ? null : Extract<Caller, { kind: Routes[R]['caller'] }>;
  /** Aborted when the other end gives up. A held sync should watch it. */
  signal: AbortSignal;
};
export type Handlers = { [R in RouteName]: (input: Input<R>, context: Context<R>) => Promise<Output<R>> };
export type FetchHandler = (request: Request) => Promise<Response>;

/** The whole server as one function. Call it in a test; put it behind a socket later. */
export function createFetchHandler(options: {
  handlers: Handlers;
  /** Who holds this bearer token? null if nobody. */
  identify: (token: string) => Promise<Caller | null>;
  onInternalError: (error: unknown) => void;
}): FetchHandler {
  return async (request) => {
    try {
      const name = new URL(request.url).pathname.replace(/^\/api\//, '');
      if (!isRoute(name)) throw new ApiError('not-found', 'No such call');
      if (request.method !== 'POST') throw new ApiError('bad-request', 'Use POST');
      return Response.json(await whileKept(request, () => run(name, request)));
    } catch (error) {
      if (!(error instanceof ApiError)) options.onInternalError(error);
      const { code, message } = error instanceof ApiError ? error : new ApiError('internal', 'Something went wrong');
      return Response.json({ error: { code, message } }, { status: statuses[code] });
    }
  };

  async function run<R extends RouteName>(name: R, request: Request): Promise<unknown> {
    const { caller: needed, input, output } = routes[name];
    let caller: Caller | null = null;
    if (needed !== 'anyone') {
      const token = /^Bearer (\S+)$/.exec(request.headers.get('authorization') ?? '')?.[1];
      caller = token ? await options.identify(token) : null;
      if (!caller) throw new ApiError('unauthorised', 'Unknown or missing token');
      if (caller.kind !== needed) throw new ApiError('forbidden', `Only a ${needed} may do this`);
    }
    const body = await request.json().catch(() => { throw new ApiError('bad-request', 'Body is not JSON'); });
    const parsed = input.safeParse(body);
    if (!parsed.success) throw new ApiError('bad-request', z.prettifyError(parsed.error));
    // The caller kind was checked above; TypeScript cannot follow that through the route table.
    const context = { caller, signal: request.signal } as unknown as Context<R>;
    return output.parse(await options.handlers[name](parsed.data as Input<R>, context));
  }
}

/**
 * Node forgets to pass on an abort once the Request itself has been garbage collected, even while its signal is being
 * watched. A held sync would then never hear that the laptop has gone. So a request is kept until it is answered.
 */
const unanswered = new Set<Request>();
export async function whileKept<T>(request: Request, work: () => Promise<T>): Promise<T> {
  unanswered.add(request);
  try { return await work(); } finally { unanswered.delete(request); }
}

const isRoute = (name: string): name is RouteName => Object.hasOwn(routes, name);

export type Call = <R extends RouteName>(name: R, input: Input<R>, signal?: AbortSignal) => Promise<Output<R>>;

/** In a test pass the FetchHandler; in the browser pass (request) => fetch(request). Network failures are thrown as they come. */
export function createClient(options: { origin: string; token: string | null; fetch: FetchHandler }): Call {
  return async (name, input, signal) => {
    const response = await options.fetch(new Request(`${options.origin}/api/${name}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(options.token ? { authorization: 'Bearer ' + options.token } : {}) },
      body: JSON.stringify(routes[name].input.parse(input)),
      ...(signal ? { signal } : {}),
    }));
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = ErrorBody.safeParse(body);
      throw parsed.success
        ? new ApiError(parsed.data.error.code, parsed.data.error.message)
        : new ApiError('internal', `HTTP ${response.status} from something that is not our server`);
    }
    return routes[name].output.parse(body) as Output<typeof name>;
  };
}
