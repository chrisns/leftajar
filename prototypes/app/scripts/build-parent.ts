// The practice page, with a pretend household: node app/scripts/build-parent.ts, then open app/dist/practice.html.
import { mkdirSync, writeFileSync } from 'node:fs';
import { buildParentPage } from '../src/parent/build.ts';

const dist = import.meta.dirname + '/../dist';
mkdirSync(dist, { recursive: true });
const page = await buildParentPage('demo');
writeFileSync(dist + '/practice.html', page);
console.log('app/dist/practice.html, ' + Math.round(page.length / 1024) + ' KB');
