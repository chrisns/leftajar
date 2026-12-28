// Both pages with a pretend household, on this machine only: node parent/scripts/practice.ts [port]
import { pretendHousehold } from '../test/household.ts';
import { serve } from '../test/serve.ts';
import { buildPage } from './build.ts';

const test = import.meta.dirname + '/../test/';
const { origin } = await serve([
  await buildPage(test + 'practice-parent.ts', '/', 'parent.html', 'Leftajar practice'),
  await buildPage(test + 'practice-child.ts', '/my-day', 'my-day.html', 'My pictures, practice'),
], pretendHousehold().fetch, Number(process.argv[2] ?? 4310));
console.log(`Parent: ${origin}/\nChild:  ${origin}/my-day\nStop with Ctrl+C.`);
