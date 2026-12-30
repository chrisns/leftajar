import { codesFor, stepAt, type CodeOrder, type Order } from '@leftajar/contract';
import { giftsFrom } from '@leftajar/rules';
import { addNews } from './link.ts';
import { allOrders, type Data, type State } from './state.ts';
import { codeGave, minutes } from './words.ts';

/**
 * A code from a parent's password manager, checked here with nobody to ask. The time is the one at home, which goes on from where it was when the
 * laptop's own clock is put back. Steps are half minutes.
 *
 * behind: a code read out, typed slowly, on a laptop a little fast. Each more would let an older code in, so there are few.
 * ahead: a laptop that is slow. A code from later cannot have been seen before, so this costs only a better chance for a guess.
 */
const behind = 4;
const ahead = 20;
/** Minutes to wait after the third wrong code in a row, the fourth and so on. The last goes on for ever. */
const waits = [1, 2, 5, 10, 15];
const freeTries = 2;
/** Quiet for this long, and the count begins again. */
const forgiveMs = 6 * 60 * 60_000;
/** Between two lives of the worker only the clock can say what passed, and a child may move that. So no more than this is believed. */
const mostUnseenMs = 30_000;

/** awakeMs: by the clock that nobody can move. unseenMs: by the one they can. */
export function coolDown(data: Data, awakeMs: number | null, unseenMs: number): void {
  if (data.tries.wrong === 0) return;
  const waitMs = data.tries.waitMs - (awakeMs ?? Math.min(mostUnseenMs, Math.max(0, unseenMs)));
  data.tries = waitMs <= -forgiveMs ? { wrong: 0, waitMs: 0 } : { ...data.tries, waitMs };
}

/** Throws what to tell the child. What it gives is on the disk before it is said, or a restart would let the same code work twice. */
export async function useCode(state: State, typed: string, now: number, clockAtHome: string): Promise<string> {
  const { data } = state;
  const zone = data.rules[0]?.timeZone;
  if (!data.codes?.secret || !zone) throw new Error('Codes are not set up on this laptop.');
  const digits = typed.replace(/\s/g, '');
  if (!/^\d{6}$/.test(digits)) throw new Error('A code is six numbers.');
  if (data.tries.wrong > freeTries && data.tries.waitMs > 0) throw new Error(`Too many wrong codes. You can try again in ${minutes(data.tries.waitMs / 1000)}.`);

  const middle = stepAt(now);
  const steps = Array.from({ length: behind + ahead + 1 }, (_, i) => middle - behind + i);
  const codes = await codesFor(data.codes.secret, steps);
  const step = steps.find((s, i) => codes[i] === digits && s > data.lastStep);
  if (step === undefined) {
    // Often pressed twice. No guess, so it is not counted as one.
    if (steps.some((s, i) => codes[i] === digits && s === data.lastStep)) throw new Error('That code has been used. Wait for the next one.');
    const wrong = data.tries.wrong + 1;
    data.tries = { wrong, waitMs: wrong > freeTries ? waits[Math.min(wrong - freeTries, waits.length) - 1]! * 60_000 : 0 };
    throw new Error(`That code did not work. Try the next one. For a grown-up: the time at home should be ${clockAtHome} now.`);
  }

  const running = allOrders(data).flatMap(({ what }): CodeOrder[] => (what.kind === 'code' && Date.parse(what.to) > now ? [what] : []));
  const what = giftsFrom(now, data.codes.minutes, running, zone);
  const order: Order = { id: crypto.randomUUID(), by: 'A code', at: what.from, what };
  const before = { lastStep: data.lastStep, tries: data.tries, given: data.given };
  Object.assign(data, { lastStep: step, tries: { wrong: 0, waitMs: 0 }, given: [...data.given, { order, sent: false }] });
  // Said on whatever page opens now, as the cover goes with these words on it.
  const news = data.news;
  addNews(data, 'order-' + order.id, now, codeGave(what, what.from, zone));
  await state.save();
  if (state.unsaved) {
    Object.assign(data, before, { news });
    throw new Error('The laptop is full, so the code was not used. Make room, then type the next one.');
  }
  return codeGave(what, what.from, zone);
}
