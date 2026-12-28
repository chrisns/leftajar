import type { Scenario } from '../run.ts';
import { game, juniper } from './pages.ts';

export const clocksChange: Scenario = {
  name: 'clocks-change',
  about: 'the clocks go forward on Sunday 28 March 2027',
  start: '2027-03-27 10:55',
  async play(s) {
    const m = await s.enrol(juniper, 'Laptop');
    await s.at('11:00');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('12:30');
    s.turned(m, game, 'outside-hours', '12:00');
    await s.closeLid(m);
    await s.at('2027-03-28 08:30'); // 07:30 UTC
    await s.openLid(m);
    await m.laptop.open(game);
    s.sees(m, 'outside-hours', 'half past eight is too early');
    await s.at('11:05');
    s.turned(m, game, 'allow', '09:00');
    s.turned(m, game, 'no-time-left', '11:00');
    await s.closeLid(m);
    await s.at('2027-03-29 19:15');
    await s.openLid(m);
    await m.laptop.open(game);
    await s.at('19:35');
    s.turned(m, game, 'outside-hours', '19:30');
  },
};
