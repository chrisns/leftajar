import { expect, it, vi } from 'vitest';
import { signs } from '../src/sign.ts';
import { homework, Laptop } from './laptop.ts';

const odd = 'https://a.example/odd';
/** An address that cannot be sent. None is known, so this stands in for the next one. */
vi.mock('@leftajar/contract', async (original) => {
  const contract = await original<typeof import('@leftajar/contract')>();
  return { ...contract, describePage: (...page: Parameters<typeof contract.describePage>) => (page[0] === odd ? { url: odd + '?private', title: 'A secret' } : contract.describePage(...page)) };
});

it('loses one window and not the minute when an address cannot be used, and says so without naming it', async () => {
  const l = await new Laptop().joined();
  const beside = l.chrome.open(homework, {}, { width: 683 });
  l.chrome.open(odd, {}, { left: 683, width: 683 });
  await l.pass(3);
  expect(l.server.minutes.slice(-3).map((m) => m.windows.map((w) => (w.pictured ? w.page.url : null)))).toEqual(Array(3).fill([null, homework]));
  expect(l.saved.problems.map((p) => p.what)).toEqual(['The address of a page could not be used']);

  // With nothing else on show, the ordinary alarm goes off after ten minutes.
  l.chrome.close(beside);
  l.server.gaps.clear();
  await l.pass(10);
  expect(l.gaps).toEqual(['failed 10']);
  expect(l.chrome.title).toBe(signs.bad);
  expect(l.server.sent.join() + JSON.stringify(l.saved.problems)).not.toMatch(/odd|secret/);
});
