import { exampleRules } from '@leftajar/contract/example';
import { expect, test } from 'vitest';
import { cloudgame, homework, juniper, Laptop, told, video } from './laptop.ts';

const copies: [string, (url: string) => string][] = [
  ['translate.goog', (url) => { const { hostname, pathname, search } = new URL(url); return `https://${hostname.replaceAll('-', '--').replaceAll('.', '-')}.translate.goog${pathname}${search || '?'}&_x_tr_sl=fr&_x_tr_tl=en`; }],
  ['translate.google.com', (url) => 'https://translate.google.com/translate?sl=fr&tl=en&u=' + encodeURIComponent(url)],
  ['Bing', (url) => 'https://www.translatetheweb.com/?from=fr&to=en&a=' + encodeURIComponent(url)],
  ['the archive', (url) => 'https://web.archive.org/web/2024/' + url],
  ['the archive, twice', (url) => 'https://web.archive.org/web/2024/'.repeat(2) + url],
];
const usesFun = { ...juniper, unlistedAfter: 'uses-fun' as const, trustMinutes: 45 };
async function opened(url: string, clock: string, rules = usesFun as typeof juniper) {
  const l = new Laptop({ rules: [rules] });
  l.time = Date.parse(`2026-12-08T${clock}:00Z`);
  const tab = l.chrome.open(url);
  await l.boot();
  await l.pass(120);
  return { l, tab };
}

test.each(copies)('a copy by %s of a closed site is closed, and of a fun site is fun and shuts with it', async (_, copy) => {
  expect(told((await opened(copy('https://www.youtube.com/shorts/abc'), '17:00')).tab)?.cover).toBeTruthy();
  const played = await opened(copy(cloudgame), '17:00');
  expect(told(played.tab)?.cover).toBeNull();
  expect(played.l.counted).toEqual({ fun: 120 });
  for (const url of [cloudgame, video]) {
    const { tab } = await opened(copy(url), '21:00');
    expect(told(tab)?.cover).toMatchObject({ buttons: [] });
  }
});
test.each(copies)('a copy by %s of homework, or of a site on no list, is like any site on no list', async (_, copy) => {
  for (const url of [homework, 'https://hamsters.example/care']) {
    const { l, tab } = await opened(copy(url), '17:00');
    expect(told(tab)?.cover).toBeNull();
    expect(l.counted).toEqual((await opened('https://hamsters.example/care', '17:00')).l.counted);
  }
  expect(told((await opened(copy(homework), '17:00', exampleRules.rowan)).tab)?.cover).toMatchObject({ ask: 'site' });
});
