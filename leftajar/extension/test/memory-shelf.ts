import type { Gap, GapReason, MinuteUpload } from '@leftajar/contract';
import { describe, gapFor, overflow, room, sendingOrder, tooOld, type Doubt, type Shelf, type Waiting } from '../src/shelf.ts';

/** Node has no IndexedDB. Both this and the real one must pass shelf-spec.ts. */
export class MemoryShelf implements Shelf {
  minutes = new Map<string, { minute: MinuteUpload; waiting: Waiting }>();
  kept = new Map<string, { gap: Gap; deviceId: string }>();
  limits = room;
  /** Listed, with nothing behind it: a damaged database. */
  damaged = new Set<string>();
  /** A full disk. */
  full = false;

  #of(deviceId: string): Waiting[] { return [...this.minutes.values()].map((m) => m.waiting).filter((w) => w.deviceId === deviceId); }
  #swap(waiting: Waiting, reason: GapReason): void {
    this.minutes.delete(waiting.id);
    this.kept.set('lost-' + waiting.id, { gap: gapFor(waiting, reason), deviceId: waiting.deviceId });
  }
  async addMinute(minute: MinuteUpload, deviceId: string): Promise<number> {
    if (this.full) throw new Error('QuotaExceededError');
    this.minutes.set(minute.id, { minute: structuredClone(minute), waiting: describe(minute, deviceId) });
    const going = overflow(this.#of(deviceId), this.limits);
    going.forEach((w) => { this.#swap(w, 'no-room'); });
    return going.length;
  }
  async addGap(gap: Gap, deviceId: string): Promise<void> { this.kept.set(gap.id, { gap, deviceId }); }
  async nextMinute(deviceId: string): Promise<MinuteUpload | null> {
    for (const next of this.#of(deviceId).toSorted(sendingOrder)) {
      if (!this.damaged.has(next.id)) return this.minutes.get(next.id)!.minute;
      this.#swap(next, 'failed');
    }
    return null;
  }
  async removeMinute(id: string): Promise<void> { this.minutes.delete(id); }
  async putBack(id: string): Promise<void> { const m = this.minutes.get(id); if (m) m.waiting.tries += 1; }
  async takeBack(id: string): Promise<void> { const m = this.minutes.get(id); if (m) m.waiting.tries = Math.max(0, m.waiting.tries - 1); }
  async loseMinute(id: string, reason: GapReason): Promise<void> { const m = this.minutes.get(id); if (m) this.#swap(m.waiting, reason); }
  async gaps(deviceId: string, most: number): Promise<Gap[]> { return [...this.kept.values()].filter((g) => g.deviceId === deviceId).slice(0, most).map((g) => g.gap); }
  async removeGaps(sent: readonly Gap[]): Promise<void> { for (const g of sent) if (this.kept.get(g.id)?.gap.to === g.to) this.kept.delete(g.id); }
  async count(deviceId: string): Promise<number> { return this.#of(deviceId).length; }
  async newest(deviceId: string, most: number): Promise<MinuteUpload[]> {
    return this.#of(deviceId).toSorted((a, b) => b.at - a.at).slice(0, most).map((w) => this.minutes.get(w.id)!.minute);
  }
  async forgetOthers(deviceId: string): Promise<void> {
    for (const [id, m] of this.minutes) if (m.waiting.deviceId !== deviceId) this.minutes.delete(id);
    for (const [id, g] of this.kept) if (g.deviceId !== deviceId) this.kept.delete(id);
  }
  async refile(from: string, to: string): Promise<void> {
    for (const m of this.minutes.values()) if (m.waiting.deviceId === from) m.waiting.deviceId = to;
    for (const g of this.kept.values()) if (g.deviceId === from) g.deviceId = to;
  }
  async dropOld(now: number, days: number, latest?: number, doubts?: readonly Doubt[]): Promise<number> {
    const old = [...this.minutes.values()].map((m) => m.waiting).filter((w) => tooOld(w, now, days, latest, doubts));
    old.forEach((w) => { this.#swap(w, 'no-room'); });
    return old.length;
  }
}
