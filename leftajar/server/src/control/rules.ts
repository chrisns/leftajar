import {
  addDays, ApiError, builtInSites, closest, RulesDraft, whatIsWrongWith, type Input, type Rules, type SiteRule,
} from '@leftajar/contract';
import { close, dayNow, isSame, open, parent, type ControlCore } from './shared.ts';
import { all, get, run, transaction } from '../db.ts';
import { childNamed } from '../laptops.ts';
import { iso, record } from '../core.ts';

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
/** null: none had started by then, and then nothing is timed or stopped. */
export function rulesOn(core: ControlCore, childId: string, day: string): Rules | null {
  const row = rowOn(core, childId, day);
  return row ? readRow(core, row) : null;
}
/** What a laptop should hold: today's, and the newest if that starts later. */
export function rulesToHold(core: ControlCore, childId: string): Rules[] {
  const rows = [rowOn(core, childId, dayNow(core)), newestRow(core, childId)].filter((r) => r !== undefined);
  return rows.filter((r, i) => rows.findIndex((other) => other.version === r.version) === i).map((r) => readRow(core, r));
}

export function saveRules(core: ControlCore, by: string, { childId, basedOn, from, draft }: Input<'saveRules'>): Rules {
  childNamed(core, childId);
  mustBeRight(core, draft);
  return transaction(core.db, () => {
    const startsOn = from === 'today' ? dayNow(core) : addDays(dayNow(core), 1);
    const newest = newestRow(core, childId);
    if ((newest?.version ?? 0) !== basedOn) {
      // The first reply may have been lost on its way to the phone.
      const again = newest?.saved_by === by && newest.based_on === basedOn && newest.starts_on === startsOn && isSame(draftOf(core, newest), draft);
      if (again) return readRow(core, newest);
      throw new ApiError('conflict', 'Somebody has changed the rules since you opened them');
    }
    return add(core, by, childId, basedOn, startsOn, draft, newest && draftOf(core, newest));
  });
}

/** Call inside a transaction. "Always", said to a child who asked for a site: in the rules for today, and in tomorrow's if they wait. */
export function addSite(core: ControlCore, by: string, childId: string, site: SiteRule, askedFor: string): void {
  const newest = newestRow(core, childId);
  if (!newest) throw noRules();
  const today = rowOn(core, childId, dayNow(core));
  for (const row of today && today.version !== newest.version ? [today, newest] : [newest]) {
    const before = draftOf(core, row);
    const draft = { ...before, sites: [...before.sites.filter((s) => s.domain !== site.domain || s.path !== site.path), site] };
    mustBeRight(core, draft);
    if (closest([...builtInSites, ...draft.sites], askedFor) !== site) throw new ApiError('bad-request', 'Another rule would still shut the page they asked for');
    // From today and not from when they first began: days that are over keep the rules they had.
    add(core, by, childId, newest.version, row.starts_on > dayNow(core) ? row.starts_on : dayNow(core), draft, before);
  }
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

/** For the record, so it names no site and no day off. The rules themselves are kept beside it, sealed. */
export function whatChanged(before: RulesDraft, after: RulesDraft): string {
  const { sites: sitesBefore, calendar: calendarBefore, ...restBefore } = before;
  const { sites, calendar, ...rest } = after;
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
    ...(isSame(calendarBefore, calendar) ? [] : ['the calendar']),
  ].join(', ') || 'nothing changed';
}
function leaves(value: object, path = ''): [string, string][] {
  return Object.entries(value).flatMap(([key, inner]: [string, unknown]): [string, string][] =>
    (typeof inner === 'object' && inner !== null && !Array.isArray(inner) ? leaves(inner, path + key + '.') : [[path + key, String(inner)]]));
}

/** Versions in the record's days, and any a laptop should still hold. */
export function cleanRules(core: ControlCore, savedBefore: number): void {
  for (const { child_id: childId } of all<{ child_id: string }>(core.db, 'SELECT DISTINCT child_id FROM rules')) {
    const [today, newest] = [rowOn(core, childId, dayNow(core)), newestRow(core, childId)];
    run(core.db, 'DELETE FROM rules WHERE child_id = ? AND saved_at <= ? AND version NOT IN (?, ?)', childId, savedBefore, today?.version ?? 0, newest?.version ?? 0);
  }
}
