import * as z from 'zod';
import { LaptopApps } from './apps.ts';
import { Ask, AskAnswer, AskAnswerInput } from './asks.ts';
import { Answer, AnswerInput, Claim, Correction, CorrectionInput } from './claims.ts';
import { Order, OrderAnswer } from './orders.ts';
import { Counted, Used } from './pot.ts';
import { Rules, RulesDraft } from './rules.ts';
import { Site, SiteKind } from './sites.ts';
import { Count, Id, Instant, LocalDate, ShortText } from './primitives.ts';
import { limits } from './laptop.ts';
import { CodeChange, CodeSecret, CodeSetting, UsedCode } from './plane-codes.ts';
import { ChildControl, DayNotes } from './control-views.ts';
import { FamilyWords, mostWordsBytes, PageWords, SearchResult, Trouble } from './words.ts';

const Nothing = z.object({});
/** The ids in new-limits.ts that the laptop knows. Left out by 0.2.2 and before, which know none. */
const knows = z.array(ShortText).max(200).optional();
const route = <C extends 'laptop' | 'parent', I extends z.ZodType, O extends z.ZodType>(caller: C, input: I, output: O) => ({ caller, input, output });

/** Said by a phone in minutes, because the server's clock turns them into moments. */
export const PressInput = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('give'), minutes: z.number().int().min(1).max(240) }),
  /** 0 is now. Ends after forMinutes, or at 04:00 if null. */
  z.object({ kind: z.literal('stop-fun'), inMinutes: z.number().int().min(0).max(60), forMinutes: z.number().int().min(1).max(1440).nullable() }),
  z.object({ kind: z.literal('fun-until'), to: Instant }),
  z.object({ kind: z.literal('open-site'), site: Site, as: SiteKind.extract(['school', 'neutral', 'either', 'play', 'just-play']), to: Instant }),
]);
export type PressInput = z.infer<typeof PressInput>;

/**
 * What 0.2 adds. Nothing of 0.1's is changed: same five laptop calls, same replies. Every rule at the top of 0.1's api.ts
 * holds here too. A laptop's calls never name a child: the token says whose it is. A parent's never say who: the sign-in does.
 *
 * A server older than the laptop answers these 'not-found'. The laptop then carries on with what it holds, and takes pictures.
 */
