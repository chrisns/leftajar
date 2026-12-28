// Looks through dist/ for links that go nowhere and for things that must not be on the site: node check.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = join(import.meta.dirname, 'dist');
const pages = readdirSync(dist).filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((f) => [f, readFileSync(join(dist, f), 'utf8')]));
const ids = new Map([...html].map(([f, s]) => [f, new Set([...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]));
const wrong = [];

for (const [file, s] of html) {
  for (const [, to] of s.matchAll(/ (?:href|src)="([^"]+)"/g)) {
    if (/^(https?|mailto|tel):/.test(to)) continue;
    const [path, id] = to.split('#');
    if (path && !existsSync(join(dist, path))) wrong.push(`${file}: no such file ${to}`);
    else if (id && !ids.get(path || file)?.has(id)) wrong.push(`${file}: no such place ${to}`);
  }
  const seen = [...s.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of seen) if (seen.indexOf(id) !== seen.lastIndexOf(id)) wrong.push(`${file}: two things called ${id}`);
  if (/@@\w/.test(s)) wrong.push(`${file}: a line starting @@ was not filled in`);
  if (/<img(?![^>]* alt="[^"]+")/.test(s)) wrong.push(`${file}: a picture with no words for it`);
  if (/<script[^>]+src="http|<link[^>]+href="http|@import/.test(s)) wrong.push(`${file}: asks another site for something`);
  // Addresses inside a home, and anybody's mailbox except an example's.
  for (const [found] of s.matchAll(/\b(?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b|[\w.+-]+@(?!example|leftajar\.example|chrisns)[\w-]+\.[a-z.]{2,}/g)) wrong.push(`${file}: private? ${found}`);
}
for (const w of new Set(wrong)) console.error(w);
console.log(`${pages.length} pages checked, ${new Set(wrong).size} things wrong`);
process.exit(wrong.length ? 1 : 0);
