import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { type CaptureEvent, pageKey, type UploadMinute } from '#contract';
import { childId, deviceId, localDate, pages } from '#fixtures';
import { uploads } from '#fixtures/uploads';
import { restore } from './backup.ts';
import { redact } from './redact.ts';
import { allBytes, daysLater, TestHome } from './testing.ts';

let t: TestHome;
const start = async (setUp?: (home: TestHome) => void): Promise<void> => { t = await TestHome.make(setUp); };
afterEach(async () => { await t.end(); });
const at = (time: string): string => `${localDate}T${time}:00Z`;
const day = { childId, localDate };
const late = (id: string, time: string): UploadMinute => {
  const upload = structuredClone(uploads.find((u) => u.event.id === 'e-1620')!);
  Object.assign(upload.event, { id, minute: at(time), takenAt: `${localDate}T${time}:30Z` });
  upload.event.pictures[0]!.id = upload.event.windows[0]!.shown!.pictureId = upload.files[0]!.pictureId = 'p-' + id;
  return upload;
};

describe('locking away', () => {
  test('takes every picture of that page from that sitting, shows none, and refuses more', async () => {
    await start();
    await t.uploadAll();
    const jo = await t.parent();
    await t.ok(t.nell, 'tellParents', { id: 'f1', minute: at('16:18'), what: 'saw-something-upsetting', pictureId: 'p-1618' });
    const input = { id: 'k1', childId, pictureId: 'p-1618' };
    const lock = await t.ok(jo, 'lockAway', input);
    expect(lock).toMatchObject({ lockedBy: 'Jo', pictures: 6, address: pageKey(pages.game), closed: null });
    expect(await t.ok(jo, 'lockAway', input)).toEqual(lock);

    for (const token of [jo, t.nell]) {
      const got = token === jo ? await t.ok(jo, 'day', day) : await t.ok(t.nell, 'myDay', { localDate });
      expect(got.putAway).toBe(6);
      expect(JSON.stringify(got)).not.toMatch(/lava|blockgames|p-1618|p-1616/i);
      expect(got.sessions.flatMap((s) => s.cells).filter((c) => c.minute >= at('16:16') && c.minute < at('16:22')).every((c) => c.kind === 'gap' && !c.outsideChrome)).toBe(true);
    }
    // No day says when: another day carries the same count.
    expect((await t.ok(jo, 'day', { childId, localDate: '2026-12-14' })).putAway).toBe(6);
    expect((await t.call(jo, 'picture', { childId, pictureId: 'p-1618' })).status).toBe(404);
    expect((await t.call(t.nell, 'myPicture', { pictureId: 'p-1618' })).status).toBe(404);
    // Still there, still sealed.
    expect(t.pictureFiles()).toHaveLength(uploads.flatMap((u) => u.files).length);

    expect((await t.ok(t.nell, 'captureRules', {})).refusedPages).toEqual([pageKey(pages.game)]);
    expect(await t.ok(t.nell, 'uploadMinute', late('queued', '16:55'))).toEqual({ eventId: 'queued', result: 'discard' });
    // The laptop may send a locked minute again if it missed the first answer. It must still be allowed to forget it.
    expect(await t.ok(t.nell, 'uploadMinute', uploads.find((u) => u.event.id === 'e-1618')!)).toMatchObject({ result: 'have-it', saved: [{ pictureId: 'p-1618' }] });
  });

  test('is kept out of a Keep, an export and clean-up, until a parent records the advice', async () => {
    await start();
    await t.uploadAll();
    let jo = await t.parent();
    await t.ok(jo, 'keep', { id: 'h1', childId, deviceId, minute: at('16:16'), note: 'x', reviewOn: '2026-12-20' });
    await t.store!.backUp(join(t.folder, 'backup'));
    await t.ok(jo, 'lockAway', { id: 'k1', childId, pictureId: 'p-1618' });
    expect((await t.ok(jo, 'day', day)).holds[0]!.fingerprints.map((f) => f.pictureId)).not.toContain('p-1618');
    expect((await t.call(jo, 'exportKeep', { childId, holdId: 'h1', pictureIds: ['p-1618'] })).status).toBe(404);
    expect((await t.ok(jo, 'status', {})).lockedAway).toEqual([{ childId, lockId: 'k1', mayBeInBackup: true }]);

    t.now += daysLater(60);
    jo = await t.parent();
    expect(t.pictureFiles()).toHaveLength(6);
    expect((await t.ok(jo, 'lockedAway', { childId }))[0]!.address).toBe(pageKey(pages.game));
    const advice = { childId, lockId: 'k1', advisedBy: 'An invented officer', reference: 'INV-1', advisedOn: '2026-12-16' };
    expect((await t.ok(jo, 'closeLockAway', { ...advice, outcome: 'collected' })).closed).toMatchObject({ outcome: 'collected', by: 'Jo' });
    expect(t.pictureFiles()).toHaveLength(6);
    expect((await t.ok(jo, 'closeLockAway', { ...advice, outcome: 'deleted' })).closed).toMatchObject({ outcome: 'deleted' });
    expect(t.pictureFiles()).toEqual([]);
    expect((await t.ok(jo, 'day', day)).putAway).toBe(0);
    expect(await t.ok(t.nell, 'uploadMinute', { ...late('still', '16:56'), event: { ...late('still', '16:56').event, takenAt: '2027-02-13T16:56:30Z', minute: '2027-02-13T16:56:00Z' } }))
      .toMatchObject({ result: 'discard' });
  });

  test('with two pictures in one minute, only the locked one goes, for everybody', async () => {
    await start();
    const upload = structuredClone(uploads.find((u) => u.event.id === 'e-1613')!);
    const game = uploads.find((u) => u.event.id === 'e-1620')!;
    upload.event.pictures.push({ ...game.event.pictures[0]!, id: 'p-game', takenAt: upload.event.takenAt });
    upload.event.windows[1]!.shown = { ...game.event.windows[0]!.shown!, pictureId: 'p-game' };
    upload.files.push({ ...game.files[0]!, pictureId: 'p-game' });
    const first = await t.ok(t.nell, 'uploadMinute', upload);
    const jo = await t.parent();
    await t.ok(jo, 'keep', { id: 'h1', childId, deviceId, minute: at('16:13'), note: 'x', reviewOn: '2026-12-20' });
    await t.ok(jo, 'picture', { childId, pictureId: 'p-game' });
    await t.ok(jo, 'lockAway', { id: 'k1', childId, pictureId: 'p-game' });

    expect((await t.call(jo, 'picture', { childId, pictureId: 'p-game' })).status).toBe(404);
    expect((await t.call(t.nell, 'myPicture', { pictureId: 'p-game' })).status).toBe(404);
    expect((await t.call(jo, 'exportKeep', { childId, holdId: 'h1', pictureIds: ['p-game'] })).status).toBe(404);
    await t.ok(jo, 'picture', { childId, pictureId: 'p-1613' });
    const got = await t.ok(jo, 'day', day);
    expect(got.events[0]!.windows.map((w) => w.shown?.pictureId ?? null)).toEqual(['p-1613', null]);
    expect(got.holds[0]!.fingerprints.map((f) => f.pictureId)).toEqual(['p-1613']);
    // Sent again after a lost answer: the laptop may still forget it.
    expect(await t.ok(t.nell, 'uploadMinute', upload)).toEqual(first);
    // The same page beside an ordinary one, arriving later: refused by name, and the same answer the second time.
    const next = structuredClone(upload);
    Object.assign(next.event, { id: 'next', minute: at('16:14'), takenAt: at('16:14').replace(':00Z', ':30Z') });
    const renamed = JSON.parse(JSON.stringify(next).replaceAll('p-game', 'p-game2').replaceAll('p-1613', 'p-next')) as UploadMinute;
    const answer = await t.ok(t.nell, 'uploadMinute', renamed);
    expect(answer).toMatchObject({ result: 'have-it', saved: [{ pictureId: 'p-next' }], refused: ['p-game2'] });
    expect(await t.ok(t.nell, 'uploadMinute', renamed)).toEqual(answer);
    expect(allBytes(t.dataDir).includes('p-game2')).toBe(false);
  });

  test('one window of two becomes the usual grey box, and the page leaves every list', () => {
    const event = structuredClone(uploads.find((u) => u.event.windows.length === 2)!.event);
    const isDoc = (page: { url: string }): boolean => page.url === pages.rivers.url;
    const withoutDoc = redact(event, isDoc);
    expect(withoutDoc.gone).toEqual([]);
    expect(withoutDoc.event!.alsoOpen).toEqual([]);
    const second = { ...event.pictures[0]!, id: 'second' };
    const two: CaptureEvent = { ...event, pictures: [...event.pictures, second], windows: [
      { ...event.windows[0]!, shown: { ...event.windows[0]!.shown!, openedFrom: pages.rivers } },
      { ...event.windows[1]!, shown: { page: pages.rivers, pictureId: 'second', text: null, openedFrom: null } },
    ] };
    const rest = redact(two, isDoc);
    expect(rest.gone).toEqual(['second']);
    expect(rest.event!.windows[1]).toEqual(event.windows[1]);
    expect(JSON.stringify(rest.event)).not.toMatch(/rivers/i);
    // One whole screen left beside a hidden window is not safe, so all of it goes.
    const whole: CaptureEvent = { ...two, pictures: [{ ...two.pictures[0]!, source: { kind: 'whole-screen', displayId: 'd1' } }, second] };
    expect(redact(whole, isDoc)).toEqual({ event: null, gone: [whole.pictures[0]!.id, 'second'] });
  });
});

