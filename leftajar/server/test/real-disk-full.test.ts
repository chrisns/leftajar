// US7: the server's disk fills, completely, and is emptied again. Made-up children and pictures.
import { execFileSync, spawnSync } from 'node:child_process';
import { closeSync, fsyncSync, mkdirSync, openSync, rmSync, statfsSync, writeSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { expect, onTestFinished, test } from 'vitest';
import { beat, failsAs, minute, minuteAt, pictureFiles, setUp, shown, start, temporary } from './helpers.ts';

const onMac = process.platform === 'darwin';
/** Linux lets only an administrator add a disk. The CI runner can be one without a password. */
const asAdmin = (...words: string[]): void => { execFileSync('sudo', ['-n', ...words]); };
const canAddDisk = onMac || (process.platform === 'linux' && (process.env['CI'] !== undefined || spawnSync('sudo', ['-n', 'true']).status === 0));

/** A real disk of 40 MB, held in a file and thrown away afterwards. Nobody's own disk is filled. */
function smallDisk(): string {
  const directory = temporary();
  const mount = join(directory, 'disk');
  const image = join(directory, 'small.dmg');
  mkdirSync(mount);
  if (onMac) {
    execFileSync('hdiutil', ['create', '-quiet', '-size', '40m', '-fs', 'HFS+', '-volname', 'leftajar-test', image]);
    execFileSync('hdiutil', ['attach', '-quiet', '-nobrowse', '-mountpoint', mount, image]);
  } else {
    execFileSync('truncate', ['-s', '40M', image]);
    execFileSync('mkfs.ext4', ['-q', '-F', '-m', '0', image]); // -m 0: no room held back for an administrator
    asAdmin('mount', '-o', 'loop', image, mount);
    asAdmin('chown', `${process.getuid!()}:${process.getgid!()}`, mount);
  }
  // Runs before the folder is removed: the last asked for goes first.
  onTestFinished(() => { if (onMac) execFileSync('hdiutil', ['detach', '-quiet', '-force', mount]); else asAdmin('umount', mount); }, 60_000);
  return mount;
}
/** Writes to the file until the disk has no more than this free. */
function fill(file: string, leave: number): void {
  const out = openSync(file, 'a');
  try {
    for (let size = 1 << 20; size >= 512; size >>= 1) {
      const block = Buffer.alloc(size, 1);
      for (;;) {
        const { bavail, bsize } = statfsSync(dirname(file));
        if (bavail * bsize - size < leave) break;
        try { writeSync(out, block); fsyncSync(out); } catch { break; }
      }
    }
  } finally { closeSync(out); }
}

// In CI it always runs, so it fails there and is not left out if the disk cannot be made.
test.runIf(canAddDisk)('a full disk takes pictures first and then everything, and it all comes back when there is room', async () => {
  const disk = smallDisk();
  const dataDir = join(disk, 'data');
  const filler = join(disk, 'filler');
  const first = await setUp({ dataDir });
  const laptop = await first.laptop();
  const parent = await first.parent();
  /** About 80 kB on the disk. */
  const picture = (at: number) => minuteAt(at, [shown(undefined, undefined, 'w'.repeat(2000))]);
  const openDay = () => parent.call('day', { childId: 'juniper', localDate: null });
  await laptop.call('sendMinute', picture(start));

  // Nearly full: a picture does not fit, and small things are still saved.
  fill(filler, 60_000);
  const waiting = picture(start + minute);
  await expect(laptop.call('sendMinute', waiting)).rejects.toEqual(failsAs('internal'));
  expect(pictureFiles(dataDir)).toHaveLength(2); // No part of the one that failed.
  await laptop.call('heartbeat', beat({ waiting: 1 }));
  expect((await openDay()).laptops[0]!.minutes).toHaveLength(1);
  expect(first.onInternalError.mock.calls).toEqual([[expect.objectContaining({ code: 'ENOSPC' })]]);
  first.onInternalError.mockClear();

  // Full. The hourly clean-up empties SQLite's log, which until then has room of its own.
  await first.family.cleanUp();
  fill(filler, 0);
  first.clock.now += 61 * minute; // So that opening the day has to be written down again.
  await expect(laptop.call('heartbeat', beat({ waiting: 2 }))).rejects.toEqual(failsAs('internal'));
  await expect(openDay()).rejects.toEqual(failsAs('internal')); // A look that cannot be noted is not given.
  await expect(parent.call('removeLaptop', { deviceId: laptop.deviceId })).rejects.toEqual(failsAs('internal'));
  await parent.call('overview', {}); // Only reads, so the page still opens.
  expect(first.onInternalError.mock.calls).toEqual(Array.from({ length: 3 }, () => [expect.objectContaining({ errcode: 13 })]));
  first.onInternalError.mockClear();

  // Room again: the same server goes on by itself.
  rmSync(filler);
  await laptop.call('heartbeat', beat({ waiting: 1 })); // Still joined: the removal that failed did not half happen.
  await laptop.call('sendMinute', waiting);
  expect((await openDay()).laptops[0]!.minutes).toHaveLength(2);

  // A restart with no room. It may refuse to start, and then it is tried again later. It must not lose anything.
  await first.close();
  fill(filler, 0);
  const restart = () => setUp({ dataDir, key: first.key, releaseDir: first.releaseDir, at: first.clock.now });
  await restart().then((server) => server.close(), () => undefined);

  rmSync(filler);
  const again = await restart();
  const call = again.as(laptop.token);
  await call('sendMinute', picture(start + 2 * minute));
  expect((await call('myDay', { localDate: null })).laptops[0]!.minutes).toHaveLength(3);
  expect(pictureFiles(dataDir)).toHaveLength(6);
}, 60_000);
