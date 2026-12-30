// Made-up evenings, for tests of the time a parent may give back. 8 December 2026, a Tuesday in winter, so UTC is the clock at home.
import type { Answer, Counted, DayView, RulesDraft } from '@leftajar/contract';
import { exampleRules } from '@leftajar/contract/example';

type Laptop = DayView['laptops'][number];
type Here = Counted & { deviceId: string };
export type Part = [url: string, from: string, length: number, as: Counted['as'], claimId?: string];
export const usesFun: RulesDraft = { ...exampleRules.juniper, unlistedAfter: 'uses-fun', trustMinutes: 45 };
export const at = (clock: string, i = 0) => new Date(Date.parse(`2026-12-08T${clock}:00Z`) + i * 60_000);
const area = { left: 0, top: 0, width: 1366, height: 720 };

export function evening(parts: Part[], deviceId = 'a'): { day: { laptops: Laptop[] }; notes: { answers: Answer[]; counted: Here[] } } {
  const all = parts.flatMap(([url, from, length, as, claimId]) => Array.from({ length }, (_, i) => ({ url, when: at(from, i), as, claimId: claimId ?? null })));
  return {
    day: { laptops: [{ deviceId, name: 'Laptop', gaps: [], minutes: all.map(({ url, when }, i) => ({
      // Taken some way into the minute that is counted.
      id: `${deviceId}${i}`, at: new Date(when.getTime() + 23_000).toISOString(), screens: [area], otherAppInFront: false,
      windows: [{ pictured: true as const, source: { kind: 'window' as const, windowId: 1, area, front: true }, page: { url, title: 'Page ' + i }, picture: { id: `${deviceId}p${i}`, takenAt: when.toISOString(), width: 1, height: 1, hasSmall: true } }],
    })) as unknown as Laptop['minutes'] }] },
    notes: { answers: [], counted: all.map(({ when, as, claimId }) => ({ at: when.toISOString(), as, claimId, seconds: 60, deviceId })) },
  };
}
export const [doodle, races, game] = ['https://doodle.example/', 'https://www.tableracers.example/go?class=4', 'https://games.example/play'];
/** Section 2 of the design. */
export const parts: Part[] = [[doodle, '15:45', 45, 'trust'], [races, '16:40', 20, 'trust'], [game, '17:05', 10, 'fun']];
