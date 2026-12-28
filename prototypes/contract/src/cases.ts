import type { EngineInput, Verdict } from './engine.ts';
import { exampleHousehold } from './example.ts';
import { Policy, type Grant } from './policy.ts';

/**
 * Answers every engine must give. Run them all:
 *   for (const c of engineCases) test(c.name, () => expect(decide(c.input)).toMatchObject(c.expected));
 * recheckAt is left out because an early answer is legal: test it by stepping time.
 */
export type EngineCase = { name: string; input: EngineInput; expected: Partial<Verdict> };

const juniper = exampleHousehold.policies[0]!;
const rowan = exampleHousehold.policies[1]!;

const afterSchool = '2026-12-08T17:00:00Z'; // Tuesday in term, GMT
const input = (url: string, now = afterSchool, usedMinutes = 0, extra: Partial<EngineInput> = {}): EngineInput => ({
  policy: juniper, now, url, extraGrants: [], lock: null,
  leisureUsed: { localDate: now.slice(0, 10), seconds: usedMinutes * 60 },
  ...extra,
});
const id = (name: string) => ({ id: name, issuedAt: '2026-12-08T16:00:00Z' });
const between = { from: '2026-12-08T16:30:00Z', until: '2026-12-08T21:00:00Z' };
const fifteen: Grant = { ...id('g-time'), kind: 'time', localDate: '2026-12-08', minutes: 15 };
const late: Grant = { ...id('g-hours'), kind: 'hours', ...between };
const siteAs = (category: 'homework' | 'leisure', domain: string, path: string | null = null): Grant =>
  ({ ...id('g-site'), kind: 'site', match: { domain, path }, category, ...between });

const game = 'https://scratch.mit.edu/projects/1';
const homework = 'https://docs.google.com/document/d/1/edit';
const allow = (category: Verdict['category'], more: Partial<Verdict> = {}): Partial<Verdict> =>
  ({ outcome: 'allow', category, reason: null, charged: category === 'leisure', ...more });
const block = (category: Verdict['category'], reason: NonNullable<Verdict['reason']>, more: Partial<Verdict> = {}): Partial<Verdict> =>
  ({ outcome: 'block', category, reason, charged: false, ...more });

