import type { Scenario } from '../run.ts';
import { game, juniper, library, shorts } from './pages.ts';

export const gameBinge: Scenario = {
  name: 'game-binge',
  about: 'a Saturday spent trying to play all day',
  start: '2026-12-12 08:25',
  async play(s) {
    // Weekend: 120 minutes, 09:00 to 12:00 and 14:00 to 20:00.
    const m = await s.enrol(juniper, 'Laptop');
    await s.at('08:30');
    await s.openLid(m);
    await m.laptop.open(game);
    s.sees(m, 'outside-hours', 'too early to play');
    await s.at('09:30');
    s.turned(m, game, 'allow', '09:00');
    await m.laptop.walkAway();
    await s.at('09:40');
    await m.laptop.comeBack();
    await s.at('10:30');
    await m.laptop.open(shorts);
    s.sees(m, 'blocked', 'Shorts is blocked inside an allowed site');
    await s.at('10:35');
    await m.laptop.open(library);
    await s.at('10:45');
    await m.laptop.open(game);
    await s.at('11:30');
    s.turned(m, game, 'no-time-left', '11:25'); // 30 + 50 played, so 40 left at 10:45
    await s.at('14:30');
    s.sees(m, 'no-time-left', 'the afternoon window brings no new minutes');
    await s.at('20:01');
    s.turned(m, game, 'outside-hours', '20:00');
    await s.closeLid(m);
    await s.dayShows(juniper, '2026-12-12', { leisure: 120, homework: 0 });
    await s.at('2026-12-13 09:00');
    await s.openLid(m);
    await m.laptop.open(game);
    s.sees(m, 'allow', 'Sunday starts afresh');
    await s.at('11:30');
    s.turned(m, game, 'no-time-left', '11:00');
  },
};
