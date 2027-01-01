import { expect, test } from 'vitest';
import { appDomain, appIn, AppRule, appUrl, builtInSites, closest, covers, readAddress, RulesDraft, Site, whatIsWrongWith } from '../src/index.ts';
import { exampleRules } from '../src/example.ts';

const names = ['com.example.chess', 'com.mojang.minecraftEDU', 'org.a_b.C1.D_e', 'com.android.settings', 'com.' + 'a'.repeat(110)];

test('an app becomes an address that a rule for a site can name, and comes back as it was', () => {
  for (const app of names) {
    expect(Site.safeParse({ domain: appDomain(app), path: null }).success, app).toBe(true);
    expect([new URL(appUrl(app)).hostname, readAddress(appUrl(app)).kind, appIn(appDomain(app))]).toEqual([appDomain(app), 'web', app]);
    expect(closest(builtInSites, appUrl(app))).toBeNull();
  }
  expect(new Set(names.map(appDomain)).size).toBe(names.length);
  expect(['example.org', 'x.com-0a.android-app.invalid', 'com-3a.android-app.invalid', 'com.android-app.invalid', 'android-app.invalid'].map(appIn)).toEqual([null, null, null, null, null]);
});
test('a rule for one app says nothing of another whose name starts the same', () => {
  expect(covers({ domain: appDomain('com.example'), path: null }, appUrl('com.example.game'))).toBe(false);
  expect(covers({ domain: appDomain('com.example.game'), path: null }, appUrl('com.example.game'))).toBe(true);
});
test('rules with apps', () => {
  const chess = AppRule.parse({ app: 'com.example.chess', name: 'Chess', kind: 'just-play', minutes: 30 });
  expect(whatIsWrongWith(RulesDraft.parse({ ...exampleRules.juniper, apps: [chess] }))).toBeNull();
  expect(RulesDraft.safeParse({ ...exampleRules.juniper, apps: [chess, { ...chess, kind: 'school' }] }).success).toBe(false);
  for (const wrong of ['chess', 'com..a', 'com.example/x', 'com.ex-ample.a', '']) expect(AppRule.safeParse({ ...chess, app: wrong }).success, wrong).toBe(false);
});
