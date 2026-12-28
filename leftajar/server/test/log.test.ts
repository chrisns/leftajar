import { expect, onTestFinished, test, vi } from 'vitest';
import { logError } from '../src/serve.ts';

test('a logged error gives its name and where it happened, and never its words', () => {
  const printed = vi.spyOn(console, 'error').mockImplementation(() => {});
  onTestFinished(() => { printed.mockRestore(); });
  const logged = (error: unknown): string => {
    printed.mockClear();
    logError(error);
    return printed.mock.calls.flat().join('\n');
  };
  const address = 'https://castles.example/moat?q=drawbridge';

  const said = logged(new TypeError(`Could not read ${address}\nfrom ${address}`));
  expect(said).not.toMatch(/castles|drawbridge/);
  expect(said).toMatch(/^Internal error: TypeError \n\s+at .*log\.test\.ts:\d+/);

  const thrownWords = logged(address); // Anything can be thrown, not only an Error.
  expect(thrownWords).not.toMatch(/castles|drawbridge/);
  expect(thrownWords).toMatch(/^Internal error: Error \n\s+at /);
});
