import { copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createKey } from '@leftajar/release';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { throwawayReleases } from '../scripts/throwaway.ts';

/** Every key here is made for the test. The production key is never looked for. */
let work: string;
beforeEach(() => { work = mkdtempSync(join(tmpdir(), 'leftajar-throwaway-')); });
afterEach(() => { rmSync(work, { recursive: true, force: true }); });

/** Stops at the project's tests, the first thing a release does, so an accepted key costs no build. */
const accepted = 'the key was accepted';
const make = (key: string, productionSettings?: string): Promise<unknown> => throwawayReleases({
  directory: join(work, 'made'), key, versions: ['0.1.0', '0.1.1'], test: () => { throw new Error(accepted); }, ...(productionSettings ? { productionSettings } : {}),
});

test('the production key is refused wherever it lies, and nothing is made', async () => {
  const safe = join(work, 'safe');
  const real = join(safe, 'signing.pem');
  const settings = join(work, 'settings.json');
  writeFileSync(settings, JSON.stringify({ extensionId: createKey(real) }));
  mkdirSync(join(work, 'restored'));
  const copy = join(work, 'restored/throwaway.pem');
  copyFileSync(real, copy);
  const hardLink = join(work, 'restored/linked.pem');
  linkSync(real, hardLink);
  symlinkSync(safe, join(work, 'innocent'));

  for (const key of [real, copy, hardLink, join(work, 'innocent/signing.pem')]) {
    await expect(make(key, settings), key).rejects.toThrow('That is the production key');
    expect(existsSync(join(work, 'made')), key).toBe(false);
  }
});

test('a throwaway key is accepted beside the real settings, whether new or used before', async () => {
  const key = join(work, 'throwaway.pem');
  await expect(make(key)).rejects.toThrow(accepted);
  expect(existsSync(key)).toBe(true);
  rmSync(join(work, 'made'), { recursive: true });
  await expect(make(key)).rejects.toThrow(accepted);
});
