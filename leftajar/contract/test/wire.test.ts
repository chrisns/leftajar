import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import * as z from 'zod';
import { isNewer, limits, limitsKnown, newLimits, notKnown, routes, type RouteName, type Rules } from '../src/index.ts';
import { everyShape } from './every-shape.ts';

/**
 * What each released version of the extension sends, and what it must be able to read. Laptops update late, so a new
 * server meets old ones. Never edit a file here after its release. A new version needs its own only if a call
 * changed, and then two: <version>.json for what goes over the wire and <version>.schemas.ts for how it reads each reply.
 */
type Wire = { shape: string; laptopSends: Record<string, unknown>; serverReplies: Record<string, unknown> };
const directory = new URL('wire/', import.meta.url);
const oldestFirst = readdirSync(directory).filter((file) => file.endsWith('.json')).sort((a, b) => (isNewer(a.replace('.json', ''), b.replace('.json', '')) ? 1 : -1));
const versions = oldestFirst.map((file) => ({ file, wire: JSON.parse(readFileSync(new URL(file, directory), 'utf8')) as Wire }));
const known = (name: string) => routes[name as RouteName];

/** The same thing with a field nobody has thought of yet in every object. */
const fromTheFuture = (value: unknown): unknown =>
  Array.isArray(value) ? value.map(fromTheFuture)
    : value !== null && typeof value === 'object'
      ? { ...Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, fromTheFuture(inner)])), inventedLater: { deep: true } }
      : value;

const fromLaptop = Object.entries(routes).filter(([name, r]) => r.caller === 'laptop' || name === 'pair').map(([name]) => name).sort();

/**
 * A fingerprint of every laptop call and its reply, whatever order the fields are written in. Of a rule written as code
 * (refine) it sees only that there is one, not what it says. A new version of Zod may change it too.
 */
function shapeOf(calls: string[]): string {
  const asSent = (schema: z.ZodType) => z.toJSONSchema(schema, {
    io: 'input',
    override: ({ zodSchema, jsonSchema }) => { jsonSchema.rules = zodSchema._zod.def.checks?.filter((c) => c._zod.def.check === 'custom').length; },
  });
  const inOrder = (key: string, value: unknown): unknown =>
    Array.isArray(value) ? (key === 'required' ? [...value].sort() : value)
      : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1))) : value;
  const all = calls.map((name) => [name, asSent(known(name).input), asSent(known(name).output)]);
  return createHash('sha256').update(JSON.stringify([limits, all], inOrder)).digest('hex').slice(0, 16);
}

test('the newest sample was made for the calls as they are now', () => {
  const { file, wire } = versions.at(-1)!;
  const shape = shapeOf(fromLaptop);
  expect(wire.shape, `What a laptop sends or reads has changed since wire/${file}. If that version has been released, copy it and its .schemas.ts for the next version and change those. If not, change these. Bring its samples up to date, then set its "shape" to "${shape}"`).toBe(shape);
});

test('every laptop call is in the newest sample', () => {
  const latest = versions.at(-1)!.wire;
  expect(Object.keys(latest.laptopSends).sort()).toEqual(fromLaptop);
  expect(Object.keys(latest.serverReplies).sort()).toEqual(fromLaptop);
});

test.each(versions)('$file: today\'s server understands it', ({ wire }) => {
  for (const [name, sent] of Object.entries(wire.laptopSends)) expect(known(name).input.parse(sent), name).toMatchObject(sent as object);
});

test.each(versions)('$file: a reply with new fields can still be read, and they are dropped', ({ wire }) => {
  for (const [name, reply] of Object.entries(wire.serverReplies)) expect(known(name).output.parse(fromTheFuture(reply)), name).toEqual(reply);
  for (const [name, sent] of Object.entries(wire.laptopSends)) expect(known(name).input.parse(fromTheFuture(sent)), name).toEqual(known(name).input.parse(sent));
});

/** Parsing the old reply with today's schema, as above, cannot show this. It is the old laptop that has to read the new reply. */
test.each(versions)('$file: that version can read every reply today\'s server may send', async ({ file, wire }) => {
  const version = file.replace('.json', '');
  const { replies } = await import(`./wire/${version}.schemas.ts`) as { replies: Record<string, z.ZodType> };
  expect(Object.keys(replies).sort()).toEqual(Object.keys(wire.serverReplies).sort());
  for (const [name, asRead] of Object.entries(replies)) {
    expect(asRead.parse(wire.serverReplies[name]), name).toEqual(wire.serverReplies[name]);
    for (const reply of everyShape(known(name).output)) {
      const sent: unknown = JSON.parse(JSON.stringify(reply));
      const read = asRead.safeParse(fromTheFuture(sent));
      if (!read.success) throw new Error(`${version} cannot read this ${name} reply: ${JSON.stringify(read.error.issues)}\n${JSON.stringify(sent).slice(0, 2000)}`);
    }
  }
});

/**
 * What that version reads without a word lost. A field it has never heard of is dropped in silence, and then a parent believes in a limit
 * that nobody keeps. Home may only send such rules to a laptop that says it knows the new limit: see src/new-limits.ts.
 */
const readsRules = versions.filter(({ wire }) => 'myRules' in wire.serverReplies);
test.each(readsRules)('$file: rules it would not keep in full are held back from it', async ({ file, wire }) => {
  const { replies } = await import(`./wire/${file.replace('.json', '')}.schemas.ts`) as { replies: Record<string, z.ZodType> };
  const { knows } = wire.laptopSends['checkIn'] as { knows?: string[] };
  for (const reply of everyShape(known('myRules').output) as { rules: Rules[] }[]) for (const rules of reply.rules) {
    const sent: unknown = JSON.parse(JSON.stringify(rules));
    const read = replies['myRules']!.safeParse({ rules: [sent] });
    const whole = read.success && JSON.stringify(inOrder((read.data as { rules: unknown[] }).rules[0])) === JSON.stringify(inOrder(sent));
    if (!whole && notKnown(rules, knows).length === 0) throw new Error(`${file.replace('.json', '')} would not keep all of these rules, and nothing in src/new-limits.ts says so. Add the new limit there.\n${JSON.stringify(sent).slice(0, 2000)}`);
  }
});
const inOrder = (value: unknown): unknown => (Array.isArray(value) ? value.map(inOrder)
  : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, inOrder(v)])) : value);

test('this version says that it knows every new limit, and the newest sample says the same', () => {
  expect(new Set(limitsKnown()).size).toBe(newLimits.length);
  expect((versions.at(-1)!.wire.laptopSends['checkIn'] as { knows?: string[] }).knows).toEqual(limitsKnown());
});

test('no laptop call can say whose it is, and no parent call can say who pressed', () => {
  const keys = (name: string): string[] => Object.keys((known(name).input as unknown as { shape?: object }).shape ?? {});
  for (const [name, { caller }] of Object.entries(routes)) {
    expect({ name, bad: keys(name).filter((k) => (caller === 'laptop' ? ['childId', 'deviceId', 'by'] : ['by']).includes(k)) }).toEqual({ name, bad: [] });
  }
});
