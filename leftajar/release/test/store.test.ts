import { describe, expect, test } from 'vitest';
import { manifestUpdateUrl, readManifest } from '../src/check-package.ts';
import { forStore } from '../src/store.ts';

const files = (more: object = {}, code = '') => new Map([
  ['manifest.json', Buffer.from(JSON.stringify({ manifest_version: 3, name: 'A', version: '0.3.0', minimum_chrome_version: '140', update_url: manifestUpdateUrl, background: { service_worker: 'worker.js' }, ...more }))],
  ['worker.js', Buffer.from(code)],
]);
const hidden = { baseAddress: 'https://home.example.org', names: ['Juniper'] };

describe('the package for the Chrome Web Store', () => {
  test('is the release without its update address, and nothing else is changed', () => {
    const given = files();
    const made = forStore(given, '0.3.0', hidden);
    const { update_url: address, ...rest } = readManifest(given);
    expect(address).toBe(manifestUpdateUrl);
    expect(readManifest(made)).toEqual(rest);
    expect(made.get('worker.js')).toBe(given.get('worker.js'));
  });
  test('is refused with a name, our address or a permission nobody agreed', () => {
    for (const bad of [files({}, '"Juniper"'), files({}, '"home.example.org"'), files({ permissions: ['cookies'] })]) expect(() => forStore(bad, '0.3.0', hidden)).toThrow('must not go to the store');
  });
});
