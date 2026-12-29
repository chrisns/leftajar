import * as z from 'zod';
import { isOnSite, readAddress } from './address.ts';
import { Id, Instant, ShortText } from './primitives.ts';

/** What a parent chooses between. Everything we know that is not one of the first three is 'other'. */
export const CallKind = z.enum(['meet', 'teams', 'zoom', 'other']);
export type CallKind = z.infer<typeof CallKind>;
export const callKinds = CallKind.options;

type Service = {
  id: string; name: string; kind: CallKind; sites: readonly string[];
  /** The whole site is for calls, so no page of it is ever pictured. The others are left out while a call is on. */
  always: boolean;
  /** The part of the address after the site, for a page that is a call or is about to be one. */
  joins?: RegExp;
};
/**
 * Every service whose calls we can name. A parent is told of a call only on one of these: a live picture on any other site is
 * left out like any other page and nobody is told, because it could be a child talking to somebody who helps.
 * An id is sent by laptops and kept by the server, so never change one.
 */
const services: readonly Service[] = [
  { id: 'meet', name: 'Google Meet', kind: 'meet', sites: ['meet.google.com'], always: true, joins: /^\/([a-z]{3}-[a-z]{4}-[a-z]{3}|lookup\/[^/]+|new)\/?$/i },
  { id: 'teams', name: 'Microsoft Teams', kind: 'teams', sites: ['teams.microsoft.com', 'teams.live.com', 'teams.cloud.microsoft'], always: true, joins: /^\/(l\/(meetup-join|call)|meet|light-meetings)\//i },
  { id: 'zoom', name: 'Zoom', kind: 'zoom', sites: ['zoom.us', 'zoom.com', 'zoomgov.com'], always: true, joins: /^\/(j|s|my|w|wc)\/(?!join\/?$|home\/?$|leave)[^/]+/i },
  { id: 'webex', name: 'Webex', kind: 'other', sites: ['webex.com'], always: true, joins: /^\/(meet|join)\/[^/]+/i },
  { id: 'facetime', name: 'FaceTime', kind: 'other', sites: ['facetime.apple.com'], always: true, joins: /^\/join/i },
  { id: 'whereby', name: 'Whereby', kind: 'other', sites: ['whereby.com'], always: true },
  { id: 'jitsi', name: 'Jitsi Meet', kind: 'other', sites: ['meet.jit.si'], always: true, joins: /^\/(?!static\/)[^/.]+\/?$/ },
  { id: 'whatsapp', name: 'WhatsApp', kind: 'other', sites: ['web.whatsapp.com', 'call.whatsapp.com'], always: false },
  { id: 'messenger', name: 'Messenger', kind: 'other', sites: ['messenger.com', 'facebook.com'], always: false, joins: /^\/groupcall\//i },
  { id: 'instagram', name: 'Instagram', kind: 'other', sites: ['instagram.com'], always: false },
  { id: 'snapchat', name: 'Snapchat', kind: 'other', sites: ['snapchat.com'], always: false },
  { id: 'discord', name: 'Discord', kind: 'other', sites: ['discord.com'], always: false },
  { id: 'slack', name: 'Slack', kind: 'other', sites: ['app.slack.com'], always: false },
];
/** A game played on a far-off computer comes as a live picture too, just as a call does. These are games, and are pictured. */
const streamedGames = ['xbox.com', 'play.geforcenow.com', 'luna.amazon.com', 'luna.amazon.co.uk', 'now.gg', 'boosteroid.com'];

const serviceAt = (url: string): Service | undefined => services.find((s) => isOnSite(url, s.sites));
export const callSites: readonly string[] = services.filter((s) => s.always).flatMap((s) => s.sites);
export const isCallSite = (url: string): boolean => isOnSite(url, callSites);
export const isStreamedGame = (url: string): boolean => isOnSite(url, streamedGames);

/** joining: the address alone says that it is a call, or the door to one. null for a site we do not know. */
export function callService(url: string): { id: string; kind: CallKind; joining: boolean } | null {
  const service = serviceAt(url);
  const address = readAddress(url);
  return service && address.kind === 'web' ? { id: service.id, kind: service.kind, joining: service.joins?.test(address.path) ?? false } : null;
}
/** For people to read. A newer laptop may know a service that this server does not. */
export const callName = (id: string): string => services.find((s) => s.id === id)?.name ?? 'Another service';
export const kindWords: Record<CallKind, string> = { meet: 'Google Meet', teams: 'Microsoft Teams', zoom: 'Zoom', other: 'Any other we know' };

// ---------- What the laptop tells home ----------

/** Which service and when, and nothing else: never an address, a title or a name. The same id comes again as `to` grows. */
export const CallSeen = z.object({ id: Id, service: Id, from: Instant, to: Instant }).refine((c) => Date.parse(c.from) <= Date.parse(c.to), 'A call cannot end before it starts');
export type CallSeen = z.infer<typeof CallSeen>;
/** The child pressed "Something on a call upset me". There is nothing more to it, on purpose: never add a place to say what. */
export const Tell = z.object({ id: Id, at: Instant });
export type Tell = z.infer<typeof Tell>;

const seen = z.object({ by: ShortText, at: Instant }).nullable();
/** seen: the parent who said they had seen it. */
export const CallView = z.object({ callId: Id, service: ShortText, from: Instant, to: Instant, seen });
export type CallView = z.infer<typeof CallView>;
export const TellView = z.object({ tellId: Id, at: Instant, seen });
export type TellView = z.infer<typeof TellView>;

// ---------- What a parent allows ----------

export const ClockTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time such as 16:30');
/** The clock on the wall at home. Includes from, excludes to. */
export const CallHours = z.union([z.literal('any'), z.literal('none'), z.object({ from: ClockTime, to: ClockTime }).refine((h) => h.from < h.to, 'It must end after it starts')]);
export type CallHours = z.infer<typeof CallHours>;
export const CallRules = z.object({ allowed: z.array(CallKind).max(callKinds.length), weekdays: CallHours, weekend: CallHours });
export type CallRules = z.infer<typeof CallRules>;

/** A call already going has this long to say goodbye once the time is up. */
export const goodbyeMs = 10 * 60_000;

const formatters = new Map<string, Intl.DateTimeFormat>();
/** Monday to Friday or not, and the time, at home. Never the laptop's own zone, which a child can change. */
function atHome(ms: number, timeZone: string): { weekend: boolean; time: string } {
  let formatter = formatters.get(timeZone);
  if (!formatter) formatters.set(timeZone, formatter = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }));
  const parts = Object.fromEntries(formatter.formatToParts(ms).map((p) => [p.type, p.value]));
  return { weekend: ['Sat', 'Sun'].includes(parts['weekday']!), time: `${parts['hour']!}:${parts['minute']!}` };
}
/** No rules means that no parent has limited anything. */
export function mayCall(rules: CallRules | null, kind: CallKind, ms: number, timeZone: string): boolean {
  if (rules === null) return true;
  if (!rules.allowed.includes(kind)) return false;
  const { weekend, time } = atHome(ms, timeZone);
  const hours = weekend ? rules.weekend : rules.weekdays;
  return typeof hours === 'string' ? hours === 'any' : hours.from <= time && time < hours.to;
}
/** The same rules in words, for a parent and a child alike. */
export function sayCallRules(rules: CallRules | null): string[] {
  if (rules === null) return ['Any call, at any time. Nobody has set a limit.'];
  if (rules.allowed.length === 0) return ['No calls on this laptop.'];
  const hours = (h: CallHours): string => (h === 'any' ? 'at any time' : h === 'none' ? 'no calls' : `${h.from} to ${h.to}`);
  const names = callKinds.filter((k) => rules.allowed.includes(k)).map((k) => (k === 'other' ? 'other calls' : kindWords[k]));
  return [`Allowed: ${names.join(', ')}.`, `Monday to Friday: ${hours(rules.weekdays)}.`, `Saturday and Sunday: ${hours(rules.weekend)}.`];
}
