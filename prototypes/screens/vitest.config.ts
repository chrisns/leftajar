import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { include: ['{contract,capture,store,find,review-a,review-b,fixtures,app}/**/*.test.ts'], environment: 'node', testTimeout: 15_000 },
});