describe('labels and minutes', () => {
  const span = { deviceId, from: at('16:09'), to: at('16:16') };
  const giveBack = { id: 'c1', childId, span, labelId: 'l1', kind: 'give-back' as const, minutes: 5, appliesOn: localDate, suggestionShown: null };

  test('the child and each parent are recorded as themselves, and a label alone moves nothing', async () => {
    await start();
    const jo = await t.parent();
    await t.ok(t.nell, 'sayWhatFor', { id: 'l0', from: span.from, to: span.to, label: 'homework', words: 'volcano poster' });
    await t.ok(jo, 'label', { id: 'l1', childId, span, label: 'homework' }).catch((e: Error) => { throw e; });
    expect((await t.call(jo, 'label', { id: 'l1', childId, span, label: 'personal' })).error).toBe('conflict');
    expect((await t.call(jo, 'label', { id: 'l2', childId, span, label: 'personal', setBy: 'Sam' } as never)).status).toBe(400);
    const got = await t.ok(jo, 'day', day);
    expect(got.labels.map((l) => [l.id, l.setBy])).toEqual([['l0', { who: 'child', words: 'volcano poster' }], ['l1', { who: 'parent', name: 'Jo' }]]);
    expect(got.corrections).toEqual([]);
  });

  test('without the clock, correcting fails out loud and writes nothing', async () => {
    await start();
    const jo = await t.parent();
    await t.ok(jo, 'label', { id: 'l1', childId, span, label: 'homework' });
    expect(await t.call(jo, 'correctMinutes', giveBack)).toMatchObject({ status: 501, error: 'not-built' });
    expect((await t.ok(jo, 'day', day)).corrections).toEqual([]);
  });

  test('never gives back more than was charged, nor the same minutes twice', async () => {
    await start((home) => { home.ledger = async () => ({ charged: 6, notCharged: 1 }); });
    const jo = await t.parent();
    await t.ok(jo, 'label', { id: 'l1', childId, span, label: 'homework' });
    expect((await t.call(jo, 'correctMinutes', { ...giveBack, minutes: 7 })).error).toBe('not-allowed');
    const done = await t.ok(jo, 'correctMinutes', giveBack);
    expect(await t.ok(jo, 'correctMinutes', giveBack)).toEqual(done);
    expect((await t.call(jo, 'correctMinutes', { ...giveBack, id: 'c2', minutes: 2 })).error).toBe('not-allowed');
    await t.ok(jo, 'correctMinutes', { ...giveBack, id: 'c3', minutes: 1 });
    expect((await t.ok(t.nell, 'myDay', { localDate })).corrections.map((c) => [c.by, c.minutes])).toEqual([['Jo', 5], ['Jo', 1]]);
  });

  test('taking is off, and even when on it cannot override the other parent\'s "homework"', async () => {
    await start((home) => { home.ledger = async () => ({ charged: 0, notCharged: 7 }); });
    let jo = await t.parent();
    const take = { ...giveBack, id: 'c1', kind: 'take' as const };
    await t.ok(jo, 'label', { id: 'l1', childId, span, label: 'personal' });
    expect((await t.call(jo, 'correctMinutes', take)).error).toBe('not-allowed');
    t.home.choices = { ...t.home.choices, mayTakeMinutes: true };
    await t.restart();
    jo = await t.parent();
    const sam = await t.signIn('Sam');
    await t.ok(sam, 'label', { id: 'l2', childId, span, label: 'homework' });
    expect((await t.call(jo, 'correctMinutes', take)).error).toBe('not-allowed');
    await t.ok(sam, 'label', { id: 'l3', childId, span, label: 'not-sure' });
    expect((await t.ok(jo, 'correctMinutes', take)).kind).toBe('take');
  });

  test('searching is refused when off and is honest about not existing when on', async () => {
    await start();
    const words = { childId, words: 'rubbish', from: localDate, to: localDate };
    expect((await t.call(await t.parent(), 'search', words)).error).toBe('not-allowed');
    t.home.choices = { ...t.home.choices, maySearch: true };
    await t.restart();
    expect((await t.call(await t.parent(), 'search', words)).error).toBe('not-built');
  });
});

