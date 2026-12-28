import type { Decide } from '@prototype/contract';
import { decide as stub } from './stub.ts';

export const engineNames = ['stub', 'a', 'b', 'c'] as const;
export type EngineName = (typeof engineNames)[number];

/** Loaded by name at run time, so one broken engine neither stops the others nor fails the type check here. */
export async function loadEngine(name: EngineName): Promise<Decide> {
  if (name === 'stub') return stub;
  const specifier: string = '@prototype/engine-' + name;
  const found = (await import(specifier) as { decide?: unknown }).decide;
  if (typeof found !== 'function') throw new Error(`${specifier} exports no decide function`);
  return found as Decide;
}
