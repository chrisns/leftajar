import type { Engine } from './engine.ts';

/** Stands where the chosen engine goes. scripts/build.ts replaces it, and refuses to build without a choice. */
export const engine: Engine = {
  decide: () => { throw new Error('No engine was built in. Run: node scripts/build.ts <engine package>'); },
};