describe('backup', () => {
  test('holds kept pictures only, is sealed, and opens on an empty machine', async () => {
    await start();
    await t.uploadAll();
    let jo = await t.parent();
    await t.ok(t.nell, 'sayWhatFor', { id: 'l9', from: at('16:39'), to: at('16:42'), label: 'personal', words: null });
    const hold = await t.ok(jo, 'keep', { id: 'h1', childId, deviceId, minute: at('16:06'), note: 'x', reviewOn: '2027-02-01' });
    await t.ok(jo, 'lockAway', { id: 'k1', childId, pictureId: 'p-1610' });
    const backup = join(t.folder, 'backup');
    await t.store!.backUp(backup);
    expect(readdirSync(join(backup, 'pictures'))).toHaveLength(5);
    expect(existsSync(join(t.dataDir, 'backup.tmp'))).toBe(false);
    const bytes = allBytes(backup);
    for (const words of ['Nell', 'nell', 'laptop-1', 'e-1602', 'volcano']) expect(bytes.includes(words), words).toBe(false);

    await t.stop();
    await expect(restore(backup, join(t.folder, 'other'), 'wrong')).rejects.toThrow(/did not work/);
    await expect(restore(backup, t.dataDir, t.passphrase)).rejects.toThrow(/empty/);
    t.dataDir = join(t.folder, 'fresh');
    await restore(backup, t.dataDir, t.passphrase);
    t.now += daysLater(20);
    await t.start();
    jo = await t.parent();
    const got = await t.ok(jo, 'day', day);
    expect(got.events.map((e) => e.id)).toEqual(['e-1602', 'e-1603', 'e-1604', 'e-1605', 'e-1606']);
    expect(got.labels).toEqual([]);
    await t.ok(jo, 'picture', { childId, pictureId: hold.fingerprints[0]!.pictureId });
    expect((await t.ok(t.nell, 'captureRules', {})).refusedPages).toEqual([pageKey(pages.volcano)]);
  });

  test('putting back an old backup never shows what has since gone out of time', async () => {
    await start();
    await t.uploadAll();
    await t.ok(await t.parent(), 'keep', { id: 'h1', childId, deviceId, minute: at('16:06'), note: 'x', reviewOn: '2026-12-16' });
    await t.store!.backUp(join(t.folder, 'backup'));
    await t.stop();
    t.dataDir = join(t.folder, 'fresh');
    await restore(join(t.folder, 'backup'), t.dataDir, t.passphrase);
    t.now += daysLater(30);
    await t.start();
    expect(t.pictureFiles()).toEqual([]);
    expect((await t.ok(await t.parent(), 'day', day)).events).toEqual([]);
  });

  test('one a night, fourteen nights, and nothing else in the folder is touched', async () => {
    await start();
    const folder = join(t.folder, 'backups');
    mkdirSync(folder);
    writeFileSync(join(folder, 'notes.txt'), 'mine');
    for (let night = 0; night < 16; night += 1) {
      await t.store!.nightlyBackup(folder);
      await t.store!.nightlyBackup(folder);
      t.now += daysLater(1);
    }
    const names = readdirSync(folder).sort();
    expect(names).toHaveLength(15);
    expect(names[0]).toBe('2026-12-17');
    expect(names).toContain('notes.txt');
  });
});
