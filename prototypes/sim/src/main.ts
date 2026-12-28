import { parseArgs } from 'node:util';
import { engineNames, loadEngine, type EngineName } from './engines.ts';
import { createModelHome } from './home.ts';
import { printLog, printVerdict } from './print.ts';
import { createRealHome } from './real-home.ts';
import { run } from './run.ts';
import { scenarios } from './scenarios/index.ts';

const usage = `node sim/src/main.ts [scenario ...] [--engine stub|a|b|c|all] [--home model|server] [--quiet]
Scenarios: ${scenarios.map((s) => s.name).join(', ')}`;
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { engine: { type: 'string', default: 'stub' }, home: { type: 'string', default: 'model' }, quiet: { type: 'boolean', default: false } },
});
const engines = values.engine === 'all' ? engineNames : engineNames.filter((e) => e === values.engine);
const wanted = positionals.length > 0 ? scenarios.filter((s) => positionals.includes(s.name)) : scenarios;
if (engines.length === 0 || !['model', 'server'].includes(values.home) || wanted.length < new Set(positionals).size) {
  console.error(usage);
  process.exit(2);
}

let failed = false;
for (const engine of engines) {
  console.log(`\n##### engine ${engine}, ${values.home} home`);
  try { await runAll(engine); } catch (error) {
    failed = true;
    console.log('COULD NOT RUN', error);
  }
}
process.exit(failed ? 1 : 0);

async function runAll(engine: EngineName): Promise<void> {
  const decide = await loadEngine(engine);
  for (const scenario of wanted) {
    try {
      const result = await run(scenario, { decide, createHome: values.home === 'server' ? createRealHome : createModelHome });
      if (!values.quiet) console.log('\n' + printLog(result));
      console.log(printVerdict(result));
      failed ||= result.checks.some((c) => !c.ok);
    } catch (error) { // one crash must not hide the scenarios after it
      failed = true;
      console.log(`FAIL ${scenario.name}: could not finish`, error);
    }
  }
}
