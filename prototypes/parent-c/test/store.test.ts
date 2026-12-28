import { expect, test } from 'vitest';
import { createFake } from '../src/fake.ts';
import { giveTime } from '../src/plan.ts';
import { createStore } from '../src/store.ts';
import type { SceneName } from '../src/scenes.ts';

const J = 'child-juniper';
const R = 'child-rowan';
const open = async (scene: SceneName = 'school') => {
  let ms = 0;
  const fake = createFake({ scene, clock: () => ms });
  const store = createStore(fake.call, () => ms, () => {});
  await store.load();
  return { fake, store, wait: (by: number) => { ms += by; } };
};
type Page = Awaited<ReturnType<typeof open>>;
const moveEnd = ({ store }: Page, childId: string, to: string): void =>
  store.editPlan(childId, { ...store.planOnScreen(childId), leisureWindows: [{ from: '16:00', to }] });
const saveFirst = ({ store }: Page): Promise<boolean> => { const [option] = store.scopes(); return store.saveEdits(option!.scope, option!.label); };
const give = ({ store }: Page, childId: string): Promise<boolean> => {
  const { grants } = giveTime(store.policyOf(childId), store.now(), store.leftSeconds(childId), 15, () => crypto.randomUUID());
  return store.command([childId], grants.map((grant) => ({ type: 'grant', grant })), 'given');
};

test('both children, with time left and requests', async () => {
  const { store } = await open();
  expect(store.children.map((c) => [c.name, store.leftSeconds(c.childId) / 60])).toEqual([['Juniper', 28], ['Rowan', 4]]);
  expect(store.requests).toHaveLength(2);
});
test('an edit saves nothing until told, then changes just today', async () => {
  const page = await open();
  moveEnd(page, R, '19:00');
  expect(page.fake.inspect()[1]!.policy.version).toBe(1);
  expect(page.store.scopes().map((s) => s.label)).toEqual(['Just today', 'Mon to Fri']);
  expect(await saveFirst(page)).toBe(true);
  expect(page.store.planOnScreen(R).leisureWindows[0]!.to).toBe('19:00');
  expect(page.fake.inspect()[1]!.policy.plans['school']!.leisureWindows[0]!.to).toBe('18:00');
});
test('the school week changes for every school day', async () => {
  const page = await open();
  page.store.show('week');
  moveEnd(page, J, '20:00');
  expect(page.store.scopes().map((s) => s.label)).toEqual(['Mon to Fri', 'Only Tuesdays']);
  await saveFirst(page);
  expect(page.fake.inspect()[0]!.policy.plans['school']!.leisureWindows[0]!.to).toBe('20:00');
});
test('giving time in the middle of an edit does not look like a rival', async () => {
  const page = await open();
  moveEnd(page, J, '20:00');
  expect(await give(page, J)).toBe(true);
  expect(await saveFirst(page)).toBe(true);
  const { policy } = page.fake.inspect()[0]!;
  expect(policy.grants).toHaveLength(1);
  expect(policy.plans['only-2026-12-08']!.leisureWindows[0]!.to).toBe('20:00');
});
test('a rival change to the same hours is refused once, and the edit kept', async () => {
  const page = await open();
  moveEnd(page, R, '19:00');
  page.fake.otherParentSaves(R);
  expect(await saveFirst(page)).toBe(false);
  expect(page.store.notice).toMatchObject({ bad: true, text: expect.stringMatching(/other parent changed something first/) });
  expect(page.store.edits.size).toBe(1);
  expect(await saveFirst(page)).toBe(true);
});
test('a pause is waiting until the laptop obeys', async () => {
  const page = await open();
  await page.store.command([J], [{ type: 'lock', until: null, note: null }], 'sent');
  expect(page.store.waiting.get(J)).toBe(true);
  page.wait(2000);
  await page.store.load();
  expect(page.store.waiting.has(J)).toBe(false);
  expect(page.store.childOf(J).devices[0]!.locked).toBe(true);
});
test('a silent laptop is called silent, and a lost server is not called saved', async () => {
  const page = await open('holiday');
  expect(page.store.children.map((c) => c.devices.every(page.store.isSilent))).toEqual([false, true]);
  page.fake.setNetwork(false);
  expect(await give(page, J)).toBe(false);
  expect(page.store.notice?.bad).toBe(true);
});
