import { expect, test } from 'vitest';
import { hamsters, help, homework, juniper, Laptop, leaving, told } from './laptop.ts';

// A page that will not be shut.
const notOpen = (url: string): string => 'chrome-extension://fake/not-open.html#' + url;

test('a page that fights its cover, or will not go, is moved by the worker, and only while it is shut', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(1) });
  const tab = laptop.chrome.open(hamsters);
  const doc = laptop.chrome.open(homework, {}, { left: 700 });
  await laptop.boot();
  await laptop.act({ what: 'leave' }, tab);
  await laptop.act({ what: 'leave' }, doc);
  expect([tab.url, doc.url]).toEqual([hamsters, homework]);
  laptop.chrome.show(tab);
  tab.audible = true;
  await laptop.pass(90);
  expect(told(tab)?.cover).toBeTruthy();
  await laptop.act({ what: 'leave' }, tab);
  await laptop.act({ what: 'leave' }, doc);
  expect([tab.url, doc.url]).toEqual([notOpen(hamsters), homework]);
});
test('a tab that has gone to a help site by itself is not pulled back from it', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  await laptop.boot();
  const tab = laptop.chrome.open(hamsters);
  laptop.chrome.slip(tab, hamsters);
  await laptop.look();
  expect(told(tab)?.cover).toBeTruthy();
  const asked = laptop.act({ what: 'leave' }, tab);
  tab.url = help;
  await asked;
  expect(tab.url).toBe(help);
});
test('a shut page cannot stay by changing its own address all the time', async () => {
  const laptop = new Laptop({ rules: [juniper], used: leaving(0) });
  await laptop.boot();
  const tab = laptop.chrome.open(hamsters);
  laptop.chrome.slip(tab, hamsters);
  await laptop.look();
  const asked = laptop.act({ what: 'leave' }, tab);
  tab.url = hamsters + '#2';
  await asked;
  expect(tab.url).toBe(notOpen(hamsters + '#2'));
});
