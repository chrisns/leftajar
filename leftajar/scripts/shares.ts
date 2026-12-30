// Which test files run in one share of the unit tests, such as --shard=2/3. Vitest goes by the names of the files, so one share could
// hold most of the slow ones. This goes by how long they take. Every file is in one share only, and one that is not named here counts as short.
import { relative } from 'node:path';
import { BaseSequencer, type TestSpecification } from 'vitest/node';

/** About how many seconds, on GitHub. A wrong one costs time and nothing else. */
const seconds: Record<string, number> = {
  'server/test/guesses.test.ts': 63,
  'extension/test/enforce/mended.test.ts': 56,
  'rules/test/properties.test.ts': 55,
  'extension/test/enforce/mended-clocks.test.ts': 45,
  'extension/test/enforce/counting.test.ts': 38,
  'server/test/process.test.ts': 22,
  'extension/test/enforce/home.test.ts': 19,
  'server/test/access.test.ts': 15,
  'extension/test/enforce/shutting.test.ts': 15,
  'server/test/control/reading.test.ts': 14,
  'extension/test/enforce/codes.test.ts': 13,
  'release/test/release.test.ts': 12,
  'server/test/control/orders.test.ts': 11,
  'extension/test/worker.test.ts': 10,
  'server/test/flood.test.ts': 10,
  'server/test/control/migration.test.ts': 10,
  'extension/test/two-months.test.ts': 9,
  'server/test/days.test.ts': 8,
  'server/test/keep.test.ts': 8,
  'extension/test/real-server.test.ts': 8,
  'server/test/heavy.test.ts': 8,
  'extension/test/away.test.ts': 7,
  'server/test/control/rules.test.ts': 6,
  'extension/test/enforce/copies.test.ts': 6,
  'server/test/limits.test.ts': 6,
  'server/test/lost-or-stuck.test.ts': 5,
  'server/test/updates.test.ts': 5,
  'server/test/pictures.test.ts': 5,
  'server/test/control/mended.test.ts': 5,
};
/** The first share of a fresh install checks the types and builds as well. In the same seconds. */
const besides = 50;

/** The files in share `n` of `of`. The next slowest always goes to the share with the least to do. */
export function filesOf(files: readonly string[], n: number, of: number): string[] {
  const long = (file: string): number => seconds[file] ?? 1;
  const shares = Array.from({ length: of }, (_, i) => ({ seconds: i === 0 ? besides : 0, files: [] as string[] }));
  for (const file of files.toSorted((a, b) => long(b) - long(a) || (a < b ? -1 : 1))) {
    const least = shares.reduce((a, b) => (b.seconds < a.seconds ? b : a));
    least.seconds += long(file);
    least.files.push(file);
  }
  return shares[n - 1]!.files;
}

export class ByTime extends BaseSequencer {
  #name(spec: TestSpecification): string { return relative(this.ctx.config.root, spec.moduleId); }
  override async shard(specs: TestSpecification[]): Promise<TestSpecification[]> {
    const { index, count } = this.ctx.config.shard!;
    const mine = new Set(filesOf(specs.map((spec) => this.#name(spec)), index, count));
    return specs.filter((spec) => mine.has(this.#name(spec)));
  }
  /** The slowest first, so that none is left to run by itself at the end. */
  override async sort(specs: TestSpecification[]): Promise<TestSpecification[]> {
    return specs.toSorted((a, b) => (seconds[this.#name(b)] ?? 1) - (seconds[this.#name(a)] ?? 1));
  }
}
