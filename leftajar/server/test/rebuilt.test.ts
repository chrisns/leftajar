import { expect, test } from 'vitest';
import { setUp } from './helpers.ts';

test('a rebuilt server gives a laptop its old place, and another child or laptop a different one', async () => {
  const before = await (await setUp()).laptop('juniper', 'install-1');
  const rebuilt = await setUp();
  const place = async (childId: string, installId: string): Promise<string> => (await rebuilt.laptop(childId, installId)).deviceId;
  expect(await place('juniper', 'install-1')).toBe(before.deviceId);
  expect(await place('rowan', 'install-1')).not.toBe(before.deviceId);
  expect(await place('juniper', 'install-2')).not.toBe(before.deviceId);
});
