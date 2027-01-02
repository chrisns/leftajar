import * as z from 'zod';
import { Count, Instant, LocalDate, ShortText } from './primitives.ts';
import { SiteKind, type Site } from './sites.ts';

/**
 * Android apps on a Chromebook. The extension keeps the rules, the hours and the one count of minutes. The guard app (guard-app/) says which
 * apps are open and covers those that have no time. Here is what an app is called and what a parent may say about it.
 */

/** Android's own name for an app, such as com.example.chess. */
export const AppId = z.string().max(120).regex(/^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/, 'Not the name of an app');
export const AppKind = SiteKind.extract(['school', 'just-play', 'ask', 'closed']);
export type AppKind = z.infer<typeof AppKind>;
export const AppRule = z.object({
  app: AppId,
  /** As the laptop showed it when a parent chose. */
  name: ShortText,
  kind: AppKind,
  /** The most of this one app in a day, on each laptop, as well as what the kind says. null: no limit of its own. */
  minutes: z.number().int().min(0).max(1440).nullable(),
});
export type AppRule = z.infer<typeof AppRule>;

/**
 * An app is judged, asked for and opened as an address that no website can have: .invalid never resolves. So fun time, bedtime, "Stop fun",
 * asks and codes are the ones a site has, and no laptop has to learn a new kind of order. One label, because a rule for a site covers what is
 * under it, and com.example must not cover com.example.game. "-" is in no app's name, so this can always be turned back.
 */
const end = '.android-app.invalid';
export const appDomain = (app: string): string => app.replace(/[._A-Z]/g, (c) => (c === '.' ? '-0' : c === '_' ? '-1' : '-2' + c.toLowerCase())) + end;
export const appUrl = (app: string): string => `https://${appDomain(app)}/`;
export const appSite = (app: string): Site => ({ domain: appDomain(app), path: null });
/** null for a website. */
export function appIn(domain: string): string | null {
  if (!domain.endsWith(end)) return null;
  const app = domain.slice(0, -end.length).replace(/-(0|1|2([a-z]))/g, (_, code: string, big?: string) => (big ? big.toUpperCase() : code === '0' ? '.' : '_'));
  return AppId.safeParse(app).success && appDomain(app) === domain ? app : null;
}
export const appNamed = (apps: readonly Pick<AppRule, 'app' | 'name'>[] | undefined, app: string): string => apps?.find((a) => a.app === app)?.name ?? app;

/** Shut until a parent says yes, unless they have put it on the list: from here a child could stop the guard, or add and take away apps. */
export const askFirstApps: readonly string[] = ['com.android.settings', 'com.android.vending', 'com.google.android.packageinstaller', 'com.android.packageinstaller'];

/**
 * The apps that may be pictured, and no others. Only one in which nobody can call, talk or write to anybody: a picture of a call shows other
 * people's children in their homes. The guard app has the same list of its own (Eyes.java), so a fault in one of us pictures nothing more.
 */
export const picturedApps: readonly string[] = ['org.videolan.vlc'];

/** What a laptop says of its apps. The whole of it each time. Nothing of what is in an app. */
export const LaptopApps = z.object({
  /** away: nothing is heard from it. cannot-see: a permission it needs has been taken away. off: a parent has turned it off for this laptop, and nothing more is known of its apps. */
  guard: z.enum(['on', 'away', 'cannot-see', 'off']),
  version: ShortText.nullable(),
  apps: z.array(z.object({ app: AppId, name: ShortText })).max(500),
  /** In use, by day of play. Kept for a week. */
  used: z.array(z.object({ day: LocalDate, app: AppId, seconds: Count })).max(2000),
});
export type LaptopApps = z.infer<typeof LaptopApps>;
export const LaptopAppsSeen = LaptopApps.extend({ at: Instant });
export type LaptopAppsSeen = z.infer<typeof LaptopAppsSeen>;
