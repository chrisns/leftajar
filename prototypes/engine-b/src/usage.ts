import type { ActivitySpan, EngineInput, LeisureUsed } from '@prototype/contract';
import { isConfidential, readAddress } from '@prototype/contract';
import type { Calendar } from './calendar.ts';
import { intersect, measure, subtract, union, type Spans } from './spans.ts';
import { categoryTimes, homeworkHours, leisureHours, moment } from './timeline.ts';

/** A page that was really on screen, or really playing. Not the page shown in place of a stopped one. */
export type Slice = {
  deviceId: string; url: string; from: string; until: string;
  /** in-use: the tab in front, child not idle. sound: any tab playing sound, seen or not. */
  how: 'in-use' | 'sound';
};
export type UsageInput = Pick<EngineInput, 'policy' | 'extraGrants'> & { localDate: string; slices: readonly Slice[] };
export type Usage = { leisureUsed: LeisureUsed; homeworkSeconds: number; alwaysSeconds: number };

/**
 * Turns one day's raw history into totals. On each laptop a second counts once, and leisure claims it first.
 * Laptops are then added up, as the server does. Repeated or overlapping slices are harmless.
 */
export function measureUsage(calendar: Calendar, input: UsageInput): Usage {
  const { policy, localDate } = input;
  const day = calendar.day(localDate, policy.timeZone);
  const hours = { leisure: leisureHours(input, day), homework: homeworkHours(policy, day), always: day.spans };
  const totals = { leisure: 0, homework: 0, always: 0 };

  for (const deviceId of new Set(input.slices.map((s) => s.deviceId))) {
    const times: Record<keyof typeof hours, Spans> = { leisure: [], homework: [], always: [] };
    for (const slice of input.slices.filter((s) => s.deviceId === deviceId)) {
      if (readAddress(slice.url).kind === 'system' || isConfidential(policy, slice.url)) continue;
      const shown = union([{ from: moment(slice.from), to: moment(slice.until) }]);
      const categories = categoryTimes(input, slice.url);
      for (const category of ['leisure', 'homework', 'always'] as const) {
        if (slice.how === 'sound' && category !== 'leisure') continue;
        const counted = intersect(intersect(shown, categories.get(category) ?? []), hours[category]);
        times[category] = union(times[category], counted);
      }
    }
    const homework = subtract(times.homework, times.leisure);
    totals.leisure += Math.floor(measure(times.leisure) / 1000);
    totals.homework += Math.floor(measure(homework) / 1000);
    totals.always += Math.floor(measure(subtract(subtract(times.always, times.leisure), homework)) / 1000);
  }
  return { leisureUsed: used(localDate, totals.leisure), homeworkSeconds: totals.homework, alwaysSeconds: totals.always };
}

/** The same total from uploaded activity. A resend carries the same id, so it counts once. */
export function leisureFromActivity(activity: readonly ActivitySpan[], localDate: string): LeisureUsed {
  const spans = new Map(activity.map((s) => [s.id, s]));
  const seconds = [...spans.values()]
    .filter((s) => s.category === 'leisure' && s.localDate === localDate)
    .reduce((sum, s) => sum + s.activeSeconds, 0);
  return used(localDate, seconds);
}

/** The contract's Seconds stops at 24 hours. A 25-hour day or two laptops could pass it. */
const used = (localDate: string, seconds: number): LeisureUsed => ({ localDate, seconds: Math.min(seconds, 86_400) });
