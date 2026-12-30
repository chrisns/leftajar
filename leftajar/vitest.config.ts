import { availableParallelism } from 'node:os';
import { defineConfig } from 'vitest/config';
import { ByTime } from './scripts/shares.ts';

// All there is on GitHub, where nothing else runs. Few beside the browser tests, where real minutes pass and a busy computer fails them.
const maxWorkers = Number(process.env['VITEST_MAX_WORKERS']) || (process.env['CI'] ? availableParallelism() : Math.max(2, availableParallelism() - 4));

const all = ['*/{src,test}/**/*.test.ts'];
/** How slow a guess is, and how much at once the server bears, is what these are about. */
const slowOnPurpose = ['server/test/{flood,guesses,heavy,process}.test.ts'];

// A minute, so that a busy computer is slow and not wrong. A test that hangs still fails.
export default defineConfig({
  test: {
    environment: 'node', testTimeout: 60_000, maxWorkers, sequence: { sequencer: ByTime },
    projects: [
      { extends: true, test: { name: 'real hashing', include: slowOnPurpose } },
      { extends: true, test: { name: 'tests', include: all, exclude: ['**/node_modules/**', ...slowOnPurpose], setupFiles: ['scripts/hash-once.ts'] } },
    ],
  },
});
