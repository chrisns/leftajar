import * as z from 'zod';
import * as l from './laptop.ts';
import { Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { added } from './routes.ts';
import { DayView, Overview } from './views.ts';

const Nothing = z.object({});
const route = <C extends 'anyone' | 'laptop' | 'parent', I extends z.ZodType, O extends z.ZodType>(
  caller: C, input: I, output: O) => ({ caller, input, output });
/** null means today, for a page that does not yet know which day that is. */
const whichDay = LocalDate.nullable();

/**
 * Every call is POST /api/<name> with a JSON body, so nothing about a child lands in a URL log.
 *
 * OLD LAPTOPS CALL NEW SERVERS. Unknown fields are ignored on both sides, on purpose. A new field sent by a laptop must be
 * optional or have a default; nothing already here may be removed, renamed or made stricter. A new gap reason or picture
 * source in a reply breaks myDay on older laptops until they update; the heartbeat, and so updating, carries on.
 * test/wire holds what each released version sends and must be able to read.
 */
export const routes = {
  pair: route('anyone', l.PairRequest, l.PairReply),
  /** The server answers by setting a session cookie: HttpOnly, Secure, SameSite=Strict. */
  signIn: route('anyone', z.object({ name: ShortText, passphrase: z.string().min(1).max(500) }), z.object({ name: ShortText })),

  heartbeat: route('laptop', l.Heartbeat, l.HeartbeatReply),
  /**
   * The server checks each page with mayPicture() again. One that fails is stored as not pictured and the answer is still
   * success: an error would make an older laptop send it for ever. An id seen before from this laptop is also a success.
   */
  sendMinute: route('laptop', l.MinuteUpload, Nothing),
  sendGaps: route('laptop', z.object({ gaps: z.array(l.Gap).min(1).max(500) }), Nothing),
  /** This laptop's own child only. */
  myDay: route('laptop', z.object({ localDate: whichDay }), DayView),

  overview: route('parent', Nothing, Overview),
  /** Works once and lasts minutes. */
  makePairingCode: route('parent', z.object({ childId: Id }), z.object({ code: l.PairingCode, expiresAt: Instant })),
  day: route('parent', z.object({ childId: Id, localDate: whichDay }), DayView),
  signOut: route('parent', Nothing, Nothing),

  /** Everything from 0.2 on is in routes.ts, under the same rules. */
  ...added,
};
export type Routes = typeof routes;
export type RouteName = keyof Routes;
export type Input<R extends RouteName> = z.infer<Routes[R]['input']>;
export type Output<R extends RouteName> = z.infer<Routes[R]['output']>;

export const PictureSize = z.enum(['full', 'small']);
export type PictureSize = z.infer<typeof PictureSize>;
/** GET, so a parent's page can use it in an <img>. The id is random and says nothing. */
export const picturePath = (id: string, size: PictureSize): string => `/api/picture/${id}/${size}`;

export const statuses = { 'bad-request': 400, unauthorised: 401, forbidden: 403, 'not-found': 404, conflict: 409, 'too-many': 429, internal: 500 } as const;
export type ErrorCode = keyof typeof statuses;
export const ErrorBody = z.object({
  error: z.object({ code: z.enum(Object.keys(statuses) as [ErrorCode, ...ErrorCode[]]), message: z.string() }),
});
/** 'bad-request' will never succeed if sent again. Everything else may. */
export class ApiError extends Error {
  readonly code: ErrorCode;
  constructor(code: ErrorCode, message: string) { super(message); this.name = 'ApiError'; this.code = code; }
}
