import {
  addDays, ApiError, appIn, AppRule, builtInSites, closest, firstToKnowUnlisted, isNewer, newLimits, notKnown, playDay, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
} from '@leftajar/contract';
import { close, dayNow, isSame, open, parent, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { childNamed, laptopsOf } from '../laptops.ts';
import { iso, keptSince, record } from '../core.ts';

type Row = { child_id: string; version: number; based_on: number; starts_on: string; saved_by: string; saved_at: number; sealed: Uint8Array };
/** No parent will save a thousand million times. A fault that reports more must not use up the numbers. */
const highestBelieved = 1_000_000_000;

const about = (childId: string, version: number): string => `rules:${childId}:${version}`;
const draftOf = (core: ControlCore, row: Row): RulesDraft => open<RulesDraft>(core, row.sealed, about(row.child_id, row.version));
const readRow = (core: ControlCore, row: Row): Rules => ({
  ...draftOf(core, row), childId: row.child_id, version: row.version, startsOn: row.starts_on, savedBy: row.saved_by, savedAt: iso(row.saved_at),
});
const newestRow = (core: ControlCore, childId: string): Row | undefined =>
  get<Row>(core.db, 'SELECT * FROM rules WHERE child_id = ? ORDER BY version DESC LIMIT 1', childId);
const rowOn = (core: ControlCore, childId: string, day: string): Row | undefined =>
  get<Row>(core.db, 'SELECT * FROM rules WHERE child_id = ? AND starts_on <= ? ORDER BY version DESC LIMIT 1', childId, day);

/** Does not open them, so rules that cannot be read never stop an order. 0 for none. */
export const newestVersion = (core: ControlCore, childId: string): number => newestRow(core, childId)?.version ?? 0;
/**
 * What one laptop may be sent of these rows, newest first: null if it knows none of them. See new-limits.ts in the contract. Opened only for a
 * laptop that is behind, and one that cannot be opened counts as known, so that no fault in stored rules stops an order.
 */
export type Reader = { knows?: readonly string[] | undefined };
const missing = (core: ControlCore, row: Row, { knows }: Reader): string[] => {
  if (newLimits.every((l) => knows?.includes(l.id))) return [];
  try { return notKnown(draftOf(core, row), knows).map((l) => l.words); } catch { return []; }
};
function newestFor(core: ControlCore, childId: string, day: string | null, reader: Reader | null): Row | undefined {
  const newest = day === null ? newestRow(core, childId) : rowOn(core, childId, day);
  if (!newest || !reader || missing(core, newest, reader).length === 0) return newest;
  return all<Row>(core.db, 'SELECT * FROM rules WHERE child_id = ? AND version < ? AND starts_on <= ? ORDER BY version DESC', childId, newest.version, day ?? '9999-12-31')
    .find((row) => missing(core, row, reader).length === 0);
}
/** Why a laptop is not sent the newest, for its parents, or null if it is. */
export function heldBack(core: ControlCore, childId: string, reader: Reader): string | null {
  const newest = newestRow(core, childId);
  const words = newest ? missing(core, newest, reader) : [];
  return words.length > 0 ? `it must update first, to know about ${words.join(' and ')}`.slice(0, 300) : null;
}
/**
 * The number to tell a laptop that holds `held`. It fetches only what is higher. If it holds more than our newest, this server
 * was put back from an old copy: then any higher number makes it fetch, and it goes on with ours. Nothing is renumbered, so a faulty
 * laptop cannot use the numbers up. The next save is held + 1, and must not be the number of rules it has just refused.
 */
export function versionToTell(core: ControlCore, childId: string, held: number, reader: Reader): number {
  const newest = newestFor(core, childId, null, reader)?.version ?? 0;
  return newest > 0 && held > newest && held < highestBelieved ? held + newest + 1 : newest;
}
/** null: none had started by then, and then nothing is timed or stopped. */
export function rulesOn(core: ControlCore, childId: string, day: string): Rules | null {
  const row = rowOn(core, childId, day);
  return row ? readRow(core, row) : null;
}
/** What a laptop should hold: today's, and the newest if that starts later. For a parent (no reader), whatever any laptop knows. */
export function rulesToHold(core: ControlCore, childId: string, reader: Reader | null = null): Rules[] {
  const rows = [newestFor(core, childId, dayNow(core), reader), newestFor(core, childId, null, reader)].filter((r) => r !== undefined);
  return rows.filter((r, i) => rows.findIndex((other) => other.version === r.version) === i).map((r) => readRow(core, r));
}

export function saveRules(core: ControlCore, by: string, { childId, basedOn, from, draft, tomorrow }: Input<'saveRules'>): Rules {
  childNamed(core, childId);
  mustBeRight(core, draft);
  if (tomorrow) mustBeRight(core, tomorrow);
  if (tomorrow && from !== 'today') throw new ApiError('bad-request', 'Two sets of rules are only for today and tomorrow');
  return transaction(core.db, () => {
    const [today, next] = [dayNow(core), addDays(dayNow(core), 1)];
    const startsOn = from === 'today' ? today : next;
    const inForce = tomorrow && rowOn(core, childId, today);
    const newest = newestRow(core, childId);
    if ((newest?.version ?? 0) !== basedOn) {
      // The first reply may have been lost on its way to the phone.
      const isMine = (row: Row | undefined, on: string, saved: RulesDraft): boolean =>
        row?.saved_by === by && row.based_on === basedOn && row.starts_on === on && isSame(draftOf(core, row), saved);
      const again = tomorrow ? isMine(inForce, today, draft) && isMine(newest, next, tomorrow) : isMine(newest, startsOn, draft);
      if (newest && again) return readRow(core, newest);
      throw new ApiError('conflict', 'Somebody has changed the rules since you opened them');
    }
    const before = newest && draftOf(core, newest);
    if (!tomorrow) { mustBeKnown(core, childId, draft, before); return add(core, by, childId, basedOn, startsOn, draft, before); }
    // A page left open while the day turned: what waited has begun, and its "today" is yesterday's.
    if (!inForce || inForce.version === newest?.version) throw new ApiError('conflict', 'Nothing waits for tomorrow any more');
    const inForceNow = draftOf(core, inForce);
    mustBeKnown(core, childId, draft, inForceNow);
    mustBeKnown(core, childId, tomorrow, before);
    add(core, by, childId, basedOn, today, draft, inForceNow);
    return add(core, by, childId, basedOn, next, tomorrow, before);
  });
}

/** Call inside a transaction. "Always", said to a child who asked for a site: in the rules for today, and in tomorrow's if they wait. */
export function addSite(core: ControlCore, by: string, childId: string, site: SiteRule, askedFor: string, name: string | null = null): void {
  const app = appIn(site.domain);
  const newest = newestRow(core, childId);
  if (!newest) throw noRules();
  const today = rowOn(core, childId, dayNow(core));
  for (const row of today && today.version !== newest.version ? [today, newest] : [newest]) {
    const before = draftOf(core, row);
    const draft = app === null ? { ...before, sites: [...before.sites.filter((s) => s.domain !== site.domain || s.path !== site.path), site] } : withApp(before, app, site.kind, name);
    mustBeRight(core, draft);
    if (app === null && closest([...builtInSites, ...draft.sites], askedFor) !== site) throw new ApiError('bad-request', 'Another rule would still shut the page they asked for');
    // From today and not from when they first began: days that are over keep the rules they had.
    add(core, by, childId, newest.version, row.starts_on > dayNow(core) ? row.starts_on : dayNow(core), draft, before);
  }
}

/** An app has a list of its own, where it may have minutes too. */
function withApp(before: RulesDraft, app: string, kind: SiteRule['kind'], name: string | null): RulesDraft {
  const had = before.apps?.find((a) => a.app === app);
  const rule = AppRule.safeParse({ app, name: had?.name ?? (name || app), kind, minutes: had?.minutes ?? null });
  if (!rule.success) throw new ApiError('bad-request', 'An app is for school, or fun, or shut');
  return { ...before, apps: [...(before.apps ?? []).filter((a) => a.app !== app), rule.data] };
}

/** May this site be opened for a while? The same check as for rules, so that no order can charge for homework or name a help site. */
export function mustBeOpenable(core: ControlCore, rules: Rules, site: SiteRule): void {
  mustBeRight(core, { ...rules, sites: [...rules.sites.filter((s) => s.domain !== site.domain || s.path !== site.path), site] });
}
export const noRules = (): ApiError => new ApiError('conflict', 'There are no rules yet for today, so nothing is timed or shut. Save some first');

function mustBeRight(core: ControlCore, draft: RulesDraft): void {
  const { timeZone } = core.household;
  const checked = RulesDraft.safeParse(draft);
  const wrong = !checked.success ? checked.error.issues[0]?.message ?? 'Not rules'
    : draft.timeZone !== timeZone ? `The time zone must be the household's, ${timeZone}` : whatIsWrongWith(draft);
  if (wrong) throw new ApiError('bad-request', wrong);
}
/** Only the choice itself waits for the laptops. A laptop that joins later with an old version stops no other save. */
function mustBeKnown(core: ControlCore, childId: string, draft: RulesDraft, before: RulesDraft | undefined): void {
  if (draft.unlistedAfter === undefined || draft.unlistedAfter === before?.unlistedAfter) return;
  const old = laptopsOf(core, childId).filter((l) => l.removed_at === null && isNewer(firstToKnowUnlisted, l.version)).map((l) => l.name);
  if (old.length > 0) throw new ApiError('bad-request', `${old.join(' and ')} ${old.length > 1 ? 'are' : 'is'} too old to know what becomes of sites on no list. It must update first`);
}

function add(core: ControlCore, by: string, childId: string, basedOn: number, startsOn: string, draft: RulesDraft, before: RulesDraft | undefined): Rules {
  // After a restored backup a laptop may hold newer rules than we do. Ours must still be the higher, or it would never take them.
  const { held } = get<{ held: number | null }>(core.db,
    'SELECT MAX(rules_version) AS held FROM check_ins JOIN laptops ON laptops.id = laptop_id WHERE child_id = ? AND rules_version < ?', childId, highestBelieved)!;
  const version = Math.max(newestVersion(core, childId), held ?? 0) + 1;
  run(core.db, 'INSERT INTO rules (child_id, version, based_on, starts_on, saved_by, saved_at, sealed) VALUES (?, ?, ?, ?, ?, ?, ?)',
    childId, version, basedOn, startsOn, by, core.now(), close(core, draft, about(childId, version)));
  record(core, parent(by), 'saved-rules', childId, `version ${version} from ${startsOn}: ${before ? whatChanged(before, draft) : 'the first'}`);
  return { ...draft, childId, version, startsOn, savedBy: by, savedAt: iso(core.now()) };
}

/** For the record, so it names no site, no app and no day off. The rules themselves are kept beside it, sealed. */
export function whatChanged(before: RulesDraft, after: RulesDraft): string {
  const { sites: sitesBefore, calendar: calendarBefore, apps: appsBefore = [], ...restBefore } = before;
  const { sites, calendar, apps = [], ...rest } = after;
  const [old, now] = [new Map(leaves(restBefore)), new Map(leaves(rest))];
  const changed = [...now].filter(([key, value]) => old.get(key) !== value).map(([key, value]) => `${key} ${old.get(key) ?? 'none'} > ${value}`);
  const kinds = (list: readonly SiteRule[]) => new Map(list.map((s) => [s.domain + (s.path ?? ''), s.kind]));
  const [had, has] = [kinds(sitesBefore), kinds(sites)];
  const count = (what: string, n: number): string[] => (n > 0 ? [`${n} ${n === 1 ? 'site' : 'sites'} ${what}`] : []);
  return [
    ...changed,
    ...count('added', [...has.keys()].filter((k) => !had.has(k)).length),
    ...count('removed', [...had.keys()].filter((k) => !has.has(k)).length),
    ...count('changed', [...has].filter(([k, kind]) => had.has(k) && had.get(k) !== kind).length),
    ...(isSame(appsBefore, apps) ? [] : ['the Android apps']),
    ...(isSame(calendarBefore, calendar) ? [] : ['the calendar']),
  ].join(', ') || 'nothing changed';
}
function leaves(value: object, path = ''): [string, string][] {
  return Object.entries(value).flatMap(([key, inner]: [string, unknown]): [string, string][] =>
    (typeof inner === 'object' && inner !== null && !Array.isArray(inner) ? leaves(inner, path + key + '.') : [[path + key, String(inner)]]));
}

/** Keeps the versions in the record's days, the one in force on the oldest day still held, and all later ones: a laptop's are among them. */
export function cleanRules(core: ControlCore, savedBefore: number): void {
  for (const { child_id: childId } of all<{ child_id: string }>(core.db, 'SELECT DISTINCT child_id FROM rules')) {
    const oldest = rowOn(core, childId, playDay(iso(keptSince(core)), core.household.timeZone));
    run(core.db, 'DELETE FROM rules WHERE child_id = ? AND saved_at <= ? AND version < ?', childId, savedBefore, oldest?.version ?? 0);
  }
}
