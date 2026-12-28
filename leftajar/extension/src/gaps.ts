import type { Gap, GapReason } from '@leftajar/contract';
import { minuteMs, type Shelf } from './shelf.ts';
import { newId, within } from './small.ts';
import { recall, remember, type State } from './state.ts';

const longestGapMs = 6 * 60 * minuteMs;
/** Long enough for any night, and all that a wrong clock can claim. */
const longestSleepMs = 24 * 60 * minuteMs;
/** Chrome's alarm wanders by this much on a busy laptop, and the server shows nothing for so short a time either. */
export const jitterMs = 45_000;
/** Awake, the alarm alone gives a sign of life each minute. Longer than this with none, and the laptop was asleep. Chrome frozen solid looks the same. */
const quietMs = 90_000;
export type Span = { from: number; to: number };

/** Call for every alarm and event, in turn. What it learns is only kept until the next minute begins. */
export async function signOfLife(now: number): Promise<void> {
  const before = await recall('sign');
  const slept = before !== undefined && now - before > quietMs ? { slept: [...(await recall('slept') ?? []), { from: before, to: now }].slice(-20) } : {};
  await remember({ sign: now, ...slept });
}

/** Why there was no minute between `from` and `to`: asleep where there was no sign of life, and our own failure where there was. */
export function explain({ from, to }: Span, slept: readonly Span[]): (Span & { reason: GapReason })[] {
  const found: (Span & { reason: GapReason })[] = [];
  let at = from;
  for (const s of slept) {
    const hole = { from: Math.max(s.from, at), to: Math.min(s.to, to) };
    if (hole.to - hole.from <= 0) continue;
    if (hole.from - at > jitterMs) found.push({ from: at, to: hole.from, reason: 'failed' });
    else hole.from = at;
    found.push({ ...hole, reason: 'not-in-use' });
    at = hole.to;
  }
  if (to - at > jitterMs) found.push({ from: at, to, reason: 'failed' });
  else if (found.length > 0) found.at(-1)!.to = to;
  // A clock put right looks just like sleep. So never days of it: past the limit we say nothing, and the server shows 'no-word'.
  return found.filter((g) => g.to - g.from > jitterMs)
    .map((g) => (g.reason === 'not-in-use' ? { ...g, to: Math.min(g.to, g.from + longestSleepMs) } : g));
}

type Tools = { state: State; shelf: Shelf; stamp: (ms: number) => string; problem: (what: string) => void };
/** A run of minutes missed for one reason is one gap that grows. */
export async function addGap(tools: Tools, deviceId: string, { from, to, reason }: Span & { reason: GapReason }): Promise<void> {
  const { state, stamp } = tools;
  const open = state.data.openGap;
  const joins = open && open.reason === reason && Math.abs(Date.parse(stamp(from)) - Date.parse(open.to)) < jitterMs
    && Date.parse(stamp(to)) - Date.parse(open.from) < longestGapMs;
  const gap: Gap = joins ? { ...open, to: stamp(to) } : { id: newId(), from: stamp(from), to: stamp(to), reason };
  if (Date.parse(gap.from) >= Date.parse(gap.to)) return;
  await state.change((d) => { d.openGap = gap; d.gapsToShelve = [...d.gapsToShelve.filter((g) => g.gap.id !== gap.id), { gap, deviceId }].slice(-200); });
  await shelveGaps(tools);
}
/** The shelf may be broken for a while. A gap waits here until it can be put there, so that the true reason is not lost. */
export async function shelveGaps({ state, shelf, problem }: Tools): Promise<void> {
  const { gapsToShelve } = state.data;
  if (gapsToShelve.length === 0) return;
  try {
    for (const { gap, deviceId } of gapsToShelve) await within(shelf.addGap(gap, deviceId), 5000);
  } catch { problem('A gap could not be saved yet. It will be tried again.'); return; }
  await state.change((d) => { d.gapsToShelve = d.gapsToShelve.filter((g) => !gapsToShelve.includes(g)); });
}
