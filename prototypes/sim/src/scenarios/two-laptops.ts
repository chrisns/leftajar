import type { Scenario } from '../run.ts';
import { essay, game, juniper } from './pages.ts';

export const twoLaptops: Scenario = {
  name: 'two-laptops',
  about: 'one child, two laptops, one allowance',
  start: '2026-12-08 15:55',
  async play(s) {
    const big = await s.enrol(juniper, 'Big');
    const small = await s.enrol(juniper, 'Small');
    await s.at('16:00');
    await s.openLid(big);
    await s.openLid(small);
    await big.laptop.open(game);
    await s.at('16:20');
    await big.laptop.open(essay);
    await small.laptop.open(game);
    await s.at('16:40');
    await big.laptop.open(game); // both now: 20 minutes left go in 10
    await s.at('16:55');
    s.turned(big, game, 'no-time-left', '16:50', 30); // each hears of the other every 25 seconds
    s.turned(small, game, 'no-time-left', '16:50', 30);
    await big.laptop.open(essay);
    s.sees(big, 'allow', 'homework still opens');
    await s.at('17:00');
    await s.closeLid(big);
    await s.closeLid(small);
    await s.dayShows(juniper, '2026-12-08', { leisure: 60 }, 60);

    await s.at('2026-12-09 15:59');
    s.setLink(big, 'down');
    s.setLink(small, 'down');
    await s.openLid(big);
    await s.openLid(small);
    await s.at('16:00');
    await big.laptop.open(game);
    await s.at('17:00');
    s.turned(big, game, 'no-time-left', '17:00');
    await small.laptop.open(game);
    await s.at('18:05');
    const both = [big, small].map((m) => m.laptop.truth.get('2026-12-09')?.leisure ?? 0).map(Math.round);
    s.observe(`With both laptops offline the child had ${both.join(' + ')} minutes from an allowance of 60. Neither can know about the other.`);
    s.setLink(big, 'up');
    s.setLink(small, 'up');
    await s.at('18:07');
    s.sees(big, 'no-time-left', 'back online, the first laptop is out of time');
    s.sees(small, 'no-time-left', 'back online, the second is too');
    s.equal('nothing is owed: time left is 0, not negative', small.laptop.front?.verdict.leisureSecondsLeft, 0);
  },
};
