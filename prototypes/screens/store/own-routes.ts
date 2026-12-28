import { Hold, Id, Instant, LocalDate, Minute, PersonName, ShortText } from '#contract';
import * as z from 'zod';

const Nothing = z.strictObject({});
const own = <C extends 'anyone' | 'parent' | 'laptop', I extends z.ZodType, O extends z.ZodType>(caller: C, input: I, output: O) => ({ caller, input, output });

/** What a page asks for first: who am I, which children may I see, and which days have something on them. */
export const Home = z.strictObject({
  me: z.discriminatedUnion('role', [z.strictObject({ role: z.literal('parent'), name: PersonName }), z.strictObject({ role: z.literal('child'), childId: Id })]),
  children: z.array(z.strictObject({ id: Id, name: PersonName, reader: z.enum(['older', 'younger']) })).min(1),
  grown: PersonName,
  /** Days with pictures, with an unopened call for help, or when pictures did not work. Today is always one. */
  days: z.array(LocalDate).min(1),
  /** Calls for help no parent has opened, whatever day they were made. Oldest first. */
  unopened: z.array(z.strictObject({ childId: Id, flagId: Id, localDate: LocalDate, minute: Minute })),
  /** This computer turned pictures away, most likely because its disk is full, and they have not arrived since. */
  notSaving: z.boolean(),
  now: Instant,
  /** False until the play clock is joined. Then no page may offer to move minutes. */
  clock: z.boolean(),
});
export type Home = z.infer<typeof Home>;

/** Calls the shared contract does not have yet. The same rules: POST, JSON, and who is asking comes from the sign-in. */
export const ownRoutes = {
  signIn: own('anyone', z.strictObject({ secret: z.string().min(1).max(200) }), z.strictObject({ token: z.string(), name: PersonName, until: Instant })),
  home: own('parent', Nothing, Home),
  myHome: own('laptop', Nothing, Home),
  signOut: own('parent', Nothing, Nothing),
  /** Once after each restart. Either parent. */
  unlock: own('parent', z.strictObject({ passphrase: z.string().min(1).max(500) }), Nothing),
  lockUp: own('parent', Nothing, Nothing),
  /** What needs a parent. Works while locked. */
  status: own('parent', Nothing, z.strictObject({
    unlocked: z.boolean(),
    /** Null if there are none. More than FamilyChoices.keepDays means deletion is broken. */
    oldestOrdinaryPictureDays: z.number().nullable(),
    /** Calls for help only. */
    flagsNobodyOpened: z.array(z.strictObject({ childId: Id, flagId: Id, at: Instant })),
    /** As on the first page. */
    notSaving: z.boolean(),
    keepsToReview: z.array(z.strictObject({ childId: Id, holdId: Id, reviewOn: LocalDate, goesAfter: LocalDate })),
    /** Not closed. A parent should be reminded every day. Copies made before the lock may be in a backup. */
    lockedAway: z.array(z.strictObject({ childId: Id, lockId: Id, mayBeInBackup: z.boolean() })),
  })),
  /** An HTML file. The pictures are chosen one by one, never "all". */
  exportKeep: own('parent', z.strictObject({ childId: Id, holdId: Hold.shape.id, pictureIds: z.array(Id).min(1).max(200) }),
    z.strictObject({ name: ShortText, html: z.string() })),
  /** Newest first. Both parents see all of it. */
  audit: own('parent', z.strictObject({ limit: z.number().int().min(1).max(1000) }), z.array(z.strictObject({
    at: Instant, who: ShortText, action: ShortText, childId: Id.nullable(), subject: z.string().nullable(),
  }))),
};
export type OwnRoutes = typeof ownRoutes;
export type OwnRouteName = keyof OwnRoutes;
export type OwnInput<R extends OwnRouteName> = z.infer<OwnRoutes[R]['input']>;
export type OwnOutput<R extends OwnRouteName> = z.infer<OwnRoutes[R]['output']>;
