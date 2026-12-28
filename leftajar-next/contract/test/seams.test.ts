import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const root = new URL('../../', import.meta.url);
const seams = readFileSync(new URL('SEAMS.md', root), 'utf8');

test('every 0.1 file that SEAMS.md names is there', () => {
  const section = seams.split('## 0.1 files each module changes when merged')[1]!.split('\n## ')[0]!;
  const paths = [...section.matchAll(/`([\w./-]+\.(?:ts|json|css|yaml|md)|server\/Dockerfile)`/g)].map((m) => m[1]!)
    .filter((p) => p !== 'wire/0.2.0.json' && (p.includes('/') || ['package.json', 'INSTALL.md'].includes(p)));
  expect(paths.length).toBeGreaterThan(25);
  expect(paths.filter((p) => !existsSync(new URL('../leftajar/' + p, root)))).toEqual([]);
});
test('SEAMS.md is short, and nothing here uses a long dash', () => {
  expect(seams.split(/\s+/).filter(Boolean).length).toBeLessThan(900);
  const ours = readdirSync(new URL('contract/src/', root)).map((f) => readFileSync(new URL('contract/src/' + f, root), 'utf8'));
  const longDashes = [8211, 8212].map((code) => String.fromCodePoint(code));
  expect([seams, ...ours].filter((text) => longDashes.some((dash) => text.includes(dash)))).toEqual([]);
});
