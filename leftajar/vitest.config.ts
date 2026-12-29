import { availableParallelism } from 'node:os';
import { defineConfig } from 'vitest/config';

// Two on GitHub's small computers, and beside the browser tests, where real minutes pass and a busy computer fails them.
const maxWorkers = Number(process.env['VITEST_MAX_WORKERS']) || (process.env['CI'] ? 2 : Math.max(2, availableParallelism() - 4));

export default defineConfig({
  test: { include: ['*/{src,test}/**/*.test.ts'], environment: 'node', testTimeout: 15_000, maxWorkers },
});
