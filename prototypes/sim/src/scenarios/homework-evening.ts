import type { Scenario } from '../run.ts';
import { essay, game, juniper, music } from './pages.ts';

export const homeworkEvening: Scenario = {
  name: 'homework-evening',
  about: 'homework all evening, a game in the middle, on one account',
  start: '2026-12-08 15:55',
  async play(s) {
    // School day: 60 minutes of leisure, 16:00 to 19:30. Homework never closes.
    const m = await s.enrol(juniper, 'Laptop');
    await s.at('16:00');
    await s.openLid(m);
    await m.laptop.open(essay);
    await s.at('16:30');
    await m.laptop.play(music); // a leisure tab playing behind homework pays: 10 minutes
    await s.at('16:40');
    await m.laptop.play(null);
    await s.at('17:00');
    await m.laptop.open(game);
    await s.at('17:51');
    s.turned(m, game, 'no-time-left', '17:50'); // 60 less the 10 of music
    await s.at('17:55');
    await m.laptop.open(essay);
    s.sees(m, 'allow', 'homework opens after leisure is spent');
    await s.at('20:30');
    s.sees(m, 'allow', 'homework is still open after leisure hours');
    await s.closeLid(m);
    // Homework: 16:00 to 16:30, 16:40 to 17:00, 17:55 to 20:30.
    await s.dayShows(juniper, '2026-12-08', { homework: 205, leisure: 60 });
  },
};
