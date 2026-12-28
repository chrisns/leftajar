import * as z from 'zod';
import { ReportedUrl } from './address.ts';
import { Grant, LeisureUsed, OpenCategory, Policy, PolicyDraft, Rule } from './policy.ts';
import { Id, Instant, LocalDate, Seconds, ShortText } from './primitives.ts';

const Title = z.string().max(300);
/** Any page a parent is told about. Never build one for a confidential or system page. */
export const Tab = z.strictObject({ tabId: z.number().int(), url: ReportedUrl, title: Title });
export type Tab = z.infer<typeof Tab>;

export const BlockReason = z.enum(['blocked', 'ask', 'outside-hours', 'no-time-left', 'locked']);
export type BlockReason = z.infer<typeof BlockReason>;

// ---------- Requests and decisions ----------

const requestBase = { id: Id, createdAt: Instant, reason: ShortText.nullable() };
export const ChildRequest = z.discriminatedUnion('kind', [
  z.strictObject({ ...requestBase, kind: z.literal('time'), minutes: z.number().int().min(1).max(240) }),
  z.strictObject({ ...requestBase, kind: z.literal('site'), url: ReportedUrl }),
]);
export type ChildRequest = z.infer<typeof ChildRequest>;

const decisionFields = {
  requestId: Id,
  outcome: z.enum(['approved', 'declined']),
  note: ShortText.nullable(),
  /** One-off permission. */
  grants: z.array(Grant).max(5),
  /** Permanent permission. Replaces a rule with the same domain and path. */
  addRule: Rule.nullable(),
};
const decisionAddsUp = (d: { outcome: string; grants: unknown[]; addRule: unknown }): boolean =>
  (d.outcome === 'approved') === (d.grants.length > 0 || d.addRule !== null);
const mismatch = 'Approving needs a grant or a rule; declining must have neither';

export const DecisionInput = z.strictObject(decisionFields).refine(decisionAddsUp, mismatch);
export type DecisionInput = z.infer<typeof DecisionInput>;
export const Decision = z.strictObject({ ...decisionFields, decidedAt: Instant, decidedBy: ShortText }).refine(decisionAddsUp, mismatch);
export type Decision = z.infer<typeof Decision>;

// ---------- Commands ----------

const parentCommands = [
  z.strictObject({ type: z.literal('message'), text: ShortText }),
  /** until null means until unlocked. Kept over a restart. */
  z.strictObject({ type: z.literal('lock'), until: Instant.nullable(), note: ShortText.nullable() }),
  z.strictObject({ type: z.literal('unlock') }),
  /** Closes the tab only if it still shows this page. */
  z.strictObject({ type: z.literal('close-tab'), tabId: z.number().int(), url: ReportedUrl }),
  /** The server also adds the grant to the policy. Same id, so it counts once. */
  z.strictObject({ type: z.literal('grant'), grant: Grant }),
  z.strictObject({ type: z.literal('capture-now') }),
] as const;
export const ParentCommand = z.discriminatedUnion('type', [...parentCommands]);
export type ParentCommand = z.infer<typeof ParentCommand>;

export const Command = z.strictObject({
  id: Id, issuedAt: Instant,
  /** Not started after this moment. A lock already in force is not ended by it. */
  expiresAt: Instant,
  body: z.discriminatedUnion('type', [...parentCommands, z.strictObject({ type: z.literal('decision'), decision: Decision })]),
});
export type Command = z.infer<typeof Command>;

export const Ack = z.strictObject({
  commandId: Id, at: Instant,
  status: z.enum(['done', 'refused', 'failed', 'expired']),
  /** For a parent to read. Never name a confidential site here. */
  detail: ShortText.nullable(),
});
export type Ack = z.infer<typeof Ack>;

// ---------- Laptop to server ----------

export const EnrolRequest = z.strictObject({
  code: z.string().regex(/^[A-HJ-NP-Z2-9]{8}$/), deviceName: ShortText, extensionVersion: ShortText,
});
export const EnrolResponse = z.strictObject({ deviceId: Id, token: z.string().min(32), policy: Policy });

