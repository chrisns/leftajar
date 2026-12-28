import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const read = (path: string): string[] => readFileSync(new URL(path, import.meta.url), 'utf8').split('\n').map((line) => line.trim()).filter(Boolean);
/** 0.1's own lines that ours leaves out on purpose. Any other missing line means 0.1 has changed since we copied it. */
const replaced = {
  'family.ts': (line: string) => /^import |^const core: Core = |^await cleanUp\(core, 0\);|^handlers: createHandlers\(|^cleanUp: \(\) => track|^const bodyLimits: |^return new Request\(request\.url/.test(line),
  'http.ts': (line: string) => /^const request = asRequest\(|^function asRequest\(|^return new Request\(origin/.test(line),
};
test.each(['family.ts', 'http.ts'] as const)('our copy of 0.1\'s %s is not out of date', (file) => {
  const ours = new Set(read('../src/' + file));
  expect(read('../../../leftajar/server/src/' + file).filter((line) => !ours.has(line) && !replaced[file](line))).toEqual([]);
});
