import { readFileSync } from 'node:fs';
import { beforeEach, expect, it, onTestFinished, vi } from 'vitest';
import { readSaved } from '../src/state.ts';
import { FakeChrome } from './fake-chrome.ts';

/** Just enough of a page for setup.ts. Anything not here throws. */
class Part {
  children: Part[] = [];
  textContent = '';
  readonly name: string;
  constructor(name: string) { this.name = name; }
  append(...more: Part[]): void { this.children.push(...more); }
  replaceChildren(...all: Part[]): void { this.children = all; }
  addEventListener(): void { /* nothing is pressed here */ }
  setAttribute(): void { /* not looked at here */ }
  get words(): string { return [this.textContent, ...this.children.map((c) => c.words)].join('\n'); }
}

const joined = { deviceId: crypto.randomUUID(), token: 't'.repeat(40), childName: 'Robin', typedOrigin: null };
let chrome: FakeChrome;
let main: Part;
beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  chrome = new FakeChrome(Date.now);
  main = new Part('main');
  vi.stubGlobal('chrome', chrome.api);
  vi.stubGlobal('document', { createElement: (name: string) => new Part(name), querySelector: () => main });
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  onTestFinished(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });
});
const silent = (): void => { chrome.managed.get = () => new Promise(() => undefined); };
/** Opens the page and gives it a minute. */
async function open(): Promise<void> {
  await import('../src/setup.ts');
  await vi.advanceTimersByTimeAsync(60_000);
}

it('says a laptop has joined even if Chrome never answers about the managed settings', async () => {
  chrome.local.kept = { joined };
  expect((await readSaved()).joined?.childName).toBe('Robin');
  silent();
  await open();
  expect(main.words).toContain('This laptop has joined. It belongs to Robin.');
  expect(main.words).not.toContain('One moment');
});

it.each([['not joined', {}], ['no longer known to the server', { joined, refused: true, helpLine: 'usual' }]])('waits for the managed settings on a laptop %s, and then asks for no address', async (_, kept) => {
  chrome.local.kept = kept;
  const answers = chrome.managed.get;
  chrome.managed.kept = { serverUrl: 'https://home.example' };
  silent();
  await open();
  expect(main.words).toContain('One moment');
  expect(main.words).not.toContain('Join this laptop');
  // A forgotten laptop still leads to the child's page, and so to Childline, whether or not Chrome ever answers.
  expect(main.words.includes('My pictures and Childline')).toBe('refused' in kept);
  expect(main.words.includes('Home has forgotten this laptop.')).toBe('refused' in kept);
  chrome.managed.get = answers;
  await vi.advanceTimersByTimeAsync(3000);
  expect(main.words).toContain('Join this laptop');
  expect(main.words.split('My pictures and Childline')).toHaveLength('refused' in kept ? 2 : 1);
  expect(main.words.includes('Pictures start when the laptop joins')).toBe(!('refused' in kept));
  // Before the code is typed: whose laptop it was, and what another child's code would delete.
  expect(main.words.includes('with a new code for Robin. Pictures not yet sent are then kept. A code for another child deletes them.')).toBe('refused' in kept);
  expect(main.words).not.toContain('One moment');
  expect(main.words).not.toContain('Server address');
});

it('names nobody in the pages themselves: what is there before any script runs is there in a home that chose none', () => {
  for (const page of ['setup.html', 'day.html', 'no-calls.html']) expect(readFileSync(new URL('../static/' + page, import.meta.url), 'utf8')).not.toMatch(/childline|0800/i);
});
it.each([['none', null], [null, null], ['Ring Auntie Sam', 'Ring Auntie Sam'], ['usual', '0800 1111']])('a forgotten laptop whose help line is %s', async (helpLine, says) => {
  chrome.local.kept = { joined, refused: true, helpLine };
  await open();
  expect(main.words).toContain('My pictures');
  if (says) expect(main.words).toContain(says);
  expect(/childline/i.test(main.words)).toBe(helpLine === 'usual');
});
