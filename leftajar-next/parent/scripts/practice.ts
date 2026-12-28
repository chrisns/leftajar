// Both pages with a pretend household, on this machine only: node parent/scripts/practice.ts [port]
import { withLaptop } from '../test/laptop.ts';
import { pretendHousehold } from '../test/household.ts';
import { serve } from '../test/serve.ts';
import { buildPage } from './build.ts';

const test = import.meta.dirname + '/../test/';
const { origin } = await serve([
  await buildPage(test + 'practice-parent.ts', '/', 'parent.html', 'Leftajar practice'),
  await buildPage(test + 'practice-child.ts', '/my-day', 'my-day.html', 'My pictures, practice'),
], withLaptop(pretendHousehold()), Number(process.argv[2] ?? 4311));
console.error('Warning: this is unfinished trial code. It lacks protections that 0.1 has, against requests from other websites and against guessing passphrases. Do not use it with a real child, and do not put it on the internet.');
console.log(`Parent: ${origin}/\nChild:  ${origin}/my-day\nStop with Ctrl+C.`);