/** Heartbeat, policy fetch, command delivery and push, in one held request. */
export const SyncRequest = z.strictObject({
  sentAt: Instant,
  /** The server may hold the reply this long, answering at once if there is news. Chrome ends a worker at 30. */
  waitSeconds: z.number().int().min(0).max(25),
  extensionVersion: ShortText,
  /** 0 when the laptop has none. */
  policyVersion: z.number().int().min(0),
  /** With the version, says exactly which policy it is: a server put back from a backup uses the same numbers again. */
  policyIssuedAt: Instant.optional(),
  acks: z.array(Ack).max(100),
  locked: z.boolean(),
  /** This laptop only. */
  leisureHere: LeisureUsed,
  /** null for no tab, a browser page or a confidential page: the parent cannot tell which. */
  tab: Tab.nullable(),
});
export type SyncRequest = z.infer<typeof SyncRequest>;
export const SyncResponse = z.strictObject({
  serverTime: Instant,
  /** null when the laptop is up to date. */
  policy: Policy.nullable(),
  /** Everything not yet acknowledged, oldest first. */
  commands: z.array(Command),
  /** The child's other laptops, for the day in leisureHere. Includes an earlier enrolment of this one. */
  leisureElsewhere: LeisureUsed,
});
export type SyncResponse = z.infer<typeof SyncResponse>;

export const ActivitySpan = z.strictObject({
  id: Id, tab: Tab,
  /** What it counted as at the time, after any grant. */
  category: OpenCategory,
  localDate: LocalDate, startedAt: Instant, endedAt: Instant, activeSeconds: Seconds,
}).refine((s) => s.activeSeconds <= (Date.parse(s.endedAt) - Date.parse(s.startedAt)) / 1000 + 1,
  'More active seconds than the span lasted');
export type ActivitySpan = z.infer<typeof ActivitySpan>;
export const BlockedVisit = z.strictObject({ id: Id, at: Instant, localDate: LocalDate, tab: Tab, reason: BlockReason });
export type BlockedVisit = z.infer<typeof BlockedVisit>;
export const ActivityReport = z.strictObject({
  spans: z.array(ActivitySpan).max(500), blocked: z.array(BlockedVisit).max(500),
});
export type ActivityReport = z.infer<typeof ActivityReport>;

const screenshotFields = {
  id: Id, takenAt: Instant, localDate: LocalDate, tab: Tab,
  /** null for an interval picture. */
  commandId: Id.nullable(),
};
export const ScreenshotUpload = z.strictObject({
  ...screenshotFields, mime: z.enum(['image/jpeg', 'image/webp']), base64: z.base64().min(1).max(4_000_000),
});
export type ScreenshotUpload = z.infer<typeof ScreenshotUpload>;

// ---------- Server to parent, and the same day to the child ----------

export const DayView = z.strictObject({
  childId: Id, localDate: LocalDate,
  seconds: z.strictObject({ homework: Seconds, always: Seconds, leisure: Seconds }),
  spans: z.array(ActivitySpan), blocked: z.array(BlockedVisit),
  screenshots: z.array(z.strictObject(screenshotFields)),
});
export type DayView = z.infer<typeof DayView>;

export const DeviceView = z.strictObject({
  deviceId: Id, name: ShortText, extensionVersion: ShortText,
  /** null until the first sync. Silence is the main sign that supervision has stopped. */
  lastSeenAt: Instant.nullable(),
  policyVersion: z.number().int().min(0), locked: z.boolean(), tab: Tab.nullable(),
  /**
   * The newest pause sent to this laptop that still matters: when it ends (null for no end), or 'ended' for the end of one.
   * arrived is false until the laptop answers. Left out when there is none.
   */
  pause: z.strictObject({ until: z.union([Instant.nullable(), z.literal('ended')]), arrived: z.boolean() }).optional(),
});
export type DeviceView = z.infer<typeof DeviceView>;

export const Overview = z.strictObject({
  serverTime: Instant,
  children: z.array(z.strictObject({
    childId: Id, name: ShortText, policyVersion: z.number().int().min(1),
    leisureToday: LeisureUsed, leisureAllowanceSeconds: Seconds, devices: z.array(DeviceView),
  })),
  openRequests: z.array(z.strictObject({ childId: Id, deviceId: Id, request: ChildRequest })),
});
export type Overview = z.infer<typeof Overview>;

export const PolicySave = z.strictObject({
  childId: Id,
  /** The version that was edited. If another parent saved since, the answer is a conflict. */
  baseVersion: z.number().int().min(1), draft: PolicyDraft,
});