export const added = {
  /**
   * Apart from the heartbeat, so that no fault here can stop an update. The server may hold the reply for waitSeconds and
   * answers at once if there is news. Never add what is on screen now.
   */
  checkIn: route('laptop',
    z.object({
      waitSeconds: z.number().int().min(0).max(25).default(0),
      /** The newest held, 0 for none. */
      rulesVersion: Count,
      /** Why the newest from home were not believed. */
      rulesRefused: ShortText.nullable(),
      done: z.array(OrderAnswer).max(200),
      /** The version of the one-time codes it holds, 0 for none. Left out by a laptop that knows nothing of them. */
      codes: Count.optional(),
      knows,
    }),
    z.object({
      serverTime: Instant,
      /** The newest there is for this laptop, 0 for none. If it is higher than the laptop's, call myRules. */
      rulesVersion: Count,
      /** All that still matter, never only the new ones. */
      orders: z.array(Order),
      /** Today and yesterday. */
      used: z.array(Used),
      /** The last seven days'. */
      askAnswers: z.array(AskAnswer),
      /** Fun time a parent gave back today for today. It is no order, as the day is only added up again, so without this the child would not hear of it. No site and no reason. One we cannot read must not cost us the rest. Not there if there is none, or from a server before 0.2.2. */
      gaveBack: z.array(z.object({ id: Id, by: ShortText, minutes: z.number().int().min(1), day: LocalDate })).optional().catch(undefined),
      /** Only if the laptop holds another version. One we cannot read must not cost us the rest. */
      codes: CodeSetting.optional().catch(undefined),
    })),
  /** On its own, so that rules a laptop cannot read never stop an order reaching it. Empty: no parent has saved any that it knows how to keep. */
  myRules: route('laptop', z.object({ knows }), z.object({ rules: z.array(Rules).max(2) })),
  /**
   * The reply has every day these fall on, and already counts them. Save it and drop them in one step, or a minute is counted
   * twice or not at all. No limit on days: after a fortnight away there are many, and a refusal would block the queue for ever.
   */
  sendCounted: route('laptop', z.object({ minutes: z.array(Counted).min(1).max(500) }), z.object({ used: z.array(Used) })),
  sendClaims: route('laptop', z.object({ claims: z.array(Claim).min(1).max(100) }), Nothing),
  /** One-time codes used while away. Each becomes an order under its own id, so the next check-in has it. */
  sendCodes: route('laptop', z.object({ codes: z.array(UsedCode).min(1).max(100) }), Nothing),
  /** Only from a laptop with the guard app. A server that does not know it answers 'not-found', and nothing else stops. */
  sendApps: route('laptop', LaptopApps, Nothing),
  ask: route('laptop', Ask, Nothing),
  sendPageWords: route('laptop', z.object({ pages: z.array(PageWords).min(1).max(8) }), Nothing),
  /** "We have told them" may be shown only once this has answered. */
  raiseFlag: route('laptop', z.object({ id: Id, at: Instant, pictureId: Id.nullable(), what: Trouble }), Nothing),
  myNotes: route('laptop', z.object({ localDate: LocalDate.nullable() }), DayNotes),

  control: route('parent', Nothing, z.object({ serverTime: Instant, children: z.array(ChildControl),
    /** Has the household turned searching on? Not there from a server before 0.3. */
    maySearch: z.boolean().optional() })),
  /** The page makes the id at the tap and keeps it when it tries again. */
  press: route('parent', z.object({ childId: Id, id: Id, press: PressInput }), Nothing),
  takeBack: route('parent', z.object({ childId: Id, orderId: Id }), Nothing),
  /** One-time codes for one laptop. The secret comes back once, when it is made, and never again. */
  setCodes: route('parent', z.object({ deviceId: Id, change: CodeChange }), z.object({ secret: CodeSecret.nullable() })),
  answerAsk: route('parent', AskAnswerInput, AskAnswer),
  /** 'conflict' if somebody has saved since `basedOn`. From tomorrow unless a parent says today. */
  saveRules: route('parent', z.object({ childId: Id, basedOn: Count, from: z.enum(['today', 'tomorrow']), draft: RulesDraft,
    /** Only with a draft for today, while others wait for tomorrow: what is to wait in their place. Both are saved or neither, and the reply is this one. */
    tomorrow: RulesDraft.optional() }), Rules),
  notes: route('parent', z.object({ childId: Id, localDate: LocalDate.nullable() }), DayNotes),
  answer: route('parent', AnswerInput, Answer),
  correct: route('parent', CorrectionInput, Correction),
  /** 'conflict' if the lists are no longer what this parent was looking at. A page from before 0.3 does not say. */
  saveWords: route('parent', FamilyWords.extend({ basedOn: FamilyWords.optional() }), Nothing),
  /** Every day still held. 'not-found' unless the household has turned it on. */
  search: route('parent', z.object({ childId: Id, words: ShortText }), SearchResult),
  /** A parent tapped it open, or stopped on it. Kept with the picture and gone with it. */
  openedPicture: route('parent', z.object({ pictureId: Id }), Nothing),
  flagPicture: route('parent', z.object({ id: Id, childId: Id, pictureId: Id, words: ShortText }), Nothing),
  sawFlag: route('parent', z.object({ childId: Id, flagId: Id }), Nothing),
};
export type Added = typeof added;
export type AddedName = keyof Added;

/** The most bytes that each call may send. */
export const bodyLimit = (name: string): number => bodyLimits[name] ?? 20_000;
const bodyLimits: Record<string, number> = {
  sendMinute: limits.bodyBytes, sendGaps: 200_000, checkIn: 60_000, sendCounted: 200_000, sendClaims: 400_000, sendApps: 400_000, sendPageWords: mostWordsBytes,
  saveRules: 4_000_000, saveWords: 2_000_000,
};
if (Object.values(bodyLimits).some((most) => most > limits.bodyBytes)) throw new Error('Bigger than the proxy in front lets through');
