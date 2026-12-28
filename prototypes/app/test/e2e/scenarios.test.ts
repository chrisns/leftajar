import { createRealHome, printLog, printVerdict, run, scenarios } from '@prototype/sim';
import { afterAll, describe, expect, test, vi } from 'vitest';
import { decide } from '../../src/engine/index.ts';
import { extensionMachine, outOfReach } from '../support/sim-laptop.ts';

const surprises: string[] = [];
afterAll(() => { expect(surprises).toEqual([]); });

const failures = async (name: string, extension: boolean): Promise<string[]> => {
  vi.spyOn(console, 'error').mockImplementation((...said: unknown[]) => { if (!said.some(outOfReach)) said.forEach((s) => { surprises.push(String(s)); }); });
  const scenario = scenarios.find((s) => s.name === name)!;
  const result = await run(scenario, { decide, createHome: createRealHome, ...(extension ? { createMachine: extensionMachine } : {}) });
  if (process.env['SHOW']) console.log(printVerdict(result) + (process.env['SHOW'] === 'all' ? printLog(result) : ''));
  return result.checks.filter((c) => !c.ok).map((c) => `${c.label}: ${c.detail.slice(0, 300)}`);
};
describe('real server, app engine, the simulator\'s own laptop', () => {
  for (const s of scenarios) test(s.name, async () => expect(await failures(s.name, false)).toEqual([]));
});
describe('real server, app engine, the real extension worker', () => {
  for (const s of scenarios) test.concurrent(s.name, async () => expect(await failures(s.name, true)).toEqual([]), 300_000);
});
