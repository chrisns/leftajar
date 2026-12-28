import { engineCases } from '@prototype/contract';
import { expect, test } from 'vitest';
import { createEngine } from '../../src/engine/index.ts';

const { decide } = createEngine();
for (const c of engineCases) test(c.name, () => expect(decide(c.input)).toMatchObject(c.expected));
