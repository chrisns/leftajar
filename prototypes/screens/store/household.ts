import { CaptureRules, FamilyChoices, Id, Instant, PersonName, suggestedChoices } from '#contract';
import * as z from 'zod';

/** Who lives here and what they chose: a file the parents edit. Read at start-up, so a change needs a restart. */
export const Household = z.strictObject({
  timeZone: z.string().refine((zone) => { try { new Intl.DateTimeFormat('en', { timeZone: zone }); return true; } catch { return false; } }, 'Unknown time zone'),
  choices: FamilyChoices.default(suggestedChoices),
  parents: z.array(PersonName).min(1),
  /** What the children call them: "Mum or Dad". */
  grown: PersonName.optional(),
  children: z.array(z.strictObject({
    id: Id, name: PersonName, on: z.boolean(),
    /** When a parent went through the cards with this child. Nothing taken before it is accepted. */
    toldAt: Instant.nullable(),
    /** Bigger pictures and fewer words for a younger child. Left out means older. */
    reader: z.enum(['older', 'younger']).optional(),
    neverPictured: CaptureRules.shape.neverPictured, moreHelpSites: CaptureRules.shape.moreHelpSites,
  })).min(1),
  laptops: z.array(z.strictObject({ id: Id, childId: Id })),
}).superRefine((home, ctx) => {
  const problem = (message: string): void => { ctx.addIssue({ code: 'custom', message }); };
  const repeated = (names: string[]): boolean => new Set(names).size !== names.length;
  if (repeated(home.parents)) problem('Two parents share a name');
  if (repeated(home.children.map((c) => c.id))) problem('Two children share an id');
  if (repeated(home.laptops.map((l) => l.id))) problem('Two laptops share an id');
  if (home.laptops.some((l) => !home.children.some((c) => c.id === l.childId))) problem('A laptop belongs to nobody in this file');
});
export type Household = z.infer<typeof Household>;
export type Child = Household['children'][number];

export const dayMs = 86_400_000;
export const addDays = (localDate: string, days: number): string => new Date(Date.parse(localDate) + days * dayMs).toISOString().slice(0, 10);

/** The calendar day at home for a moment. Days are filed by this, not by what a laptop's own clock settings say. */
export function localDateOf(timeZone: string, moment: string | number): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(moment));
  const part = (type: string): string => parts.find((p) => p.type === type)!.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
