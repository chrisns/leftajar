import type { FetchHandler } from '@leftajar-next/contract';
import type { Pretend } from './household.ts';

/** The household, and what a pretend laptop would tell the child's page. */
export const withLaptop = (home: Pretend): FetchHandler => async (request) =>
  (new URL(request.url).pathname === '/pretend-laptop' ? Response.json(home.childNow()) : home.fetch(request));
