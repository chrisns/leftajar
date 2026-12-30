import type { FetchHandler } from '@leftajar/contract';
import type { Pretend } from './control-household.ts';

/** The household, and what a pretend laptop would tell the child's page. */
export const withLaptop = (home: Pretend): FetchHandler => async (request) =>
  (new URL(request.url).pathname === '/pretend-laptop' ? Response.json(home.childNow()) : home.fetch(request));
