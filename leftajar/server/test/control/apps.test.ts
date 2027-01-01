import { appSite, appUrl, type LaptopApps } from '@leftajar/contract';
import { expect, test } from 'vitest';
import { checking, day, drafts, everything, failsAs, ready } from './helpers.ts';

const chess = 'com.example.chess';
const apps: LaptopApps = { guard: 'on', version: '1', apps: [{ app: chess, name: 'Chess for Zebras' }], used: [{ day: '2026-12-08', app: chess, seconds: 600 }] };

test('a parent sees what each laptop said of its apps last, and it is sealed and goes with the days', async () => {
  const { alex, blue, control, clock, dataDir } = await ready();
  expect((await control()).laptops[0]!.apps).toBeUndefined();
  await blue.call('sendApps', apps);
  await blue.call('sendApps', { ...apps, guard: 'away' });
  expect((await control()).laptops[0]!.apps).toEqual({ ...apps, guard: 'away', at: new Date(clock.now).toISOString() });
  expect(everything(dataDir).includes('Chess for Zebras')).toBe(false);
  await expect(alex.call('sendApps' as never, apps as never)).rejects.toEqual(failsAs('forbidden'));
  clock.now += 8 * day;
  expect((await control()).laptops[0]!.apps).toBeUndefined();
});
test('rules with apps are held back from a laptop that does not know them, and its parents are told', async () => {
  const { alex, blue, control } = await ready();
  const { rules } = await control();
  const draft = { ...drafts.juniper, apps: [{ app: chess, name: 'Chess', kind: 'just-play' as const, minutes: 30 }] };
  const saved = await alex.call('saveRules', { childId: 'juniper', basedOn: rules.at(-1)!.version, from: 'today', draft });
  await blue.call('checkIn', checking());
  expect((await control()).laptops[0]!.rulesRefused).toContain('Android apps');
  expect((await blue.call('myRules', { knows: ['apps'] })).rules.at(-1)).toMatchObject({ version: saved.version, apps: draft.apps });
  await blue.call('checkIn', checking({ knows: ['apps'], rulesVersion: saved.version }));
  expect((await control()).laptops[0]!.rulesRefused).toBeNull();
});
test('a child can ask for an app, and a yes opens that one', async () => {
  const { alex, blue } = await ready();
  await blue.call('ask', { kind: 'site', id: 'ask-app', at: '2026-12-08T17:00:00Z', words: null, url: appUrl(chess), title: 'Chess' });
  await alex.call('answerAsk', { askId: 'ask-app', says: 'yes', note: null, minutes: null, open: { site: appSite(chess), as: 'just-play', until: '2026-12-08T18:00:00Z' } });
  expect((await blue.call('checkIn', checking())).orders.map((o) => o.what)).toContainEqual(expect.objectContaining({ kind: 'open-site', site: appSite(chess), as: 'just-play' }));
});
