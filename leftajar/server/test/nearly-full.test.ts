import type * as Files from 'node:fs/promises';
import { statfs } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test, vi } from 'vitest';
import { setUp } from './helpers.ts';

// Never the real disk of whoever runs this, which may itself be nearly full.
vi.mock('node:fs/promises', async (original) => ({ ...await original<typeof Files>(), statfs: vi.fn() }));

test('a parent is told when the disk with the pictures has under a tenth free', async () => {
  const { parent, dataDir } = await setUp();
  const { call } = await parent();
  const free = async (bavail: number): Promise<unknown> => {
    // bfree also counts room that only the system may use, so it must not be what is looked at.
    vi.mocked(statfs).mockResolvedValue({ blocks: 1000, bavail, bfree: 500 } as never);
    return (await call('overview', {})).homeNearlyFull;
  };
  expect([await free(110), await free(100), await free(90)]).toEqual([false, false, true]);
  expect(statfs).toHaveBeenLastCalledWith(join(dataDir, 'pictures'));
  vi.mocked(statfs).mockRejectedValue(new Error('ENOSYS')); // The page must still open.
  expect((await call('overview', {})).homeNearlyFull).toBe(false);
});
