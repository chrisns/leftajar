import { exampleRules } from '@leftajar/contract/example';
import { expect, onTestFinished, test } from 'vitest';
import { draftOf, openHome } from './home.ts';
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

test('asked for on a copy of a closed site, the question names the site inside, and the yes opens the copy', async () => {
  const l = new Laptop({});
  const home = await openHome(() => l.time);
  onTestFinished(() => home.close());
  const alex = await home.parent();
  await alex('saveRules', { childId: 'child-1', basedOn: 0, from: 'today', draft: draftOf(usesFun) });
  const place = await home.join();
  l.line = async () => place;
  await l.boot();
  await l.pass(60);
  const tab = l.chrome.open('https://web.archive.org/web/2024/https://www.youtube.com/shorts/abc');
  await l.look();
  expect(told(tab)?.cover).toMatchObject({ ask: 'site' });
  await l.act({ what: 'ask', for: 'site', words: null }, tab);
  await l.pass(60);
  const [asked] = (await alex('control', {})).children[0]!.asks;
  expect(asked!.ask).toMatchObject({ kind: 'site', url: 'https://www.youtube.com/shorts/abc', title: 'A page' });
  await alex('answerAsk', { askId: asked!.ask.id, says: 'yes', note: null, minutes: null, open: { site: { domain: 'youtube.com', path: '/shorts' }, as: 'play', until: null } });
  await l.pass(60);
  expect(told(tab)?.cover).toBeNull();
});
test('an address that holds a help site as well as a closed one is left alone', async () => {
  const url = 'https://translate.google.com/translate?u=' + encodeURIComponent('https://www.childline.org.uk/') + '&u=' + encodeURIComponent('https://www.youtube.com/shorts/abc');
  const { l, tab } = await opened(url, '17:00');
  expect([told(tab), l.counted]).toEqual([undefined, {}]);
});
