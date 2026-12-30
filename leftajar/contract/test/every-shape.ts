import { readFileSync } from 'node:fs';
import type * as z from 'zod';

/** Tried at every string and number. Those a schema takes are used, so one that is made looser is found out. Two moments, because a gap must end after it starts. */
const strings = [
  '2026-12-08T17:00:00Z', '2026-12-08T17:05:00Z', '2026-12-08', '0.1.0', 'castles_1-A', '16:00', '18:00', 'https://docs.example/document/d/castles/edit',
  '', ' ', 'two words', 'Zoë 🏰', 'x'.repeat(31), 'x'.repeat(32), 'x'.repeat(64), 'x'.repeat(65), 'x'.repeat(300), 'x'.repeat(301),
  'maths.example', '/games', 'Europe/London', '2026-12-08T17:00:00+01:00', '2026-12-08T17:00', '0', '1.2.3.4', '1.2.3.4.5', '70000', '1.0-beta', 'data:text/plain,x', 'https://docs.example/find?q=castles',
  'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ',
];
const numbers = [0, 1, 7, 1366, -1, -1366, 0.5, 1e9];

/** Rules and claims hold together in more ways than one change can reach. Those start from one in the newest sample. */
const within = (value: unknown): object[] => (value !== null && typeof value === 'object' ? [value, ...Object.values(value).flatMap(within)] : []);
const wholes = within(JSON.parse(readFileSync(new URL('./wire/0.2.0.json', import.meta.url), 'utf8')));

/**
 * Examples of everything a schema allows, changing one thing at a time: each choice, null where null is allowed, and with
 * and without each optional field. The first is a plain one. Throws rather than leave out something it does not know.
 */
export function everyShape(schema: z.ZodType): unknown[] {
  const inside = (inner: z.core.$ZodType): unknown[] => everyShape(inner as z.ZodType);
  const allowed = (values: unknown[]): unknown[] => values.filter((value) => schema.safeParse(value).success);
  const { def } = (schema as unknown as z.core.$ZodTypes)._zod;
  const found = ((): unknown[] => {
    switch (def.type) {
      case 'string': return allowed(strings);
      case 'number': return allowed(numbers);
      case 'boolean': return [true, false];
      case 'literal': return [...def.values];
      case 'enum': return Object.values(def.entries);
      case 'nullable': return [...inside(def.innerType), null];
      // Changed as it is read. What is sent is what goes in.
      case 'pipe': return inside(def.in);
      case 'catch': return inside(def.innerType);
      case 'optional': return [...inside(def.innerType), undefined];
      case 'union': return def.options.flatMap(inside);
      case 'array': {
        const items = inside(def.element);
        return allowed([...items.map((item) => [item]), [], items]);
      }
      case 'object': {
        const fields = Object.entries(def.shape).map(([name, inner]) => [name, inside(inner)] as const);
        const changes = (from: object): object[] => fields.flatMap(([name, values]) => values.map((value) => ({ ...from, [name]: value })));
        const first = Object.fromEntries(fields.map(([name, values]) => [name, values[0]]));
        // The first may break a rule about two fields together, such as a gap that ends as it starts.
        const plain = [first, ...changes(first), ...wholes].find((value) => schema.safeParse(value).success);
        return plain ? [plain, ...allowed(changes(plain))] : [];
      }
      default: throw new Error(`everyShape() does not know '${def.type}' yet. Add it.`);
    }
  })();
  if (found.length === 0) throw new Error(`everyShape() has no example of this ${def.type}. Add one to its lists.`);
  return found;
}
