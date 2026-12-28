import * as z from 'zod';
import { Id, Instant, LocalDate, PersonName } from '#contract';

/**
 * What the page asks for first: who am I, which children, which days have pictures. The contract has no call for this yet.
 */
export const Household = z.strictObject({
  me: z.discriminatedUnion('role', [
    z.strictObject({ role: z.literal('parent'), name: PersonName }),
    z.strictObject({ role: z.literal('child'), childId: Id }),
  ]),
  children: z.array(z.strictObject({ id: Id, name: PersonName, reader: z.enum(['older', 'younger']) })).min(1),
  /** What the children call their parents: "Mum or Dad". */
  grown: PersonName,
  days: z.array(LocalDate).min(1),
  now: Instant,
});
export type Household = z.infer<typeof Household>;
export type Child = Household['children'][number];
