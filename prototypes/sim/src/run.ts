import { exampleHousehold, type Decide, type Policy } from '@prototype/contract';
import { checkAlways } from './always.ts';
import type { CreateHome } from './home.ts';
import type { Minutes } from './laptop.ts';
import { Stage, type Check, type CreateMachine } from './stage.ts';
import { World, type Line } from './world.ts';

export type Scenario = {
  name: string;
  about: string;
  /** Local wall-clock time, such as "2026-12-08 15:55". */
  start: string;
  play: (stage: Stage) => Promise<void>;
};
export type Result = {
  scenario: Scenario; timeZone: string; lines: Line[]; checks: Check[]; observations: string[];
  /** Local day, then laptop, then minutes really spent, whatever the laptop's clock said. */
  days: Map<string, Map<string, Minutes>>;
  virtualHours: number; realMs: number;
};

/** Same scenario, engine and server: same result, every time. */
export async function run(scenario: Scenario, options: { decide: Decide; createHome: CreateHome; policies?: readonly Policy[]; createMachine?: CreateMachine }): Promise<Result> {
  const began = performance.now();
  const policies = options.policies ?? exampleHousehold.policies;
  const world = new World(policies[0]!.timeZone, scenario.start);
  const start = world.now;
  const home = await options.createHome({ parents: exampleHousehold.parents.map((p) => p.name), policies, now: () => world.now });
  const stage = new Stage({ world, home, decide: options.decide, ...(options.createMachine ? { createMachine: options.createMachine } : {}) });
  try {
    await scenario.play(stage);
    for (const m of stage.machines) if (m.laptop.lidOpen) await stage.closeLid(m);
    checkAlways(stage);
  } finally {
    await home.close();
  }
  const days = new Map<string, Map<string, Minutes>>();
  for (const { laptop } of stage.machines) {
    for (const [day, minutes] of laptop.truth) days.set(day, (days.get(day) ?? new Map<string, Minutes>()).set(laptop.label, minutes));
  }
  return {
    scenario, timeZone: world.timeZone, lines: world.lines, checks: stage.checks, observations: stage.observations, days,
    virtualHours: (world.now - start) / 3_600_000, realMs: performance.now() - began,
  };
}
