import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, copyFileSync, cpSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';

const examples = {
  'addresses.env': 'addresses.env.example',
  'family.env': 'family.env.example',
  'household.json': 'household.example.json',
  'credentials.json': 'household.example.json',
};
const hasKubectl = spawnSync('kubectl', ['version', '--client']).status === 0;
let folder: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'leftajar-deploy-'));
  // Never the owner's own four files.
  cpSync(join(import.meta.dirname, '../../deploy'), folder, { recursive: true, filter: (path) => !(basename(path) in examples) });
  for (const [name, example] of Object.entries(examples)) copyFileSync(join(folder, example), join(folder, name));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

/** Each Deployment and its pod template: Kubernetes starts new pods when that changes. Only renders, and speaks to no cluster. */
function pods(): Map<string, string> {
  const rendered = execFileSync('kubectl', ['kustomize', folder], { encoding: 'utf8' });
  expect(rendered).not.toContain('filled-in');
  const deployments = rendered.split(/^---$/m).filter((part) => /^kind: Deployment$/m.test(part));
  return new Map(deployments.map((part) => [/^ {2}name: (\S+)$/m.exec(part)![1]!, part.slice(part.indexOf('\n  template:'))]));
}

it.skipIf(!hasKubectl).each([
  ['household.json', ['family']],
  ['family.env', ['family']],
  ['addresses.env', ['cloudflared', 'family', 'updates']],
  ['credentials.json', ['cloudflared']],
  ['cloudflared-config.yaml', ['cloudflared']],
])('an edited %s restarts what reads it, and nothing else', (name, readers) => {
  const before = pods();
  appendFileSync(join(folder, name), name.endsWith('.env') ? '\nEDITED=yes\n' : '\n');
  const changed = [...pods()].filter(([pod, template]) => template !== before.get(pod)).map(([pod]) => pod);
  expect(changed.sort()).toEqual(readers);
});
