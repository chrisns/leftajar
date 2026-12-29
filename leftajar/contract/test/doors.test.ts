import { expect, test } from 'vitest';
import { builtInSites, closest, covers, destination, isHelpSite, mayPicture, Page, reportableUrl, whatIsWrongWith } from '../src/index.ts';
import { exampleRules } from '../src/example.ts';

const { juniper } = exampleRules;
const kind = (url: string) => closest([...builtInSites, ...juniper.sites], url)?.kind ?? null;

test('search is free on the search pages only, not wherever Google has a /search', () => {
  for (const url of ['https://www.google.com/search?q=a', 'https://google.co.uk/search', 'https://www.google.co.uk/search?q=a']) expect(kind(url), url).toBe('neutral');
  for (const url of ['https://photos.google.com/search/_tv_Videos/photo/AF1', 'https://news.google.com/search?q=football']) expect(kind(url), url).toBeNull();
});
test('the front doors of homework are open, and open nothing else', () => {
  const open = ['https://docs.google.com/', 'https://docs.google.com/u/0/', 'https://docs.google.com/open?id=1', 'https://docs.google.com/a/school.example/document/d/1/edit', 'https://docs.google.com/a/school.example/forms/d/1',
    'https://slides.google.com/', 'https://sheets.google.com/', 'https://forms.google.com/', 'https://forms.gle/AbCd', 'https://www.google.com/', 'https://www.google.co.uk/', 'https://accounts.youtube.com/accounts/SetSID'];
  for (const url of open) expect(['school', 'neutral'], url).toContain(kind(url));
  for (const url of ['https://docs.google.com/a/school.example/document/d/e/2PACX/pub', 'https://docs.google.com/document/d/e/2PACX/pub']) expect(kind(url), url).toBe('either');
  for (const url of ['https://docs.google.com/a/games', 'https://docs.google.com/other', 'https://www.google.com/fbx?fbx=snake_arcade', 'https://news.google.com/']) expect(kind(url), url).toBeNull();
  // New doors never make rules that were good yesterday bad: a laptop would keep its old ones for ever.
  expect(whatIsWrongWith({ ...juniper, sites: [{ domain: 'forms.gle', path: null, kind: 'closed' }] })).toBeNull();
});
test("a link in a document goes through Google, and is judged by where it goes", () => {
  const via = (to: string) => 'https://www.google.com/url?q=' + encodeURIComponent(to) + '&sa=D&source=editors';
  expect(destination(via('https://www.bbc.co.uk/bitesize/x'))).toBe('https://www.bbc.co.uk/bitesize/x');
  expect(destination(via(via('https://games.example/')))).toBe('https://games.example/');
  expect(destination('https://www.google.co.uk/url?url=https://a.example/x')).toBe('https://a.example/x');
  for (const url of ['https://www.google.com/url?q=javascript:alert(1)', 'https://www.google.com/url', 'https://a.example/url?q=https://www.childline.org.uk/', 'not an address']) expect(destination(url)).toBe(url);
  const help = via('https://www.childline.org.uk/get-support/');
  expect([isHelpSite(help), mayPicture(help, []), mayPicture('https://a.example/', [help])]).toEqual([true, false, false]);
});
test('YouTube under its other name is YouTube', () => {
  expect(covers({ domain: 'youtube.com', path: null }, 'https://www.youtube-nocookie.com/embed/x')).toBe(true);
  expect(covers({ domain: 'youtube-nocookie.com', path: null }, 'https://www.youtube-nocookie.com/embed/x')).toBe(true);
  expect(covers({ domain: 'youtube-nocookie.com', path: null }, 'https://www.youtube.com/')).toBe(false); // opening the one must not open the other
  expect(covers({ domain: 'youtube.com', path: null }, 'https://notyoutube-nocookie.com/')).toBe(false);
});
test('a rule for a path written in code covers that path', () => {
  for (const path of ['/%7Esmith', '/~smith']) for (const url of ['https://school.example/%7Esmith/sums', 'https://school.example/~smith']) expect(covers({ domain: 'school.example', path }, url)).toBe(true);
});
test('an address cut to length is still one that may be sent, and one odd page never costs the rest', () => {
  const base = 'https://any.example/';
  for (const end of ['/.x', '/..x', '%20x', '/%2ex', '.x']) for (let short = 0; short < 5; short += 1) {
    const url = reportableUrl(base + 'a'.repeat(2000 - base.length - short) + end)!;
    expect(url.length).toBeLessThanOrEqual(2000);
    expect(reportableUrl(url)).toBe(url);
    expect(Page.safeParse({ url, title: '' }).success).toBe(true);
  }
  // As a laptop from before this mending would send it.
  expect(Page.safeParse({ url: base + 'a'.repeat(1978) + '/.', title: '' }).success).toBe(true);
  for (const url of [base + '?q=1', base + '#a', `https://me:${crypto.randomUUID()}@any.example/`, 'file:///x', 'blob:https://a.example/x', base + 'a'.repeat(2000)]) expect(Page.safeParse({ url, title: '' }).success, url).toBe(false);
});
