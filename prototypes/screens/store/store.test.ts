import { chmodSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { type CaptureEvent, Day, groupIntoSessions, isHeld, mayForget, type UploadMinute } from '#contract';
import { childId, deviceId, localDate, pages } from '#fixtures';
import { uploads } from '#fixtures/uploads';
import { picturesOnly } from './without-find.ts';
import { openStore } from './server.ts';
import { allBytes, daysLater, minutesLater, TestHome } from './testing.ts';
import { sha256 } from './vault.ts';

let t: TestHome;
const start = async (setUp?: (home: TestHome) => void): Promise<void> => { t = await TestHome.make(setUp); };
afterEach(async () => { await t.end(); });

const at = (time: string): string => `${localDate}T${time}:00Z`;
const uploadAt = (time: string): UploadMinute => uploads.find((u) => u.event.minute === at(time))!;
const day = { childId, localDate };
/** The same picture as another minute, as if the laptop had stayed on that page. */
function copyOf(upload: UploadMinute, id: string, minute: string, change: Partial<CaptureEvent> = {}): UploadMinute {
  const { event, files } = upload;
  const takenAt = minute.replace(':00Z', ':30.000Z');
  return {
    event: {
      ...event, id, minute, takenAt, localDate: minute.slice(0, 10), pictures: event.pictures.map((p) => ({ ...p, id: 'p' + id, takenAt })),
      windows: event.windows.map((w) => (w.shown ? { ...w, shown: { ...w.shown, pictureId: 'p' + id } } : w)), ...change,
    },
    files: files.map((f) => ({ ...f, pictureId: 'p' + id })),
  };
}

describe('uploading', () => {
  test('the whole afternoon goes in, every answer lets the laptop forget, and the day comes back the same', async () => {
    await start();
    const answers = await t.uploadAll();
    answers.forEach((answer, i) => expect(mayForget(uploads[i]!.event, answer)).toBe(true));
    const jo = await t.parent();
    const got = await t.ok(jo, 'day', day);
    expect(Day.safeParse(got).success).toBe(true);
    expect(got.events.map(({ receivedAt: _r, deviceId: _d, ...event }) => event)).toEqual(uploads.map((u) => u.event));
    expect(got.sessions).toEqual(groupIntoSessions(got.events));
    expect(got.sessions).toHaveLength(2);
    for (const { event, files } of uploads) for (const { pictureId, base64 } of files) {
      const { picture, base64: back } = await t.ok(jo, 'picture', { childId, pictureId });
      expect(back === base64).toBe(true);
      expect(picture).toEqual(event.pictures[0]);
    }
    expect(t.faults).toEqual([]);
  });

  test('sending it all twice, and twice at once, changes nothing', async () => {
    await start();
    const first = await t.uploadAll();
    const jo = await t.parent();
    const before = await t.ok(jo, 'day', day);
    expect(await t.uploadAll()).toEqual(first);
    const extra = copyOf(uploadAt('16:02'), 'twice', at('16:50'));
    const [a, b] = await Promise.all([t.ok(t.nell, 'uploadMinute', extra), t.ok(t.nell, 'uploadMinute', extra)]);
    expect(a).toEqual(b);
    const after = await t.ok(jo, 'day', day);
    expect(after.events.filter((e) => e.id !== 'twice')).toEqual(before.events);
    expect(after.events).toHaveLength(before.events.length + 1);
    expect(t.pictureFiles()).toHaveLength(uploads.flatMap((u) => u.files).length + 1);
  });

  test('an id used again for something different is refused and does not overwrite', async () => {
    await start();
    await t.uploadAll();
    const { event, files } = uploadAt('16:09');
    const changed = { event: { ...event, alsoOpen: [] }, files };
    expect((await t.call(t.nell, 'uploadMinute', changed)).error).toBe('conflict');
    const samePicture = copyOf(uploadAt('16:09'), 'fresh', at('16:51'));
    samePicture.event.pictures[0]!.id = samePicture.event.windows[0]!.shown!.pictureId = samePicture.files[0]!.pictureId = 'p-1609';
    expect((await t.call(t.nell, 'uploadMinute', samePicture)).error).toBe('conflict');
    expect(t.pictureFiles()).toHaveLength(uploads.flatMap((u) => u.files).length);
  });

  test('two children may use the same ids', async () => {
    await start();
    await t.uploadAll();
    expect((await t.uploadAll(t.kit)).every((a) => a.result === 'have-it')).toBe(true);
  });

  test('a damaged picture is "retry" and nothing is saved', async () => {
    await start();
    const good = uploadAt('16:02');
    const damaged = { event: good.event, files: [{ ...good.files[0]!, base64: uploadAt('16:09').files[0]!.base64 }] };
    expect(await t.ok(t.nell, 'uploadMinute', damaged)).toMatchObject({ result: 'retry' });
    expect(t.pictureFiles()).toEqual([]);
    expect(await t.ok(t.nell, 'uploadMinute', good)).toMatchObject({ result: 'have-it' });
  });

  test('a disk that cannot be written is "retry", loudly, and works again after', async () => {
    await start();
    const folder = join(t.dataDir, 'pictures');
    chmodSync(folder, 0o500);
    expect(await t.ok(t.nell, 'uploadMinute', uploadAt('16:02'))).toMatchObject({ result: 'retry' });
    expect(t.faults).toHaveLength(1);
    chmodSync(folder, 0o700);
    expect(await t.ok(t.nell, 'uploadMinute', uploadAt('16:02'))).toMatchObject({ result: 'have-it' });
  });

  test('eight windows of the largest size arrive in one go', async () => {
    await start();
    const { event } = uploadAt('16:02');
    const bytes = Buffer.alloc(2_990_000, 7);
    bytes.set([0xff, 0xd8, 0xff]);
    const ids = Array.from({ length: 8 }, (_, i) => 'big' + i);
    const answer = await t.ok(t.nell, 'uploadMinute', {
      event: {
        ...event, id: 'big', pictures: ids.map((id) => ({ ...event.pictures[0]!, id, bytes: bytes.length, sha256: sha256(bytes) })),
        windows: ids.map((id, i) => ({ ...event.windows[0]!, windowId: i, front: i === 0, shown: { ...event.windows[0]!.shown!, pictureId: id } })),
      },
      files: ids.map((pictureId) => ({ pictureId, base64: bytes.toString('base64') })),
    });
    expect(answer).toMatchObject({ result: 'have-it', refused: [] });
    expect(t.pictureFiles()).toHaveLength(8);
  });

  test('something that is not a picture is thrown away, loudly', async () => {
    await start();
    const upload = structuredClone(uploadAt('16:02'));
    const bytes = Buffer.from('<script>not a picture</script>');
    Object.assign(upload.event.pictures[0]!, { bytes: bytes.length, sha256: sha256(bytes) });
    upload.files[0]!.base64 = bytes.toString('base64');
    expect(await t.ok(t.nell, 'uploadMinute', upload)).toEqual({ eventId: upload.event.id, result: 'discard' });
    expect(t.faults).toHaveLength(1);
    expect(t.pictureFiles()).toEqual([]);
  });

  test('nothing from before the child was told, and nothing already out of time, is accepted', async () => {
    await start((home) => { home.home.children[0]!.toldAt = '2026-12-15T16:05:00Z'; });
    const answers = await t.uploadAll();
    expect(answers.slice(0, 3).map((a) => a.result)).toEqual(['discard', 'discard', 'discard']);
    expect(answers.slice(3).every((a) => a.result === 'have-it')).toBe(true);
    t.now += daysLater(8);
    expect(await t.ok(t.nell, 'uploadMinute', copyOf(uploadAt('16:09'), 'late', at('16:52')))).toEqual({ eventId: 'late', result: 'discard' });
  });

  test('a help site sent by a laptop with old rules is not kept, named, counted or written down', async () => {
    await start((home) => { home.home.children[0]!.moreHelpSites = [{ domain: 'volcanofacts.example', path: null }]; });
    const answers = await t.uploadAll();
    answers.forEach((answer, i) => expect(mayForget(uploads[i]!.event, answer)).toBe(true));
    const jo = await t.parent();
    const got = await t.ok(jo, 'day', day);
    expect(JSON.stringify(got)).not.toMatch(/volcano/i);
    // At 16:13 it was beside a grey box. With no picture left, that minute is an ordinary gap too.
    const gap = got.sessions.flatMap((s) => s.cells).find((c) => c.minute === at('16:13'));
    expect(gap).toEqual({ kind: 'gap', minute: at('16:13'), outsideChrome: false });
    expect(JSON.stringify(await t.ok(jo, 'audit', { limit: 1000 }))).not.toMatch(/refused|volcano/);
    expect(t.faults).toEqual([]);
    // Nor can anyone with the disk tell it from a shut lid.
    const disk = allBytes(t.dataDir);
    for (const time of ['1609', '1610', '1613', '1639']) expect(disk.includes('e-' + time) || disk.includes('p-' + time), time).toBe(false);
    expect(disk.includes('e-1612')).toBe(true);
  });

  test('days are filed by the calendar at home, whatever the laptop says', async () => {
    await start();
    t.now = Date.parse('2026-07-02T12:00:00Z');
    t.home.children[0]!.toldAt = '2026-06-01T09:00:00Z';
    await t.restart();
    // 23:30 UTC on the 1st is half past midnight on the 2nd in a British summer.
    await t.ok(t.nell, 'uploadMinute', copyOf(uploadAt('16:09'), 'summer', '2026-07-01T23:30:00Z'));
    const jo = await t.parent();
    expect((await t.ok(jo, 'day', { childId, localDate: '2026-07-02' })).events).toHaveLength(1);
    expect((await t.ok(jo, 'day', { childId, localDate: '2026-07-01' })).events).toHaveLength(0);
  });

  test('a body over the limit, a wrong shape and an unknown call are refused without repeating what was sent', async () => {
    await start();
    const huge = await fetch(t.url + '/api/sayWhatFor', { method: 'POST', headers: { authorization: 'Bearer ' + t.nell }, body: JSON.stringify({ x: 'y'.repeat(400_000) }) });
    expect(huge.status).toBe(413);
    const wrong = await fetch(t.url + '/api/uploadMinute', { method: 'POST', headers: { authorization: 'Bearer ' + t.nell }, body: JSON.stringify({ event: { title: 'private words' } }) });
    expect(wrong.status).toBe(400);
    expect(await wrong.text()).not.toMatch(/private words/);
    expect((await fetch(t.url + '/api/toString', { method: 'POST', body: '{}' })).status).toBe(404);
    expect((await fetch(t.url + '/api/day')).status).toBe(404);
  });
});

describe('sealed on disk', () => {
  test('nothing on the disk names a page, holds a word or shows a picture', async () => {
    await start();
    await t.uploadAll();
    await t.ok(t.nell, 'sayWhatFor', { id: 'l1', from: at('16:09'), to: at('16:22'), label: 'homework', words: 'volcano poster' });
    await t.ok(t.nell, 'tellParents', { id: 'f1', minute: at('16:06'), what: 'someone-was-horrible', pictureId: 'p-1604' });
    const jo = await t.parent();
    await t.ok(jo, 'keep', { id: 'h1', childId, deviceId, minute: at('16:06'), note: 'Told the form teacher', reviewOn: '2026-12-29' });
    const disk = allBytes(t.dataDir);
    for (const words of ['volcano', 'Rivers', 'rubbish', 'Linden', 'docs.google', 'someone-was-horrible', 'form teacher', t.passphrase, t.nell, 'AGE-SECRET-KEY']) {
      expect(disk.includes(words), words).toBe(false);
    }
    for (const { files } of uploads) for (const { base64 } of files) {
      const picture = Buffer.from(base64, 'base64');
      // A piece with something in it: blank space is long runs of one byte, which would be found anywhere.
      let from = 700;
      while (new Set(picture.subarray(from, from + 30)).size < 20) from += 1;
      const middle = picture.subarray(from, from + 30);
      expect(middle).toHaveLength(30);
      expect(disk.includes(picture.subarray(0, 20))).toBe(false);
      expect(disk.includes(middle)).toBe(false);
    }
    // The search does find what is meant to be readable, so finding nothing above means something.
    expect(disk.includes(sha256(Buffer.from(uploads[0]!.files[0]!.base64, 'base64')))).toBe(true);
  });

  test('after a restart it accepts pictures, labels and calls for help while locked, but opens nothing', async () => {
    await start();
    await t.uploadAll();
    await t.parent();
    await t.restart();
    const said = { id: 'l1', from: at('16:09'), to: at('16:22'), label: 'homework' as const, words: 'volcano poster' };
    const told = { id: 'f1', minute: at('16:06'), what: 'someone-was-horrible' as const, pictureId: null };
    expect(await t.ok(t.nell, 'uploadMinute', copyOf(uploadAt('16:02'), 'blind', at('16:53')))).toMatchObject({ result: 'have-it' });
    expect(await t.ok(t.nell, 'sayWhatFor', said)).toEqual(await t.ok(t.nell, 'sayWhatFor', said));
    expect(await t.ok(t.nell, 'tellParents', told)).toEqual(await t.ok(t.nell, 'tellParents', told));
    expect((await t.call(t.nell, 'sayWhatFor', { ...said, words: 'something else' })).error).toBe('conflict');

    const jo = await t.signIn('Jo');
    expect((await t.call(jo, 'day', day)).status).toBe(423);
    expect((await t.call(t.nell, 'myDay', { localDate })).error).toBe('locked');
    expect((await t.call(jo, 'picture', { childId, pictureId: 'p-1602' })).error).toBe('locked');
    expect(await t.ok(jo, 'status', {})).toMatchObject({ unlocked: false, flagsNobodyOpened: [{ childId, flagId: 'f1' }] });
    expect((await t.call(jo, 'unlock', { passphrase: 'wrong' })).error).toBe('not-allowed');
    expect((await t.call(jo, 'day', day)).error).toBe('locked');

    await t.ok(jo, 'unlock', { passphrase: t.passphrase });
    const got = await t.ok(jo, 'day', day);
    expect(got.events).toHaveLength(uploads.length + 1);
    expect(got.labels).toHaveLength(1);
    expect(got.flags).toHaveLength(1);
    expect(got.holds).toHaveLength(1);
    await t.ok(jo, 'lockUp', {});
    expect((await t.call(jo, 'day', day)).error).toBe('locked');
  });

  test('a picture changed or swapped on the disk is never shown', async () => {
    await start();
    await t.uploadAll();
    const jo = await t.parent();
    const folder = join(t.dataDir, 'pictures');
    const [one, two] = t.pictureFiles();
    const [a, b] = [readFileSync(join(folder, one!)), readFileSync(join(folder, two!))];
    writeFileSync(join(folder, one!), b);
    writeFileSync(join(folder, two!), a.subarray(0, -1));
    const results = await Promise.all(uploads.flatMap((u) => u.files).map((f) => t.call(jo, 'picture', { childId, pictureId: f.pictureId })));
    // A swap between two copies of one drawing gives the same bytes, so at least the cut file must fail.
    expect(results.filter((r) => r.status === 500).length).toBeGreaterThanOrEqual(1);
    for (const r of results.filter((x) => x.status === 200)) expect(sha256(Buffer.from(r.body.base64, 'base64'))).toBe(r.body.picture.sha256);
  });

  test('a second server on the same folder will not start', async () => {
    await start();
    await expect(openStore({ dataDir: t.dataDir, household: t.home, finder: null, ledger: null, onFault: () => undefined })).rejects.toThrow(/locked/);
  });
});

describe('who may do what', () => {
  test('nobody without a sign-in, and each kind only its own calls', async () => {
    await start();
    await t.uploadAll();
    const jo = await t.parent();
    for (const token of [null, 'nonsense', t.secrets.get('Jo')!]) expect((await t.call(token, 'day', day)).status).toBe(401);
    expect((await t.call(null, 'signIn', { secret: t.nell })).status).toBe(401);
    expect((await t.call(t.nell, 'day', day)).status).toBe(403);
    expect((await t.call(t.nell, 'picture', { childId, pictureId: 'p-1602' })).status).toBe(403);
    expect((await t.call(t.nell, 'keep', { id: 'h', childId, deviceId, minute: at('16:06'), note: 'x', reviewOn: '2026-12-29' })).status).toBe(403);
    expect((await t.call(t.nell, 'unlock', { passphrase: t.passphrase })).status).toBe(403);
    expect((await t.call(jo, 'myDay', { localDate })).status).toBe(403);
    expect((await t.call(jo, 'uploadMinute', uploads[0]!)).status).toBe(403);
  });

  test('a child sees exactly the day the parents see, and nothing of the other child', async () => {
    await start();
    await t.uploadAll();
    const jo = await t.parent();
    const forParent = await t.ok(jo, 'day', day);
    expect(await t.ok(t.nell, 'myDay', { localDate })).toEqual(forParent);
    expect((await t.ok(t.nell, 'myPicture', { pictureId: 'p-1602' })).picture.id).toBe('p-1602');

    const others = await t.call(t.kit, 'myPicture', { pictureId: 'p-1602' });
    const never = await t.call(t.kit, 'myPicture', { pictureId: 'no-such' });
    expect(others.status).toBe(404);
    expect(others.body).toEqual(never.body);
    expect(await t.ok(t.kit, 'myDay', { localDate })).toMatchObject({ childId: 'kit', events: [] });
    // A parent who names the wrong child is refused too, and a laptop cannot name a child at all.
    expect((await t.call(jo, 'picture', { childId: 'kit', pictureId: 'p-1602' })).status).toBe(404);
    expect((await t.call(jo, 'label', { id: 'x', childId: 'kit', span: { deviceId, from: at('16:09'), to: at('16:10') }, label: 'homework' })).status).toBe(404);
    expect((await t.call(t.kit, 'myDay', { localDate, childId } as never)).status).toBe(400);
    expect((await t.ok(jo, 'audit', { limit: 100 })).filter((l) => l.action === 'refused' && l.who === 'laptop laptop-2')).toHaveLength(2);
  });

  test('a parent is asked again after 15 minutes away, on signing out, and when taken out of the file', async () => {
    await start();
    const jo = await t.parent();
    t.now += minutesLater(14);
    await t.ok(jo, 'status', {});
    t.now += minutesLater(16);
    expect((await t.call(jo, 'status', {})).status).toBe(401);
    const again = await t.signIn('Jo');
    await t.ok(again, 'signOut', {});
    expect((await t.call(again, 'status', {})).status).toBe(401);
    t.home.parents = ['Sam'];
    await t.restart();
    expect((await t.call(null, 'signIn', { secret: t.secrets.get('Jo')! })).status).toBe(401);
  });
});

describe('looking is written down', () => {
  test('one line for each sitting for the child, and every view in the audit', async () => {
    await start();
    await t.uploadAll();
    const jo = await t.parent();
    await t.ok(jo, 'day', day);
    await t.ok(jo, 'day', day);
    await t.ok(jo, 'picture', { childId, pictureId: 'p-1604' });
    const sam = await t.signIn('Sam');
    // Going straight to a picture, without opening the day, still counts.
    await t.ok(sam, 'picture', { childId, pictureId: 'p-1604' });
    await t.ok(t.nell, 'myPicture', { pictureId: 'p-1604' });

    const mine = await t.ok(t.nell, 'myDay', { localDate });
    expect(mine.looks.map((l) => [l.by, l.what, l.day])).toEqual([['Jo', 'looked', localDate], ['Sam', 'looked', localDate]]);
    const lines = (await t.ok(jo, 'audit', { limit: 100 })).filter((l) => l.action.startsWith('opened')).reverse();
    expect(lines.map((l) => [l.who, l.action, l.childId, l.subject])).toEqual([
      ['Jo', 'opened-day', childId, localDate], ['Jo', 'opened-day', childId, localDate], ['Jo', 'opened-picture', childId, 'p-1604'],
      ['Sam', 'opened-picture', childId, 'p-1604'], ['laptop laptop-1', 'opened-picture', childId, 'p-1604'], ['laptop laptop-1', 'opened-day', childId, localDate],
    ]);
    t.now += minutesLater(20);
    await t.ok(await t.signIn('Jo'), 'day', day);
    expect((await t.ok(t.nell, 'myDay', { localDate })).looks.filter((l) => l.by === 'Jo')).toHaveLength(2);
  });

  test('without the find part a day fails out loud, and pictures-only never says "no messages"', async () => {
    await start((home) => { home.finder = null; });
    await t.uploadAll();
    expect(await t.call(await t.parent(), 'day', day)).toMatchObject({ status: 501, error: 'not-built' });
    t.finder = picturesOnly;
    await t.restart();
    const { messages } = await t.ok(await t.parent(), 'day', day);
    expect(messages).toEqual([{ page: pages.rivers, rows: [], unreadableMinutes: 7 }]);
  });
});

describe('deleting', () => {
  test('an ordinary picture lasts seven days exactly, then its file, row and words are gone', async () => {
    await start();
    await t.uploadAll();
    await t.ok(t.nell, 'sayWhatFor', { id: 'l1', from: at('16:09'), to: at('16:22'), label: 'homework', words: 'volcano poster' });
    t.now = Date.parse(at('16:02')) + daysLater(7);
    let jo = await t.parent();
    expect((await t.ok(jo, 'day', day)).events).toHaveLength(uploads.length);
    expect((await t.ok(jo, 'status', {})).oldestOrdinaryPictureDays).toBe(7);
    t.now += minutesLater(1);
    expect((await t.ok(jo, 'day', day)).events).toHaveLength(uploads.length - 1);
    t.now += minutesLater(60);
    jo = await t.parent();
    expect(await t.ok(jo, 'day', day)).toMatchObject({ events: [], labels: [], sessions: [] });
    expect((await t.call(jo, 'picture', { childId, pictureId: 'p-1602' })).status).toBe(404);
    expect(t.pictureFiles()).toEqual([]);
    // Ids are readable while they last, so they show whether deleted rows are really overwritten.
    await t.stop();
    expect(allBytes(t.dataDir).includes('e-1602')).toBe(false);
  });

  test('a laptop whose clock is far ahead does not make a picture last longer', async () => {
    await start();
    await t.ok(t.nell, 'uploadMinute', copyOf(uploadAt('16:02'), 'ahead', '2027-03-01T10:00:00Z'));
    t.now += daysLater(8);
    await t.store!.tidy();
    expect(t.pictureFiles()).toEqual([]);
  });

  test('files left by a crash are removed, and recorded ones are not', async () => {
    await start();
    await t.uploadAll();
    writeFileSync(join(t.dataDir, 'pictures', 'left-over.part'), 'x');
    await t.restart();
    expect(t.pictureFiles()).toHaveLength(uploads.flatMap((u) => u.files).length);
  });
});

describe('keeping', () => {
  const keepIt = { id: 'h1', childId, deviceId, minute: at('16:06'), note: 'Told <b>the form teacher</b> on 15 December', reviewOn: '2026-12-29' };

  test('ten minutes before to five after outlast the seven days, even when the keeping time is cut to one', async () => {
    await start();
    await t.uploadAll();
    const jo = await t.parent();
    const hold = await t.ok(jo, 'keep', keepIt);
    expect(await t.ok(jo, 'keep', keepIt)).toEqual(hold);
    const held = uploads.filter((u) => isHeld([hold], deviceId, u.event.minute));
    expect(hold.fingerprints).toEqual(held.flatMap((u) => u.event.pictures).map((p) => ({ pictureId: p.id, sha256: p.sha256 })));
    expect(held.map((u) => u.event.minute.slice(11, 16))).toEqual(['16:02', '16:03', '16:04', '16:05', '16:06', '16:09', '16:10', '16:11']);

    t.home.choices = { ...t.home.choices, keepDays: 1 };
    t.now += daysLater(9);
    await t.restart();
    const later = await t.parent();
    const got = await t.ok(later, 'day', day);
    expect(got.events.map((e) => e.id)).toEqual(held.map((u) => u.event.id));
    expect(got.holds).toEqual([hold]);
    expect((await t.ok(t.nell, 'myDay', { localDate })).holds).toEqual([hold]);
    for (const { pictureId, sha256: print } of hold.fingerprints) {
      expect(sha256(Buffer.from((await t.ok(later, 'picture', { childId, pictureId })).base64, 'base64'))).toBe(print);
    }
  });

  test('a picture that arrives a week late into a held stretch is held too', async () => {
    await start();
    await t.ok(t.nell, 'uploadMinute', uploadAt('16:02'));
    await t.ok(t.nell, 'tellParents', { id: 'f1', minute: at('16:06'), what: 'someone-was-horrible', pictureId: 'p-1604' });
    t.now += daysLater(8);
    expect(await t.ok(t.nell, 'uploadMinute', uploadAt('16:04'))).toMatchObject({ result: 'have-it' });
    expect(await t.ok(t.nell, 'uploadMinute', uploadAt('16:20'))).toMatchObject({ result: 'discard' });
    const got = await t.ok(await t.parent(), 'day', day);
    expect(got.holds[0]!.fingerprints.map((f) => f.pictureId)).toEqual(['p-1602', 'p-1604']);
    expect(got.flags[0]!.raisedBy).toMatchObject({ who: 'child', pictureId: 'p-1604' });
  });

  test('letting go, or seven days of silence after the review day, lets the pictures go', async () => {
    await start();
    await t.uploadAll();
    let jo = await t.parent();
    await t.ok(jo, 'keep', keepIt);
    t.now = Date.parse('2026-12-27T12:00:00Z');
    jo = await t.parent();
    expect((await t.ok(jo, 'status', {})).keepsToReview).toEqual([{ childId, holdId: 'h1', reviewOn: '2026-12-29', goesAfter: '2027-01-05' }]);
    await t.ok(jo, 'renewKeep', { childId, holdId: 'h1', reviewOn: '2027-01-10' });
    expect((await t.call(jo, 'renewKeep', { childId, holdId: 'h1', reviewOn: '2027-06-01' })).status).toBe(400);
    t.now = Date.parse('2027-01-17T12:00:00Z');
    expect((await t.ok(await t.parent(), 'day', day)).events).toHaveLength(8);
    t.now = Date.parse('2027-01-18T12:00:00Z');
    const got = await t.ok(await t.parent(), 'day', day);
    expect(got.events).toEqual([]);
    expect(got.holds[0]!.released!.by).toMatch(/Nobody/);
    expect(t.pictureFiles()).toEqual([]);
  });

  test('a flag stays until a parent has opened it, and the first to open it stays named', async () => {
    await start();
    await t.ok(t.nell, 'tellParents', { id: 'f1', minute: at('16:06'), what: 'someone-was-horrible', pictureId: null });
    t.now += daysLater(40);
    const jo = await t.parent();
    expect((await t.ok(jo, 'sawFlag', { childId, flagId: 'f1' })).seen!.by).toBe('Jo');
    expect((await t.ok(await t.signIn('Sam'), 'sawFlag', { childId, flagId: 'f1' })).seen!.by).toBe('Jo');
    t.now += daysLater(8);
    expect((await t.ok(await t.parent(), 'day', day)).flags).toEqual([]);
  });

  test('export gives the chosen pictures untouched, with nothing that can run, and tells the child', async () => {
    await start();
    await t.uploadAll();
    const nasty = copyOf(uploadAt('16:02'), 'nasty', at('16:07'));
    nasty.event.windows[0]!.shown!.page = { ...pages.volcano, title: '</dd><script>alert(1)</script>' };
    await t.ok(t.nell, 'uploadMinute', nasty);
    const jo = await t.parent();
    await t.ok(jo, 'keep', keepIt);
    const { html, name } = await t.ok(jo, 'exportKeep', { childId, holdId: 'h1', pictureIds: ['p-1604', 'pnasty'] });
    expect(name).toBe('kept-pictures-2026-12-15.html');
    const pictures = [...html.matchAll(/data:image\/jpeg;base64,([^"]+)/g)].map((m) => m[1]);
    expect(pictures).toEqual([uploadAt('16:04').files[0]!.base64, nasty.files[0]!.base64]);
    expect(html).toContain(uploadAt('16:04').event.pictures[0]!.sha256);
    expect(html).not.toMatch(/<script|<b>/);
    expect(html).toContain('2 of 9 kept pictures');
    // Outside the kept stretch, the other child's, and after letting go: all refused.
    expect((await t.call(jo, 'exportKeep', { childId, holdId: 'h1', pictureIds: ['p-1620'] })).status).toBe(404);
    expect((await t.call(jo, 'exportKeep', { childId: 'kit', holdId: 'h1', pictureIds: ['p-1604'] })).status).toBe(404);
    expect((await t.call(t.nell, 'exportKeep', { childId, holdId: 'h1', pictureIds: ['p-1604'] })).status).toBe(403);
    expect((await t.ok(t.nell, 'myDay', { localDate })).looks.map((l) => l.what)).toContain('exported');
    await t.ok(jo, 'releaseKeep', { childId, holdId: 'h1' });
    expect((await t.call(jo, 'exportKeep', { childId, holdId: 'h1', pictureIds: ['p-1604'] })).error).toBe('conflict');
  });
});
