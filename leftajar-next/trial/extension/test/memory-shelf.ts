import type { Gap, GapReason, MinuteUpload, PageWords } from '@leftajar/contract';
import { describe, gapBack, gapFor, isOld, mostWords, movedBack, overflow, room, sendingOrder, wordsOrder, type KeptWords, type Shelf, type Waiting } from '../src/shelf.ts';

/** Node has no IndexedDB. Both this and the real one must pass shelf-spec.ts. */
export class MemoryShelf implements Shelf {
  minutes = new Map<string, { minute: MinuteUpload; waiting: Waiting }>();
  kept = new Map<string, { gap: Gap; deviceId: string }>();
  words = new Map<string, KeptWords>();
  #order = 0;
  limits = room;
  /** A full disk. */
  full = false;

  #of(deviceId: string): Waiting[] { return [...this.minutes.values()].map((m) => m.waiting).filter((w) => w.deviceId === deviceId); }
  #swap(waiting: Waiting, reason: GapReason): void {
    this.minutes.delete(waiting.id);
    for (const [id, w] of this.words) if (w.minuteId === waiting.id) this.words.delete(id);
    this.kept.set('lost-' + waiting.id, { gap: gapFor(waiting, reason), deviceId: waiting.deviceId });
  }
  async addMinute(minute: MinuteUpload, deviceId: string): Promise<number> {
    if (this.full) throw new Error('QuotaExceededError');
    this.minutes.set(minute.id, { minute: structuredClone(minute), waiting: describe(minute, deviceId) });
    const going = overflow(this.#of(deviceId), this.limits);
    going.forEach((w) => { this.#swap(w, 'no-room'); });
    return going.length;
  }
  async settle(deviceId: string, now: number, ahead: number): Promise<number> {
    for (const kept of this.minutes.values()) {
      const moved = kept.waiting.deviceId === deviceId ? movedBack(kept.minute, now, ahead) : null;
      if (moved) { kept.minute = moved; kept.waiting.at = Date.parse(moved.at); }
    }
    for (const kept of this.kept.values()) if (kept.deviceId === deviceId) kept.gap = gapBack(kept.gap, now, ahead) ?? kept.gap;
    const old = this.#of(deviceId).filter((w) => isOld(w, now));
    old.forEach((w) => { this.#swap(w, 'no-room'); });
    return old.length;
  }
  async has(id: string): Promise<boolean> { return this.minutes.has(id); }
  async addGap(gap: Gap, deviceId: string): Promise<void> { this.kept.set(gap.id, { gap, deviceId }); }
  async nextMinute(deviceId: string): Promise<MinuteUpload | null> {
    const next = this.#of(deviceId).toSorted(sendingOrder)[0];
    return next ? this.minutes.get(next.id)!.minute : null;
  }
  async removeMinute(id: string): Promise<void> { this.minutes.delete(id); }
  async putBack(id: string): Promise<void> { const m = this.minutes.get(id); if (m) m.waiting.tries += 1; }
  async loseMinute(id: string, reason: GapReason): Promise<void> { const m = this.minutes.get(id); if (m) this.#swap(m.waiting, reason); }
  async gaps(deviceId: string, most: number): Promise<Gap[]> { return [...this.kept.values()].filter((g) => g.deviceId === deviceId).slice(0, most).map((g) => g.gap); }
  async removeGaps(sent: readonly Gap[]): Promise<void> { for (const g of sent) if (this.kept.get(g.id)?.gap.to === g.to) this.kept.delete(g.id); }
  async addWords(minuteId: string, words: readonly PageWords[], deviceId: string): Promise<void> {
    for (const page of words) this.words.set(page.pictureId, { id: page.pictureId, minuteId, deviceId, order: this.#order += 1, tries: 0, words: page });
    for (const old of [...this.words.values()].toSorted((a, b) => b.order - a.order).slice(mostWords)) this.words.delete(old.id);
  }
  async nextWords(deviceId: string, most: number): Promise<PageWords[]> {
    return [...this.words.values()].filter((w) => w.deviceId === deviceId && !this.minutes.has(w.minuteId)).toSorted(wordsOrder).slice(0, most).map((w) => w.words);
  }
  async removeWords(words: readonly PageWords[]): Promise<void> { for (const w of words) this.words.delete(w.pictureId); }
  async putWordsBack(words: readonly PageWords[]): Promise<void> { for (const w of words) { const kept = this.words.get(w.pictureId); if (kept) kept.tries += 1; } }
  async count(deviceId: string): Promise<number> { return this.#of(deviceId).length; }
  async newest(deviceId: string, most: number): Promise<MinuteUpload[]> {
    return this.#of(deviceId).toSorted((a, b) => b.at - a.at).slice(0, most).map((w) => this.minutes.get(w.id)!.minute);
  }
  async forgetOthers(deviceId: string): Promise<void> {
    for (const [id, m] of this.minutes) if (m.waiting.deviceId !== deviceId) this.minutes.delete(id);
    for (const [id, w] of this.words) if (w.deviceId !== deviceId) this.words.delete(id);
    for (const [id, g] of this.kept) if (g.deviceId !== deviceId) this.kept.delete(id);
  }
}