export const engineCases: readonly EngineCase[] = [
  // Homework and leisure on one account
  { name: 'homework is open and free', input: input(homework), expected: allow('homework', { leisureSecondsLeft: 3600 }) },
  { name: 'homework stays open when leisure is spent', input: input(homework, afterSchool, 60), expected: allow('homework', { leisureSecondsLeft: 0 }) },
  { name: 'leisure is open and charged', input: input(game, afterSchool, 20), expected: allow('leisure', { leisureSecondsLeft: 2400 }) },
  { name: 'leisure stops when spent', input: input(game, afterSchool, 60), expected: block('leisure', 'no-time-left', { leisureSecondsLeft: 0 }) },
  { name: 'overspend shows as none left', input: input(game, afterSchool, 75), expected: block('leisure', 'no-time-left', { leisureSecondsLeft: 0 }) },
  { name: 'always allowed late at night', input: input('https://library.example/', '2026-12-08T23:30:00Z', 60), expected: allow('always') },
  { name: 'yesterday\'s use is forgotten', input: { ...input(game), leisureUsed: { localDate: '2026-12-07', seconds: 3600 } }, expected: allow('leisure', { leisureSecondsLeft: 3600 }) },

  // Which rule
  { name: 'longer path wins: homework inside leisure', input: input('https://www.bbc.co.uk/bitesize/topics/x', afterSchool, 60), expected: allow('homework') },
  { name: 'path matches whole segments', input: input('https://www.bbc.co.uk/bitesizegames'), expected: allow('leisure') },
  { name: 'longer path wins: blocked inside leisure', input: input('https://www.youtube.com/shorts/abc'), expected: block('blocked', 'blocked') },
  { name: 'percent-encoding does not dodge a rule', input: input('https://www.youtube.com/%73horts/abc'), expected: block('blocked', 'blocked') },
  { name: 'a doubled slash does not dodge a rule', input: input('https://www.youtube.com//shorts//abc'), expected: block('blocked', 'blocked') },
  { name: 'longer domain wins', input: input('https://docs.google.com/'), expected: allow('homework') },
  { name: 'look-alike domain does not match', input: input('https://notscratch.mit.edu.example/'), expected: block('ask', 'ask') },
  { name: 'unlisted site gets the default', input: input('https://unlisted.example/'), expected: block('ask', 'ask') },
  { name: 'data: page gets the default', input: input('data:text/html,hello'), expected: block('ask', 'ask') },
  { name: 'browser page is left alone', input: input('chrome://settings/'), expected: allow('system') },

  // Hours and days
  { name: 'window opens on the minute', input: input(game, '2026-12-08T16:00:00Z'), expected: allow('leisure') },
  { name: 'window closes on the minute', input: input(game, '2026-12-08T19:30:00Z'), expected: block('leisure', 'outside-hours', { leisureSecondsLeft: 3600 }) },
  { name: 'closed hours are the reason even with no time left', input: input(game, '2026-12-08T20:00:00Z', 60), expected: block('leisure', 'outside-hours') },
  { name: 'homework has its own hours', input: input(homework, '2026-12-08T19:00:00Z', 0, { policy: rowan }), expected: block('homework', 'outside-hours') },
  { name: 'holiday beats weekday', input: input(game, '2026-12-22T10:00:00Z'), expected: allow('leisure', { leisureSecondsLeft: 9000 }) },
  { name: 'last holiday day counts', input: input(game, '2027-01-04T10:00:00Z'), expected: allow('leisure') },
  { name: 'day after the holiday is a school day', input: input(game, '2027-01-05T10:00:00Z'), expected: block('leisure', 'outside-hours') },
  { name: 'screen-free day still has homework', input: input(homework, '2027-02-14T10:00:00Z'), expected: allow('homework', { leisureSecondsLeft: 0 }) },
  { name: 'summer time: 16:30 local is 15:30 UTC', input: input(game, '2027-06-08T15:30:00Z'), expected: allow('leisure') },
  { name: 'summer time: the local day starts at 23:00 UTC', input: { ...input(game, '2027-06-07T23:30:00Z'), leisureUsed: { localDate: '2027-06-07', seconds: 3600 } }, expected: block('leisure', 'outside-hours', { leisureSecondsLeft: 3600 }) },

  // Grants
  { name: 'time grant adds minutes', input: input(game, afterSchool, 60, { extraGrants: [fifteen] }), expected: allow('leisure', { leisureSecondsLeft: 900 }) },
  { name: 'same grant by policy and command counts once', input: input(game, afterSchool, 60, { policy: Policy.parse({ ...juniper, grants: [fifteen] }), extraGrants: [fifteen] }), expected: allow('leisure', { leisureSecondsLeft: 900 }) },
  { name: 'time grant is for its own day', input: input(game, '2026-12-09T17:00:00Z', 60, { extraGrants: [fifteen] }), expected: block('leisure', 'no-time-left') },
  { name: 'time grant does not open closed hours', input: input(game, '2026-12-08T20:00:00Z', 60, { extraGrants: [fifteen] }), expected: block('leisure', 'outside-hours', { leisureSecondsLeft: 900 }) },
  { name: 'hours grant opens closed hours', input: input(game, '2026-12-08T20:00:00Z', 30, { extraGrants: [late] }), expected: allow('leisure', { leisureSecondsLeft: 1800 }) },
  { name: 'hours grant adds no minutes', input: input(game, '2026-12-08T20:00:00Z', 60, { extraGrants: [late] }), expected: block('leisure', 'no-time-left') },
  { name: 'site grant opens an unlisted site as homework', input: input('https://unlisted.example/a', afterSchool, 60, { extraGrants: [siteAs('homework', 'unlisted.example')] }), expected: allow('homework') },
  { name: 'site grant as leisure is charged', input: input('https://unlisted.example/a', afterSchool, 0, { extraGrants: [siteAs('leisure', 'unlisted.example')] }), expected: allow('leisure') },
  { name: 'site grant beats a more specific rule', input: input('https://www.youtube.com/shorts/abc', afterSchool, 60, { extraGrants: [siteAs('homework', 'youtube.com')] }), expected: allow('homework') },
  { name: 'site grant ends on time', input: input('https://unlisted.example/a', '2026-12-08T21:00:00Z', 0, { extraGrants: [siteAs('homework', 'unlisted.example')] }), expected: block('ask', 'ask') },

  // Lock and help sites
  { name: 'lock stops homework too', input: input(homework, afterSchool, 0, { lock: { until: null } }), expected: block('homework', 'locked') },
  { name: 'lock ends on time', input: input(homework, afterSchool, 0, { lock: { until: afterSchool } }), expected: allow('homework') },
  { name: 'help site opens when locked', input: input('https://www.childline.org.uk/get-support/', '2026-12-08T23:30:00Z', 60, { lock: { until: null } }), expected: allow('confidential') },
  { name: 'help site beats a rule that blocks it', input: input('https://www.childline.org.uk/', afterSchool, 0, { policy: Policy.parse({ ...juniper, rules: [...juniper.rules, { id: 'oops', match: { domain: 'childline.org.uk', path: null }, category: 'blocked' }] }) }), expected: allow('confidential') },
];
