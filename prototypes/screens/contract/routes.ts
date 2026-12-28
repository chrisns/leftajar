import * as z from 'zod';
import { CaptureRules, Picture, PicturesBroken } from './capture.ts';
import { Flag, Hold, LockAway } from './care.ts';
import { Day } from './day.ts';
import { CorrectionInput, Label, LabelName, MinutesCorrection } from './judging.ts';
import { Id, LocalDate, Minute, ShortText, Span } from './primitives.ts';
import { Acknowledgement, UploadMinute } from './upload.ts';

const Nothing = z.strictObject({});
const ByChild = z.strictObject({ childId: Id });
const ChildDay = z.strictObject({ childId: Id, localDate: LocalDate });
const PictureFile = z.strictObject({ picture: Picture, base64: z.base64() });
const route = <C extends 'laptop' | 'parent', I extends z.ZodType, O extends z.ZodType>(caller: C, input: I, output: O) => ({ caller, input, output });

/**
 * Every call is a POST with a JSON body, so no name or page lands in an address log. Who is asking comes from the sign-in
 * or the laptop's key, never from the body: the store fills in child, person and time. Ids come from the caller, so a
 * repeat changes nothing. This is a shape only: no server is here.
 */
export const routes = {
  captureRules: route('laptop', Nothing, CaptureRules),
  uploadMinute: route('laptop', UploadMinute, Acknowledgement),
  picturesBroken: route('laptop', PicturesBroken, Nothing),
  /** Its own child only. */
  myDay: route('laptop', z.strictObject({ localDate: LocalDate }), Day),
  myPicture: route('laptop', z.strictObject({ pictureId: Id }), PictureFile),
  sayWhatFor: route('laptop', z.strictObject({ id: Id, from: Minute, to: Minute, label: LabelName, words: ShortText.nullable() }), Label),
  /** "We told Mum or Dad" may be shown only after this answers. The store holds the pictures around it. */
  tellParents: route('laptop', z.strictObject({
    id: Id, minute: Minute,
    what: Flag.shape.raisedBy.options[0].shape.what, pictureId: Id.nullable(),
  }), Flag),

  /** Opening a day writes a Look. */
  day: route('parent', ChildDay, Day),
  picture: route('parent', z.strictObject({ childId: Id, pictureId: Id }), PictureFile),
  label: route('parent', z.strictObject({ id: Id, childId: Id, span: Span, label: LabelName }), Label),
  correctMinutes: route('parent', CorrectionInput, MinutesCorrection),
  flag: route('parent', z.strictObject({ id: Id, childId: Id, deviceId: Id, minute: Minute, reason: ShortText }), Flag),
  sawFlag: route('parent', z.strictObject({ childId: Id, flagId: Id }), Flag),
  /** Keeps ten minutes before and five after. */
  keep: route('parent', z.strictObject({ id: Id, childId: Id, deviceId: Id, minute: Minute, note: ShortText, reviewOn: LocalDate }), Hold),
  renewKeep: route('parent', z.strictObject({ childId: Id, holdId: Id, reviewOn: LocalDate }), Hold),
  releaseKeep: route('parent', z.strictObject({ childId: Id, holdId: Id }), Hold),
  /** Takes every picture of that page from that session, unseen, and refuses more of it. */
  lockAway: route('parent', z.strictObject({ id: Id, childId: Id, pictureId: Id }), LockAway),
  lockedAway: route('parent', ByChild, z.array(LockAway)),
  closeLockAway: route('parent', z.strictObject({
    childId: Id, lockId: Id, outcome: z.enum(['deleted', 'collected']), advisedBy: ShortText, reference: ShortText, advisedOn: LocalDate,
  }), LockAway),
  /** Refused unless FamilyChoices.maySearch. Writes a Look with "searched". */
  search: route('parent', z.strictObject({ childId: Id, words: z.string().trim().min(2).max(100), from: LocalDate, to: LocalDate }),
    z.array(z.strictObject({ eventId: Id, localDate: LocalDate, foundIn: z.enum(['page', 'picture', 'title']), line: ShortText })).max(100)),
};
export type Routes = typeof routes;
export type RouteName = keyof Routes;
export type Input<R extends RouteName> = z.infer<Routes[R]['input']>;
export type Output<R extends RouteName> = z.infer<Routes[R]['output']>;
