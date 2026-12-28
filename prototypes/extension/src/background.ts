import * as built from '#engine';
import type { Engine } from './engine.ts';
import { startWorker } from './worker.ts';

/** A package that exports `engine` is used whole. Otherwise `decide` is enough. */
const { engine, decide } = built as { engine?: Engine; decide?: Engine['decide'] };
if (!engine && !decide) throw new Error('The engine built in has no decide function');
startWorker({ engine: engine ?? { decide: decide! } });
