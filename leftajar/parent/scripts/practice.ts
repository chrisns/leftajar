// Both pages with a pretend household, on this machine only: node parent/scripts/practice.ts [port]
import { pretendHousehold } from '../test/control-household.ts';
import { withLaptop } from '../test/control-laptop.ts';
import { serve } from '../test/serve.ts';
import { childsPage, parentsPage } from '../test/rig.ts';

const { origin } = await serve([await parentsPage(), await childsPage('control-practice-child')], withLaptop(pretendHousehold()), Number(process.argv[2] ?? 4310));
console.error('A pretend household, in a pretend Home Assistant that asks nobody who they are. Do not use it with a real child, and do not put it on the internet.');
console.log(`Parent: ${origin}/leftajar\nChild:  ${origin}/my-day\nStop with Ctrl+C.`);
