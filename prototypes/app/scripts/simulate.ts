// Runs the simulator's scenarios through the assembled system: real server, app engine, real extension worker, pretend Chrome.
// Usage: node app/scripts/simulate.ts [scenario ...] [--model] [--log]
//   --model  use the simulator's own laptop instead of the extension, which is quicker
//   --log    print each story as well as the verdict
import { parseArgs } from 'node:util';
import { createRealHome, printLog, printVerdict, run, scenarios, type Result } from '@prototype/sim';
import { decide } from '../src/engine/index.ts';
import { extensionMachine, outOfReach } from '../test/support/sim-laptop.ts';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { model: { type: 'boolean', default: false }, log: { type: 'boolean', default: false } } });
const wanted = positionals.length > 0 ? scenarios.filter((s) => positionals.includes(s.name)) : scenarios;
if (wanted.length < new Set(positionals).size) {
  console.error('Scenarios: ' + scenarios.map((s) => s.name).join(', '));
  process.exit(2);
}
let failed = 0;
const report = console.error;
console.error = (...said: unknown[]) => { if (!said.some(outOfReach)) { failed += 1; report(...said); } };
const one = async (scenario: (typeof scenarios)[number]): Promise<Result | Error> => {
  try { return await run(scenario, { decide, createHome: createRealHome, ...(values.model ? {} : { createMachine: extensionMachine }) }); }
  catch (error) { return error instanceof Error ? error : new Error(String(error)); }
};
const results = wanted.map((scenario) => ({ scenario, result: one(scenario) })); // together: each spends most of its time waiting
for (const { scenario, result } of results) {
  const done = await result;
  if (done instanceof Error) {
    failed += 1;
    console.log(`FAIL ${scenario.name}: could not finish`, done);
    continue;
  }
  if (values.log) console.log('\n' + printLog(done));
  console.log(printVerdict(done));
  if (done.checks.some((c) => !c.ok)) failed += 1;
}
console.log(`${failed === 0 ? `All ${wanted.length} scenarios passed` : failed + ' faults or failed scenarios'}, with ${values.model ? "the simulator's own laptop" : 'the real extension worker'}`);
process.exit(failed > 0 ? 1 : 0);
