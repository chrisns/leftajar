import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('the family page is served on https only, so a passphrase never crosses the network in clear', () => {
  const file = readFileSync(new URL('../../deploy/family-ingress.yaml', import.meta.url), 'utf8');
  const ingresses = file.split(/^---$/m).filter((part) => /^kind: Ingress$/m.test(part));
  expect(ingresses).toHaveLength(1);
  // The whole line: "web,websecure", or the word in a comment, would not do.
  expect(ingresses[0]).toMatch(/^ {4}traefik\.ingress\.kubernetes\.io\/router\.entrypoints: websecure$/m);
});
